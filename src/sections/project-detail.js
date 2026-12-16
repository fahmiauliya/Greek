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
// - Overview beside the image (fahmi): the name, tags and facts on its left, the description and Visit site on its
//   right, centred on its height, 48 px from it, up to 285 px wide; under it, side by side, below 1200 px. Gallery: 7 rows 12 px apart (2-up, or one wide and one narrow), empty outlined panels.
//   Footer: "Let's Talk" and the links. Phones (under 760 px): one column, 16 px sides.
// - Real projects (src/projects/shell.js: Selected 01 Beam, 02 Bifrost): their name on the plaque, their text in the
//   overview, and their gallery from the Personal Website (its tiles in its pairing and proportions, at our width).
//   While the open plays the gallery is its shell (the same layout and panel colours, no tiles), which is also what
//   the open's picture is painted from; once it has landed, React renders the real gallery into that box and the
//   live coded cover over the still (src/projects/island.jsx), and both are taken down again before the close
//   paints its picture. Nothing of it runs once the page is closed.
import { plaqueBarArt } from './game-nav.js';
import { PLASTER, TILE, plasterTile } from '../projects/plaster.js';
import { projectInfo, hasPage, galleryShell, storyShell, warm, coverPlace, preloadStills, stillImage, realSlugs, addStills } from '../projects/shell.js';
import { createStoryReveal } from './story-reveal.js';
import { STONE_CSS, STONE_PROP, stoneOn, stoneOff } from './project-stone.js';   // (fahmi, Dec 2: the story pages' light stone)
import { watch as watchText, hide as hideText, reveal as revealText, show as showText } from '../core/blotch-reveal.js';
import { createWaterTiles } from '../core/water-tile.js';
import { OPEN_S_SHARED, OPEN_GLIDE } from './project-list.js';
import { heroGate } from '../core/hero-gate.js';
import { pathOf, slugHere, tidyProjectPath } from '../core/project-path.js';   // (fahmi, Dec 15: /beam, not #project/selected-01)
import { pagePictures, preloaderGone } from '../core/load-progress.js';
import { initVisualZoom, zoomTiles } from './visual-zoom.js';   // (fahmi, Dec 2: the magnifier, Beam's content 2 for now)

// the stone pills' grain (procedural: an SVG noise tile, dark specks at a low opacity)
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .2 0 0 0 0 .19 0 0 0 0 .17 1.4 0 0 0 -.45'/%3E%3C/filter%3E%3Crect width='96' height='96' filter='url(%23n)' opacity='.1'/%3E%3C/svg%3E")`;
const ROWS = ['even', 'wide-left', 'even', 'even', 'wide-right', 'even', 'even'];
const HASH = /^#project\/([a-z]+)-(\d{2})$/;

const COVER_BYTES = 80e3, WALL_BYTES = 478e3;   // (about: the preloader weighs them by these)
export function createProjectDetail({ sets, count, wall, reducedMotion = false, onOpen, onClose, later = Promise.resolve() }) {
  initVisualZoom();
  const style = document.createElement('style');
  style.textContent = `
  #pd { --pdbar: 58px; position: fixed; inset: var(--pdbar) 0 0 0; z-index: 40; overflow-y: auto; overscroll-behavior: none;   /* (fahmi, Dec 2: no browser bounce at the ends, the pull is the drag there) */
    background: rgb(${PLASTER.join(', ')}) var(--pd-plaster, none) repeat fixed 0 0 / ${TILE}px ${TILE}px;   /* the hero's light plaster (src/projects/plaster.js), fixed to the window as the room's stone was */
    color: rgba(29, 27, 24, 0.62); font: 400 12px/16.8px 'Geist', system-ui, sans-serif; letter-spacing: -0.24px; }
  #pd[hidden] { display: none; }
  /* (fahmi, Nov 29) the wall goes on up behind the bar: when the bar lifts on the close the page's wall is there, not
     the room. Only while the page is shown (hidden with it, and with .pd-closing once the close's picture has it) */
  #pd::before { content: ''; position: fixed; top: 0; left: 0; right: 0; height: var(--pdbar); background: inherit; pointer-events: none; }
  #pd.pd-closing, #pd.pd-closing * { visibility: hidden !important; pointer-events: none !important; }   /* closed, its pieces still being taken down */
  #pd { scrollbar-width: thin; scrollbar-color: #c4c1bd transparent; }   /* a thin light-grey scrollbar, on the plaster */
  #pd::-webkit-scrollbar { width: 6px; } #pd::-webkit-scrollbar-track { background: transparent; } #pd::-webkit-scrollbar-thumb { background: #c4c1bd; border-radius: 3px; }
  html.pd-open { overflow: hidden; }
  /* (Nov 29) the room's tab goes at the click (a short fade); the bar comes later, after the cover has grown */
  .gn-wrap { transition: opacity .2s ease; }
  html.pd-nav-off .gn-wrap { opacity: 0; }
  html.pd-nav-off .gn-wrap, html.pd-nav-off .gn-box { visibility: hidden !important; transition: opacity .2s ease, visibility 0s linear .2s; }
  #pd-bar[hidden] { display: none; }
  #pd-bar { position: fixed; top: 10px; left: 50%; transform: translateX(-50%); z-index: 41; width: min(407px, calc(100vw - 32px)); aspect-ratio: 740 / 110; }
  #pd-bar .gn-art { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  #pd-bar button { position: absolute; top: 24.79%; height: 52.07%; width: 10.1%; display: grid; place-items: center; border: 0; margin: 0; padding: 0;
    background: none; color: #c9cbce; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  #pd-bar .pd-back { left: 2.4%; }
  #pd-bar .pd-x { right: 2.4%; }
  #pd-bar button svg { filter: drop-shadow(0 .75px .5px rgba(0, 0, 0, .9)); }
  #pd-bar button { transition: color .2s ease; }
  #pd-bar button svg { transition: transform .14s ease; }
  #pd-bar button:hover { color: #fff; }
  #pd-bar button:hover svg { transform: translateY(-0.5px); }
  #pd-bar button:active svg { transform: translateY(1px) scale(0.94); transition-duration: .06s; }
  #pd-bar button:focus-visible { outline: none; }
  #pd-bar button:focus-visible svg { filter: drop-shadow(0 0 2.5px rgba(236, 238, 241, .95)); }
  #pd-bar h1 { position: absolute; left: 13%; right: 13%; top: 24.79%; height: 52.07%; margin: 0; display: flex; align-items: center; justify-content: center; }
  #pd-bar h1 span { font: 400 12px/1 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: .6px; text-transform: uppercase; white-space: nowrap;
    color: transparent; -webkit-background-clip: text; background-clip: text; background-image: linear-gradient(#ffffff, #f1f1f1 55%, #c8c9cb);
    -webkit-text-stroke: .3px #141415; filter: drop-shadow(0 .75px .5px rgba(0, 0, 0, .9)); }
  #pd .pd-hero { position: relative; padding-top: var(--btop, 22.8vh); display: flex; justify-content: center; }   /* the image, 15% bigger than the card */
  #pd:not(.pd-story) .pd-hero { min-height: 100vh; box-sizing: border-box; }   /* (a page of a name and a cover: its first screen to itself, the footer and the next project below) */
  /* the overview beside the image (fahmi): the name, tags and facts on its left, the description and Visit site on its
     right, each centred on the image's height, 48 px from it (as the room's titles), up to 285 px wide */
  #pd .pd-side { position: absolute; top: var(--btop, 22.8vh); height: var(--bh, 48vh); box-sizing: border-box;
    width: min(285px, calc((100% - var(--bw, 51.5vw)) / 2 - 48px - 4vw)); display: flex; flex-direction: column; justify-content: center; }
  #pd .pd-l { right: calc(50% + var(--bw, 51.5vw) / 2 + 48px); }
  #pd .pd-r { left: calc(50% + var(--bw, 51.5vw) / 2 + 48px); align-items: flex-start; }
  #pd .pd-img { flex: none; width: var(--bw, 51.5vw); height: var(--bh, 48vh); transform-origin: 0 0; will-change: transform; }
  #pd .pd-img > * { display: block; width: 100%; height: 100%; }
  #pd .pd-img > .pd-small { position: absolute; inset: 0; }   /* during a move: the card's own picture (exact at the card's size) */
  #pd .pd-img { position: relative; }
  #pd .pd-img:not(.moving) > .pd-small, #pd .pd-img.moving > .pd-big { visibility: hidden; }
  #pd .pd-top { margin-top: var(--hgap, 8.2vh); padding: 0 4vw; }   /* the gallery: from 79.1% of the height, 4% sides, 2% gaps */
  #pd .pd-in { max-width: 1480px; margin: 0 auto; padding: 0 16px 16px; }
  #pd .pd-name { margin: 0; font: inherit; letter-spacing: 0.24px; color: rgba(29, 27, 24, 0.92); }
  #pd .ps-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }   /* (read out: the name is the bar's, big at the top) */
  #pd .pd-tags { margin: 2px 0 28px; }
  #pd dl { margin: 0; }
  #pd dl div { display: grid; grid-template-columns: 80px 1fr; gap: 20px; padding: 20px 0; border-top: 1px solid rgba(29, 27, 24, 0.12); }
  #pd dl div:first-child { border-top: 0; padding-top: 0; }
  #pd dt, #pd dd { margin: 0; }
  #pd .pd-txt p { margin: 0 0 16px; }
  #pd .pd-pill { display: inline-block; padding: 4px 12px; border-radius: 14px; border: 1px solid rgba(29, 27, 24, 0.25); color: rgba(29, 27, 24, 0.78); text-decoration: none; }
  #pd .pd-pill { transition: border-color .25s ease, color .25s ease, background-color .25s ease, box-shadow .25s ease, transform .14s ease; }
  #pd .pd-pill:hover, #pd .pd-pill:focus-visible { border-color: rgba(29, 27, 24, 0.6); color: #1d1b18; transform: translateY(-1px); outline: none; }   /* (no white, no shadow) */
  #pd .pd-pill:active { transform: scale(0.96); border-color: rgba(29, 27, 24, 0.7); }
  #pd .pd-txt .pd-pill { margin-top: 40px; }
  #pd .pd-gal { display: grid; gap: 2vw; }
  #pd .pd-row { display: grid; grid-template-columns: 1fr 1fr; gap: 2vw; }
  #pd .pd-row.wide-left, #pd .pd-row.wide-right { aspect-ratio: 1480 / 592; }
  #pd .pd-row.wide-left { grid-template-columns: 993fr 475fr; }
  #pd .pd-row.wide-right { grid-template-columns: 475fr 993fr; }
  #pd .pd-tile { position: relative; box-sizing: border-box; border: 1.5px solid rgba(29, 27, 24, 0.14); }
  #pd .pd-row.even .pd-tile { aspect-ratio: 734 / 585; }
  #pd .pd-tile span { position: absolute; left: 14px; bottom: 12px; font-size: 12px; line-height: 1; color: rgba(29, 27, 24, 0.3); }
  /* the footer (fahmi's Figma 501:71): a full-width band, the line and the stone Let's Talk 16 px apart (the links row,
     .pd-links, is left out of the page for now: its rules stay for when it comes back) */
  #pd .pd-in.pd-foot { max-width: none; padding: 0; }
  #pd .pd-end { box-sizing: border-box; display: flex; justify-content: center; padding: 120px 24px 88px; background: #ecebe9; }
  #pd .pd-talk { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px 16px; text-align: center; }
  #pd .pd-talk > span { font: 400 12px/24px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: -0.24px; text-transform: uppercase; color: #1d1b18; }
  #pd .pd-links { display: flex; gap: 20px; }
  #pd .pd-links a { color: rgba(29, 27, 24, 0.5); text-decoration: none; }
  #pd .pd-links a:hover, #pd .pd-links a:focus-visible { color: rgba(29, 27, 24, 0.9); outline: none; }
  @media (max-width: 1199px) {                      /* no room beside the image: under it, side by side */
    #pd .pd-hero { display: grid; grid-template-columns: 1fr 1fr; justify-items: center; gap: 40px 48px; padding-left: 4vw; padding-right: 4vw; }
    #pd .pd-img { grid-column: 1 / -1; grid-row: 1; }
    #pd .pd-side { position: static; height: auto; width: min(285px, 100%); justify-content: flex-start; grid-row: 2; }
    #pd .pd-l { justify-self: end; } #pd .pd-r { justify-self: start; }
  }
  /* The story pages (fahmi's Figma: Beam 322:5, Bifrost 338:5): the About page's wall colour; the cover alone on the first screen, held
     while the scroll switches it for the intro in the home hero text's blotches, step for step (story-reveal.js; the
     first 0.8 screen of scroll; up rewinds it); then one fact per screen beside its visual, its line fading in once that screen is 40% in view;
     the rest of the visuals scattered with a caption each; the footer; pushing on past the end fills a ring that opens
     the next story. Sizes are his at 1440 px wide, scaled with the window (--u). */
  #pd.pd-story { --u: calc(100vw / 1440); background: #ecebe9; }
  #pd.pd-story .pd-hero { display: block; height: calc(200vh - 4px); padding: 0; }   /* (fahmi's Figma 501:16: the hero zone 1796 at 900 tall) */
  #pd.pd-story .pd-stick { position: sticky; top: 0; height: calc(100vh - var(--pdbar)); box-sizing: border-box; padding-top: var(--st); }
  #pd.pd-story .ps-cover { position: relative; width: var(--sw); height: var(--sh); margin: 0 auto; }
  #pd.pd-story .pd-img { width: 100%; height: 100%; }
  #pd .ps-gl { position: absolute; inset: 0; z-index: 5; display: block; width: 100%; height: 100%; pointer-events: none; }
  #pd .ps-intro { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; color: transparent; }   /* (read out; drawn on the canvas) */
  #pd .ps-intro p { margin: 0; }
  #pd .ps-visit { position: absolute; z-index: 6; box-sizing: border-box; border-radius: 21px; cursor: pointer; -webkit-tap-highlight-color: transparent; color: transparent; font-size: 0; text-decoration: none; visibility: hidden; pointer-events: none; }   /* (over the drawn pill) */
  #pd .ps-visit.on { visibility: visible; pointer-events: auto; }
  #pd .ps-visit:focus { outline: none; } #pd .ps-visit:focus-visible { outline: 2px solid rgba(29, 27, 24, 0.35); outline-offset: 2px; }   /* (its look: the drawn stone pill, story-reveal.js) */
  #pd.pd-story .pd-top { margin-top: 0; padding: 0; }
  /* (fahmi, Nov 25: "the breath space of the image, not per image per screen") the beats and rows in the page's flow,
     160 px clear from one visual's caption to the next visual (98 + 98 between beats, less the caption's 36 under its
     visual; the rows 196 apart), the line beside a visual centred on it; at the window's edges they slide in and out (scrubbed, below) */
  #pd .ps-beat { box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: calc(12 * var(--u)); padding: 98px calc(58 * var(--u)); }
  #pd .ps-beat, #pd .ps-row { will-change: transform, opacity; }
  #pd .ps-under, #pd .ps-pair { flex-direction: column; }
  #pd .ps-under { gap: 48px; }   /* (its line opens it, above the image) */
  #pd .ps-pair { gap: 56px; }
  #pd .ps-col { flex: 1 1 0; min-width: 0; display: flex; justify-content: center; }
  #pd .ps-two { display: flex; gap: calc(12 * var(--u)); }
  #pd .ps-item { position: relative; flex: none; width: min(calc(var(--w) * var(--u)), var(--wmax, 100vw)); }
  #pd .ps-right .ps-item, #pd .ps-left .ps-item { --wmax: calc((100vh - 124px) * var(--r)); }
  #pd .ps-under .ps-item { --wmax: calc((100vh - 300px) * var(--r)); }
  #pd .ps-pair .ps-item { --wmax: calc((100vh - 300px) * var(--r)); }
  #pd .ps-item > figure { width: 100%; }
  #pd.pd-story .pw-gal { --color-project: #f5f4f2; }   /* (a touch lighter than the wall, so each visual reads as one box: fahmi, Nov 24) */
  #pd.pd-story .pw-gal figure > .pw-still { display: none; }   /* (its stills were made for the grid's sizes: the panel until its live tile) */
  #pd .ps-cap { position: absolute; left: 0; top: calc(100% + 12px); margin: 0; white-space: nowrap; font: 400 12px/24px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif;
    letter-spacing: -0.02em; text-transform: uppercase; color: rgba(29, 27, 24, 0.5); }
  #pd .ps-line { margin: 0; width: max(var(--lw), 440px); max-width: 100%; font: 400 16px/24px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0;
    text-align: center; white-space: pre-line; color: rgb(29, 27, 24); }   /* (fahmi, Nov 24: it comes in in the hero text's blotches, core/blotch-reveal.js, not a fade) */
  #pd .ps-rows { display: flex; flex-direction: column; gap: 196px; padding: 98px 0 40px; }
  #pd .ps-row { display: flex; align-items: flex-start; }
  #pd .ps-row .ps-item { margin-left: calc(var(--ml) * var(--u)); }
  /* the next and previous projects (fahmi, Nov 25), the two ends alike: pushing on past the end drags the page up (and
     pulling on at the very top drags it down) against a resistance, at most PULL_TOP; the ring and the project's name
     slide in from the edge into the gap the page leaves, the ring filling; full, that project slides in. Nothing shows
     at rest. --pull: the page's move (px, + down); --ring-y, --ring-o: each ring's own */
  #pd > section, #pd > .pd-in { translate: 0 var(--pull, 0px); }
  #pd .ps-pull { position: fixed; left: 0; right: 0; margin: 0 auto; width: max-content; max-width: calc(100vw - 32px); z-index: 6; display: flex; flex-direction: row; align-items: center; gap: 10px; pointer-events: none;
    transform: translateY(var(--ring-y, 0px)); opacity: var(--ring-o, 0); }   /* (centred by its margins, the whole window wide to lay out in: one line on a phone too) */
  #pd .ps-prev { top: var(--pdbar); padding-top: 19.5px; --ring-y: -100%; }   /* (under the bar) */
  #pd .ps-next { bottom: 0; padding-bottom: 19.5px; --ring-y: 100%; }
  /* (fahmi, Dec 2: the space under the bar felt wasted) the previous one in the bar: where its empty middle has room
     (desktop), the ring and the name come down from the window's top edge into the bar's centre and fill there, the
     page giving only PULL_BAR; no room (phones): under the bar as before (placePrev) */
  #pd-bar .ps-pull { position: absolute; top: 0; left: 0; right: 0; height: 56px; margin: 0 auto; width: max-content; z-index: 1; display: flex; flex-direction: row; align-items: center; gap: 10px;
    pointer-events: none; transform: translateY(var(--ring-y, -56px)); opacity: var(--ring-o, 0); }
  /* (fahmi, Dec 2: Figma 813:815 "Pull tip v2 · A Stele", his pick) how to reach the other projects, once per visitor
     each: a small carved stele whose pediment points at the ring, the ring resting in its place (.peek) while it shows;
     honed stone (the pills' grain, a top light), cut corners, the inner line and tympanum incised. In and out in the
     text's blotches; its padding is room for the shadow inside the blotches' mask */
  #pd .pd-tip { position: fixed; z-index: 7; left: 0; top: 0; padding: 36px; pointer-events: none; }
  #pd .pd-tip-s { position: relative; filter: drop-shadow(0 10px 14px rgba(15, 15, 15, 0.15)) drop-shadow(0 1px 1px rgba(15, 15, 15, 0.1)); }
  #pd .pd-tip-bg { position: absolute; inset: 0; background: ${GRAIN}, linear-gradient(180deg, #f3f2ef 0%, #ecebe9 55%, #e1dfdb 100%); }
  #pd .pd-tip-l { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }
  #pd .pd-tip-c { position: relative; box-sizing: border-box; max-width: calc(100vw - 32px); display: flex; align-items: center; gap: 14px; padding: 12px 12px 12px 18px; pointer-events: auto; }
  #pd .pd-tip.up .pd-tip-c { padding-top: 21px; } #pd .pd-tip.down .pd-tip-c { padding-bottom: 21px; } #pd .pd-tip.left .pd-tip-c { padding-left: 25px; }
  #pd .pd-tip.out .pd-tip-c { pointer-events: none; }
  #pd .pd-tip circle { fill: none; stroke-width: 1.5; }
  #pd .pd-tip-t { min-width: 0; display: flex; flex-direction: column; gap: 2px; font: 400 12px/16px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0; color: #6f6a62; }
  #pd .pd-tip-t b { font-weight: 400; white-space: nowrap; letter-spacing: 0.04em; text-transform: uppercase; color: rgba(29, 27, 24, 0.88); }
  #pd .pd-tip-d { flex: none; width: 1px; height: 28px; background: rgba(29, 27, 24, 0.14); box-shadow: 1px 0 0 rgba(255, 255, 255, 0.85); }
  :is(#pd, #pd-bar) .ps-pull.pd-ease { transition: transform .5s cubic-bezier(.2, .7, .2, 1), opacity .4s ease; }   /* (the ring easing up to rest by its tip, or away after) */
  :is(#pd, #pd-bar) .ps-pull-l { margin: 0; padding: 4px 0; border: 0; background: none; display: flex; align-items: baseline; gap: 8px; min-width: 0; white-space: nowrap; font: inherit; color: inherit; cursor: default; }   /* (one line, the ring at its left: (o) NEXT PROJECT · BEAM) */
  :is(#pd, #pd-bar) .ps-pull-l b { min-width: 0; overflow: hidden; text-overflow: ellipsis; }   /* (a long name on a phone: cut short, never wrapped) */
  :is(#pd, #pd-bar) .ps-pull-l span::after { content: '·'; margin-left: 8px; color: rgba(29, 27, 24, 0.35); }
  :is(#pd, #pd-bar) .ps-pull-l span { font: 400 12px/16px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.04em; text-transform: uppercase; color: rgba(29, 27, 24, 0.5); }
  :is(#pd, #pd-bar) .ps-pull-l b { font: 400 12px/16px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.04em; text-transform: uppercase; color: rgba(29, 27, 24, 0.88);
    transition: transform .2s ease; }
  /* the ring (fahmi's pick, Nov 29: Figma "Project pull · G × button" 594:216): a flat round button made like the bar's x
     (29 px, #ebe9e5, the same hairline shadow) with an arrow in it, down for the next, up for the previous; the dark
     ring fills around its edge from the top; full, the button is pressed (#e3e1dc) as that project opens */
  :is(#pd, #pd-bar) .ps-pull-b { position: relative; flex: none; width: 29px; height: 29px; border-radius: 50%; display: grid; place-items: center;
    background: #ebe9e5; box-shadow: 0 0 0.5px rgba(0, 0, 0, 0.3), 0 1px 1.5px rgba(0, 0, 0, 0.05); color: #837e78; }
  :is(#pd, #pd-bar) .ps-pull.full .ps-pull-b { background: #e3e1dc; color: #34312c; }
  :is(#pd, #pd-bar) .ps-pull-r { position: absolute; inset: 0; display: block; transform: rotate(-90deg); }
  :is(#pd, #pd-bar) .ps-pull-a { position: relative; display: block; }
  :is(#pd, #pd-bar) .ps-pull circle { fill: none; stroke-width: 1.5; }
  :is(#pd, #pd-bar) .ps-pull-t { stroke: rgba(29, 27, 24, 0.08); }
  :is(#pd, #pd-bar) .ps-pull-f { stroke: #34312c; stroke-dasharray: 86.39; stroke-dashoffset: 86.39; }
  /* its bar (fahmi's Figma 501:16, Frame 1 508:1927): a 56 px band at the top, two panels on a darker base,
     2 px apart and 2 px clear of the page under them (the page starts at 58). Left: the project's number (a 20 px box)
     and name, cut short before the right panel; right: Visit site (once past the intro) and x, 24 px in, 12 apart.
     It fades in with the open and out with the close; its label and pills come in in the text's blotches */
  #pd-bar.pd-story { top: 0; left: 0; right: 0; transform: none; width: auto; aspect-ratio: auto; height: 58px; box-sizing: border-box; padding-bottom: 2px;
    display: flex; align-items: stretch; gap: 2px; background: #e0dfdd; transform: translateY(-100%); }
  /* (fahmi, Nov 29) it slides down from the top once the cover has grown (0.4 s, no overshoot), opaque the whole
     time; closing, it slides up first (0.25 s, ease in), the cover's close after it */
  #pd-bar.pd-story.pd-in { transform: none; transition: transform .4s cubic-bezier(.2, .7, .2, 1); }
  #pd-bar.pd-story.pd-out { transform: translateY(-100%); transition: transform .25s cubic-bezier(.4, 0, 1, 1); }
  #pd-bar.pd-story.pd-now { transition: none; }
  @media (prefers-reduced-motion: reduce) { #pd-bar.pd-story.pd-in, #pd-bar.pd-story.pd-out { transition: none; } }
  #pd-bar.pd-story h1 { position: static; left: auto; right: auto; top: auto; flex: 1 1 0; min-width: 0; height: auto; margin: 0; box-sizing: border-box; padding: 8px 60px 8px 24px;
    display: flex; align-items: center; justify-content: flex-start; gap: 4px; background: #ecebe9; border-radius: 0 0 4px 4px; }
  #pd-bar.pd-story h1 span { font: 400 16px/24px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: -0.32px; text-transform: uppercase; white-space: nowrap;
    color: #1d1b18; background: none; -webkit-text-stroke: 0; filter: none; }
  #pd-bar.pd-story h1 .pd-bar-n { flex: none; width: 20px; text-align: center; }
  #pd-bar.pd-story h1 .pd-bar-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  #pd-bar.pd-story .pd-bar-r { position: static; flex: none; box-sizing: border-box; padding: 12px 24px; display: flex; align-items: center; gap: 0; background: #ecebe9; border-radius: 0 0 0 4px; }
  /* (fahmi, Nov 29) while Visit site is hidden the panel hugs the x alone (77 px, 61 on phones); when it turns on the
     panel widens to Visit + 12 + x in 0.3 s, ease-out, and back the same way. The pill sits in a one-track grid that
     grows 0fr -> 1fr, kept against the x (its 12 px as a margin) and clipped at the grid's left edge, so the x never moves */
  #pd-bar.pd-story .pd-bar-vw { display: grid; grid-template-columns: 0fr; justify-content: end; align-self: stretch; overflow: hidden; transition: grid-template-columns .3s cubic-bezier(0, 0, .2, 1); }
  #pd-bar.pd-story .pd-bar-vw.on { grid-template-columns: 1fr; }
  #pd-bar.pd-story .pd-bar-vi { min-width: 0; display: flex; align-items: center; justify-content: flex-end; }
  #pd-bar.pd-story .pd-bar-vi .pd-bar-visit { margin-right: 12px; }
  @media (prefers-reduced-motion: reduce) { #pd-bar.pd-story .pd-bar-vw { transition: none; } }
  #pd-bar.pd-story .pd-bar-visit { opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 0.3s ease, visibility 0s linear 0.3s; }
  #pd-bar.pd-story .pd-bar-visit.on { opacity: 1; visibility: visible; pointer-events: auto; transition: opacity .3s ease, visibility 0s; }
  /* the close (Figma Bar pill 541:173, Close): flat, round, 29 px, two soft shadows, the 10 px x; pressed a shade darker */
  #pd-bar.pd-story .pd-x { position: relative; top: auto; right: auto; flex: none; width: 29px; height: 29px; padding: 0; border: 0; border-radius: 16px; display: grid; place-items: center;
    background: #ebe9e5; box-shadow: 0 0 0.5px rgba(0, 0, 0, 0.3), 0 1px 1.5px rgba(0, 0, 0, 0.05); color: #1d1b18; transition: none; }
  #pd-bar.pd-story .pd-x:hover { color: #1d1b18; }
  #pd-bar.pd-story .pd-x:active { background: #e3e1dc; }
  #pd-bar.pd-story .pd-x svg { filter: none; transform: none; transition: none; }
  /* (fahmi, Nov 29, his reference) hovered, a thin ring draws itself round the button clockwise from 12 (0.2 s); away,
     its end runs back to 12 (0.25 s), from wherever it is. The keyboard's focus shows it too. It never takes the pointer */
  #pd-bar.pd-story .pd-x-r { position: absolute; inset: 0; pointer-events: none; overflow: visible; }
  #pd-bar.pd-story .pd-x-r circle { fill: none; stroke: rgba(52, 49, 44, 0.45); stroke-width: 1; stroke-dasharray: 100 100; stroke-dashoffset: 100;
    stroke-opacity: 0; transition: stroke-dashoffset .25s cubic-bezier(.4, 0, .2, 1), stroke-opacity 0s linear .25s; }   /* (off once back at 12: no sliver at rest) */
  @media (hover: hover) { #pd-bar.pd-story .pd-x:hover .pd-x-r circle { stroke-dashoffset: 0; stroke-opacity: 1; transition: stroke-dashoffset .2s cubic-bezier(0, 0, .2, 1), stroke-opacity 0s; } }
  #pd-bar.pd-story .pd-x:focus-visible .pd-x-r circle { stroke-dashoffset: 0; stroke-opacity: 1; transition: stroke-dashoffset .2s cubic-bezier(0, 0, .2, 1), stroke-opacity 0s; }
  @media (prefers-reduced-motion: reduce) { #pd-bar.pd-story .pd-x-r circle { transition: none !important; } }
  #pd-bar.pd-story .pd-x-i .pd-x-s { visibility: hidden; }
  /* (fahmi, Dec 8: "make it with dark bg like other") Recent Work pages: the dark of their full-screen pictures (visual-zoom, #101010), the text light */
  #pd.pd-dark, #pd.pd-dark.pd-story { background: #101010; color: rgba(236, 235, 233, 0.62); scrollbar-color: #3a3a3a transparent; }
  #pd.pd-dark.pd-story::before, #pd.pd-dark::before { background: #101010 !important; }   /* (the strip over it dark too while the bar slides up on close: no light band) */
  html.pd-open:has(#pd.pd-dark), html.pd-open:has(#pd.pd-dark) body { background: #101010; }   /* (and the window behind it: no light frame as the bar goes) */
  #pd.pd-dark::-webkit-scrollbar-thumb { background: #3a3a3a; }
  #pd.pd-dark .ps-line { color: #ecebe9; }
  #pd.pd-dark .ps-cap { color: rgba(236, 235, 233, 0.5); }
  #pd.pd-dark .pd-end { background: #101010; }
  #pd.pd-dark.pd-story > .pd-top::after { display: none; }   /* (the light stone's fade into the footer: not on the dark page) */
  #pd.pd-dark .pd-talk > span { color: rgba(236, 235, 233, 0.8); }
  #pd.pd-dark.pd-story .pw-gal { --color-project: #1a1a1a; }
  #pd-bar.pd-story.pd-dark { background: #1c1c1c; }
  #pd-bar.pd-story.pd-dark h1, #pd-bar.pd-story.pd-dark .pd-bar-r { background: #101010; }
  #pd-bar.pd-story.pd-dark h1 span { color: #ecebe9; }
  #pd-bar.pd-story.pd-dark .pd-x { background: #1f1f1f; color: #ecebe9; box-shadow: 0 0 0.5px rgba(255, 255, 255, 0.35); }
  #pd-bar.pd-story.pd-dark .pd-x:hover { color: #fff; }
  #pd-bar.pd-story.pd-dark .pd-x:active { background: #2a2a2a; }
  #pd-bar.pd-story.pd-dark .pd-x-r circle { stroke: rgba(236, 235, 233, 0.5); }
  #pd-bar.pd-story.pd-dark .pd-x:focus-visible { outline-color: rgba(236, 235, 233, 0.4); }
   /* (the two strokes: only while it turns in or out; at rest the one path, as drawn before) */
  #pd-bar.pd-story .pd-bar-visit:focus-visible, #pd-bar.pd-story .pd-x:focus-visible { outline: 2px solid rgba(29, 27, 24, 0.35); outline-offset: 2px; }
  #pd-bar.pd-story .pd-bar-visit:focus:not(:focus-visible), #pd-bar.pd-story .pd-x:focus:not(:focus-visible) { outline: none; }
  /* the stone pills (Figma Bar pill 541:173 Visit site, Let's Talk 541:183): a 1.5 px bevel (its gradient) round a face
     (its gradient, three soft lights, a faint grain, the label with a light under it, the inset shadows over it);
     Rest / Hover / Pressed, nothing moves on a press (fahmi). The intro's is drawn the same way (story-reveal.js) */
  .stone { --fh: 29px; --r: 16px; --ab: 173.79deg; --af: 174.16deg;
    --b0: #fbfaf8; --b1: #e3e1dc; --b1s: 45%; --b2: #ada9a1; --f0: #f5f4f1; --f1: #ecebe8; --f1s: 55%; --f2: #dedcd7;
    --g1: rgba(255, 255, 255, 0.2); --g2: rgba(143, 138, 128, 0.1); --g3: rgba(255, 255, 255, 0.35);
    --tc: #34312c; --ts: 0.4px 0.4px 0 rgba(255, 255, 255, 0.85);
    --sh: inset 0 -4px 5px rgba(0, 0, 0, 0.05), inset -0.75px -1.5px 1.6px rgba(0, 0, 0, 0.13), inset 0.5px 1px 0.6px rgba(255, 255, 255, 0.95);
    position: static; flex: none; box-sizing: border-box; display: inline-flex; align-items: flex-start; padding: 1.5px; border: 0; border-radius: var(--r);
    background: linear-gradient(var(--ab), var(--b0) 0%, var(--b1) var(--b1s), var(--b2) 100%); text-decoration: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .stone > span { position: relative; display: flex; align-items: center; justify-content: center; box-sizing: border-box; height: var(--fh); padding: 0 14px; border-radius: calc(var(--fh) / 2);
    background: ${GRAIN}, radial-gradient(100% 62.5% at 50% 100%, var(--g1), rgba(255, 255, 255, 0)), radial-gradient(62.5% 33.33% at 20% 36.67%, var(--g2), rgba(143, 138, 128, 0)),
      radial-gradient(55.56% 31.25% at 74.44% 62.5%, var(--g3), rgba(255, 255, 255, 0)), linear-gradient(var(--af), var(--f0) 0%, var(--f1) var(--f1s), var(--f2) 100%);
    font: 400 12px/24px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: -0.24px; text-transform: uppercase; white-space: nowrap; color: var(--tc); text-shadow: var(--ts); }
  .stone > span::after { content: ''; position: absolute; inset: 0; border-radius: inherit; box-shadow: var(--sh); pointer-events: none; }
  @media (hover: hover) { .stone:hover { --b0: #efeeeb; --b1: #dddbd6; --b2: #bdbab3; --f0: #ebeae7; --f1: #e4e3df; --f2: #d8d6d1;
    --g1: rgba(255, 255, 255, 0.12); --g2: rgba(143, 138, 128, 0.06); --g3: rgba(255, 255, 255, 0.21); --tc: #2b2925;
    --sh: inset -0.75px -1.25px 1.4px rgba(0, 0, 0, 0.11), inset 0.5px 1px 0.6px rgba(255, 255, 255, 0.6); } }
  .stone:active { --b0: #a9a59d; --b1: #d2d0ca; --b1s: 50%; --b2: #f7f6f3; --f0: #d4d2cd; --f1: #dddbd7; --f1s: 40%; --f2: #e5e4e0;
    --g1: rgba(255, 255, 255, 0.08); --g2: rgba(143, 138, 128, 0.04); --g3: rgba(255, 255, 255, 0.14); --tc: #837e78; --ts: 0.4px 1px 0 rgba(255, 255, 255, 0.85);
    --sh: inset -0.5px -1px 0.5px rgba(255, 255, 255, 0.5), inset 0.75px 2px 2.5px rgba(0, 0, 0, 0.26); }
  .stone:focus { outline: none; } .stone:focus-visible { outline: 2px solid rgba(29, 27, 24, 0.35); outline-offset: 2px; }
  .stone-talk { --fh: 31px; --r: 17px; --ab: 174.05deg; --af: 174.39deg; }
  /* (fahmi, Nov 25) the story's sections on a thin line at the left: one short mark a section, the one in view longer and
     dark, the count over them; a click scrolls there. Not over the cover's intro, not on phones */
  #ps-nav { position: fixed; left: 8px; top: calc(50% + 29px); z-index: 42; transform: translateY(-50%); display: flex; flex-direction: column; align-items: flex-start;
    opacity: 0; visibility: hidden; transition: opacity .35s ease, visibility 0s linear .35s; }
  #ps-nav.on { opacity: 1; visibility: visible; transition: opacity .35s ease, visibility 0s; }
  #ps-nav .ps-nav-n { margin: 0 0 8px; display: grid; font: 400 12px/14px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0; color: rgba(29, 27, 24, 0.4);
    font-variant-numeric: tabular-nums; }
  #ps-nav .ps-nav-n b { font-weight: 400; color: rgba(29, 27, 24, 0.85); }
  #ps-nav button { display: flex; align-items: center; width: 16px; height: 5px; margin: 0; padding: 0; border: 0; background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  #ps-nav button i { display: block; width: 8px; height: 1px; background: rgba(29, 27, 24, 0.25); transition: width .3s cubic-bezier(.2,.7,.2,1), background-color .3s ease; }
  #ps-nav button:hover i { width: 12px; background: rgba(29, 27, 24, 0.55); }
  #ps-nav button.cur i { width: 16px; background: rgba(29, 27, 24, 0.85); }
  #ps-nav button:focus-visible { outline: none; } #ps-nav button:focus-visible i { box-shadow: 0 0 0 1.5px rgba(29, 27, 24, 0.3); }
  @media (max-width: 759px) { #ps-nav { display: none; } }
  @media (max-width: 759px) {
    /* (phones: the same 56 px bar and 2 px strip, 16 px in) */
    #pd-bar.pd-story h1 { padding: 8px 16px; }
    #pd-bar.pd-story .pd-bar-r { padding: 12px 16px; }
    /* (fahmi, Dec 2 23:07 / 23:52 recordings) every part's text comes first, above its picture(s), and the gaps group
       them: text to its picture 24, picture to its caption 8, the two pictures of a pair 32, one part to the next 96 */
    #pd .ps-beat { min-height: 0; padding: 48px 16px; flex-direction: column; gap: 24px; }
    #pd .ps-left { flex-direction: column; }
    #pd .ps-right .ps-col { order: -1; }
    #pd .ps-two { flex-direction: column; gap: 32px; width: 100%; }
    #pd .ps-item, #pd .ps-row .ps-item { width: 100%; margin-left: 0; }
    #pd .ps-col { flex: none; }
    #pd .ps-rows { padding: 16px 16px 0; }
    #pd .ps-rows { gap: 96px; }
    #pd .ps-row { flex-direction: column; gap: 96px; }
    /* (fahmi, Dec 2 22:30 / 22:40 recordings at 393) the side lines take the screen's width (their 440 px let the whole
       page pan sideways: captions cut, visuals off-centre), and nothing may pan it sideways again; the captions in the
       flow, centred, close under their picture, 40 px before what follows (they sat 4 px over the next line and read as
       one with it); room under the last one (it sat under the footer band) */
    #pd { overflow-x: hidden; }
    #pd .ps-col { width: 100%; }
    #pd .ps-cap { position: static; margin-top: 8px; text-align: center; white-space: normal; }
    /* (fahmi, Dec 3: the story lines' enters are set for desktop; on a phone they wrap on their own) */
    #pd .ps-line { white-space: normal; }
    #pd .ps-rows { padding-top: 48px; padding-bottom: 64px; }
  }
  @media (max-width: 759px) {
    #pd-bar { top: 2px; }
    #pd .pd-hero { grid-template-columns: minmax(0, 1fr); padding-left: 16px; padding-right: 16px; gap: 32px; }
    #pd .pd-side, #pd .pd-l, #pd .pd-r { justify-self: stretch; width: auto; grid-row: auto; }
    #pd .pd-txt .pd-pill { margin-top: 12px; }
    #pd .pd-row, #pd .pd-row.wide-left, #pd .pd-row.wide-right { grid-template-columns: minmax(0, 1fr); aspect-ratio: auto; }
    #pd .pd-row .pd-tile { aspect-ratio: 734 / 585; }
  }
`;
  style.textContent += STONE_CSS;
  // (every #pd rule also holds for a page sliding out (.pd-ghost, goTo): the same look while it leaves)
  style.textContent = style.textContent.replace(/#pd(?![-\w])/g, ':is(#pd, .pd-ghost)') + STONE_PROP;
  document.head.appendChild(style);

  const el = document.createElement('div');
  el.id = 'pd'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'pd-title');
  document.body.appendChild(el);
  // the plaster: made once, in idle time (its tile the CSS background and the open's picture's background)
  let plaster = null;
  (window.requestIdleCallback || setTimeout)(() => {
    plaster = plasterTile();
    plaster.toBlob((b) => { if (b) el.style.setProperty('--pd-plaster', `url(${URL.createObjectURL(b)})`); });
  }, { timeout: 2000 });
  // the plaque sits outside the growing layer: it takes the tab plaque's place at once, for as long as it is open
  const bar = document.createElement('nav');
  bar.id = 'pd-bar'; bar.hidden = true; bar.setAttribute('aria-label', 'Project');
  document.body.appendChild(bar);
  const barOn = (v) => { bar.hidden = !v; document.documentElement.classList.toggle('pd-bar-on', v); if (!v) { bar.classList.remove('pd-in', 'pd-out', 'pd-now'); barOn.offAt = performance.now(); } };
  const navOff = (v) => document.documentElement.classList.toggle('pd-nav-off', v);   // the room's tab away (at the click, until the close)
  // (fahmi, Nov 29) the bar's entrance: 0.1 s after the cover's glide (project-list.js), 0.4 s down, its label and x
  // riding down with it (no carve: the slide is what shows), all before the hand-over at OPEN_S
  const BAR = { at: OPEN_S_SHARED * OPEN_GLIDE + 0.1, slide: 0.4, up: 0.25 };
  const barT = { enter: 0, carve: 0 };
  const barClear = () => { clearTimeout(barT.enter); clearTimeout(barT.carve); barT.enter = barT.carve = 0; };
  const barText = () => bar.querySelectorAll('.pd-bar-visit, .pd-x, .pd-bar-l > span');
  function barIn(slide) {                              // the bar onto the screen: sliding (its text with it) or at once
    barClear();
    if (!slide) { bar.classList.add('pd-now'); bar.classList.remove('pd-out'); bar.classList.add('pd-in'); for (const b of barText()) showText(b); void bar.offsetWidth; bar.classList.remove('pd-now'); return; }
    bar.classList.remove('pd-out'); bar.classList.add('pd-in');
  }
  // (fahmi, Nov 29, his reference) the bar's x: in, its two strokes grow out of the centre (the second 40 ms behind)
  // while it turns a quarter, -90 to 0 (0.3 s, starting 0.15 s before the bar lands); out, it turns on to 90 while the
  // strokes shrink back into the centre (0.2 s, easing in), then gone. Drawn per frame; at rest, the one path as before
  const bez = (x1, y1, x2, y2) => (t) => {              // a CSS cubic-bezier, solved for x
    if (t <= 0) return 0; if (t >= 1) return 1;
    let u = t; for (let i = 0; i < 8; i++) { const x = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3 - t, dx = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u; if (Math.abs(x) < 1e-5 || !dx) break; u = Math.min(1, Math.max(0, u - x / dx)); }
    return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
  };
  const X_IN = { at: BAR.at + 0.25, dur: 0.3, lag: 0.04, ease: bez(0.2, 0.7, 0.2, 1) }, X_OUT = { dur: 0.2, ease: bez(0.4, 0, 1, 1) };
  function xDraw(btn, rot, s1, s2) {                   // the x mid-turn: two strokes of share s1, s2 of their length, centred
    const svg = btn && btn.querySelector('.pd-x-i'); if (!svg) return;
    const g = svg.querySelector('g'), all = svg.querySelector('.pd-x-all'), st = svg.querySelectorAll('.pd-x-s');
    all.style.visibility = 'hidden'; g.setAttribute('transform', `rotate(${rot.toFixed(2)} 5 5)`);
    [s1, s2].forEach((s, i) => { const e = st[i]; e.style.visibility = s > 0.002 ? 'visible' : 'hidden'; e.style.strokeDasharray = `${(2 * s).toFixed(4)} 2`; e.style.strokeDashoffset = (-(1 - s)).toFixed(4); });
  }
  function xRest(btn, shown) {                         // at rest: the x as drawn before, or nothing
    const svg = btn && btn.querySelector('.pd-x-i'); if (!svg) return;
    if (btn.__xr) { cancelAnimationFrame(btn.__xr); btn.__xr = 0; }
    svg.querySelector('g').removeAttribute('transform'); svg.querySelector('.pd-x-all').style.visibility = shown ? '' : 'hidden';
    for (const e of svg.querySelectorAll('.pd-x-s')) e.style.visibility = '';
  }
  function xPlay(btn, dir) {                           // 'in' or 'out'
    if (!btn) return;
    if (btn.__xr) cancelAnimationFrame(btn.__xr);
    if (reducedMotion) { xRest(btn, dir === 'in'); return; }
    let t0 = 0;
    const f = (now) => {
      if (!t0) t0 = now;
      const t = (now - t0) / 1000;
      if (dir === 'in') {
        const k = Math.min(1, t / X_IN.dur), s1 = X_IN.ease(Math.min(1, t / (X_IN.dur - X_IN.lag))), s2 = X_IN.ease(Math.max(0, Math.min(1, (t - X_IN.lag) / (X_IN.dur - X_IN.lag))));
        if (k >= 1) { btn.__xr = 0; xRest(btn, true); return; }
        xDraw(btn, -90 * (1 - X_IN.ease(k)), s1, s2);
      } else {
        const k = Math.min(1, t / X_OUT.dur), e = X_OUT.ease(k);
        if (k >= 1) { btn.__xr = 0; xRest(btn, false); return; }
        xDraw(btn, 90 * e, 1 - e, 1 - e);
      }
      btn.__xr = requestAnimationFrame(f);
    };
    btn.__xr = requestAnimationFrame(f);
  }
  const barH = () => 58;   // (the bar and its 2 px strip: the page starts under them)

  const parse = (hash) => {
    const m = HASH.exec(hash || ''); if (!m) return null;
    const set = sets.find(([key]) => key === m[1]), n = +m[2];
    return set && n >= 1 && n <= (typeof count === 'function' ? count(set[0]) : count) ? { key: set[0], label: set[1], tab: set[2], n, slug: `${set[0]}-${m[2]}` } : null;
  };
  const nn = (n) => String(n).padStart(2, '0');
  const here = () => { const s = slugHere(); return s ? parse('#project/' + s) : null; };   // (the page the address names: /beam or the old hash)
  const urlOf = (p) => (pathOf(p.slug) || '/#project/' + p.slug) + location.search;

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nameOf = (p) => { const info = projectInfo(p.slug); return info ? info.title : `${p.label} ${nn(p.n)}`; };
  const storyOf = (p) => { const i = p && projectInfo(p.slug); return i && i.story ? i : null; };
  // the page's cover box in CSS px, in the window (the open lands on it, the close lifts off it): a story page's own
  // (fahmi's Figma 501:16: 836 x 627 at 1440 x 900, 4 : 3, centred across, 137 px under the bar: y 195; smaller when
  // the window is too short to keep 54 px under it; phones: the window's width less 16 a side, centred under the bar),
  // otherwise the room's (--bw, --bh, --btop, under the bar)
  const COVER_TOP = 58 + 137, COVER_FOOT = 54;
  function coverBox(p) {
    const vw = window.innerWidth, vh = window.innerHeight;
    if (storyOf(p)) {
      const ph = vw < 760;
      let w = ph ? vw - 32 : Math.round(Math.max(240, Math.min(vw * 836 / 1440, (vh - COVER_TOP - COVER_FOOT) * 4 / 3))); if ((vw - w) % 2) w -= 1;
      const h = Math.round(w * 3 / 4);
      // (fahmi, Nov 29) centred under the bar, the same gap above and below; a window too short for that keeps the old top
      const mid = Math.round(barH() + (vh - barH() - h) / 2);
      return { w, h, top: ph || (vh - barH() - h) / 2 >= COVER_FOOT ? mid : COVER_TOP };
    }
    return { w: Math.round(cssPx('--bw') || vw * 0.515), h: Math.round(cssPx('--bh') || vh * 0.48), top: cssPx('--btop') + barH() };
  }
  const setStoryBox = (p) => { const b = coverBox(p); el.style.setProperty('--sw', b.w + 'px'); el.style.setProperty('--sh', b.h + 'px'); el.style.setProperty('--st', (b.top - barH()) + 'px'); };
  function renderBar(p) {
    const name = esc(nameOf(p)), info = projectInfo(p.slug), url = info && info.url;
    bar.classList.add('pd-story'); bar.classList.remove('ps-on', 'inv'); bar.classList.toggle('pd-dark', p.key === 'recent');   // (fahmi, Nov 25: every page has the story's bar: the name, Visit site, x)
    // (fahmi's Figma 501:16: the number from the showcase's order, 01 Beam .. 04 Avea, and the name; the close's x is
    // the design's icon/close as it is)
    bar.innerHTML = `<h1 id="pd-title" class="pd-bar-l">${p.key === 'recent' ? '' : `<span class="pd-bar-n">${nn(p.n)}</span>`}<span class="pd-bar-name">${name}</span></h1>
        <div class="pd-bar-r">${url ? `<span class="pd-bar-vw"><span class="pd-bar-vi"><a class="pd-bar-visit stone" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Visit the ${name} site (opens in a new tab)"><span>Visit site</span></a></span></span>` : ''}<button type="button" class="pd-x" aria-label="Close project (Esc)"><svg class="pd-x-r" width="29" height="29" viewBox="0 0 29 29" aria-hidden="true"><circle cx="14.5" cy="14.5" r="13.75" pathLength="100" transform="rotate(-90 14.5 14.5)"/></svg><svg class="pd-x-i" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><g><path class="pd-x-all" d="M1.66667 1.66667L8.33333 8.33333M8.33333 1.66667L1.66667 8.33333" stroke-width="1.1667" stroke-linecap="round" stroke="currentColor"/><path class="pd-x-s" d="M1.66667 1.66667L8.33333 8.33333" pathLength="2" stroke-width="1.1667" stroke-linecap="round" stroke="currentColor"/><path class="pd-x-s" d="M8.33333 1.66667L1.66667 8.33333" pathLength="2" stroke-width="1.1667" stroke-linecap="round" stroke="currentColor"/></g></svg></button></div>`;
    bar.querySelector('.pd-x').onclick = () => close();
  }
  // the next and the previous project (fahmi, Nov 25): in its own set, looping (Selected 1..8, Recent Work 1..7)
  // (only the ones with a page: Selected 01..04 today; a page reached by its link alone, a card still to come, loops
  // through its whole set)
  const neighbour = (p, dir) => {
    const N = typeof count === 'function' ? count(p.key) : count, slug = (n) => `${p.key}-${nn(n)}`;
    let ns = []; for (let n = 1; n <= N; n++) ns.push(n);
    if (hasPage(slug(p.n))) ns = ns.filter((n) => hasPage(slug(n)));
    if (ns.length < 2 || p.key === 'recent') return null;   // (fahmi, Dec 8: Recent Work pages have no next or previous)
    const i = ns.indexOf(p.n); return parse('#project/' + slug(ns[((i + dir) % ns.length + ns.length) % ns.length]));
  };
  const RING_SVG = (d) => '<span class="ps-pull-b"><svg class="ps-pull-r" viewBox="0 0 29 29" width="29" height="29" aria-hidden="true"><circle class="ps-pull-t" cx="14.5" cy="14.5" r="13.75"/><circle class="ps-pull-f" cx="14.5" cy="14.5" r="13.75"/></svg>'
    + `<svg class="ps-pull-a" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="1.1667" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
  const ARROW_DOWN = 'M5 1.8V8.2M2 5.2L5 8.2L8 5.2', ARROW_UP = 'M5 8.2V1.8M2 4.8L5 1.8L8 4.8';
  function ringsHTML(p) {
    const nx = neighbour(p, 1), pv = neighbour(p, -1);
    return (nx ? `<div class="ps-pull ps-next" aria-hidden="true">${RING_SVG(ARROW_DOWN)}<p class="ps-pull-l"><span>Next project</span><b>${esc(nameOf(nx))}</b></p></div>` : '')
      + (pv ? `<div class="ps-pull ps-prev" aria-hidden="true">${RING_SVG(ARROW_UP)}<p class="ps-pull-l"><span>Previous project</span><b>${esc(nameOf(pv))}</b></p></div>` : '');
  }
  function renderPage(p) {
    unmountLive(); storyOff();
    let img = 0;
    const tile = () => `<div class="pd-tile"><span>Image ${nn(++img)}</span></div>`;
    const info = projectInfo(p.slug), name = esc(nameOf(p));
    el.classList.toggle('pd-story', !!(info && info.story));
    el.classList.toggle('pd-dark', p.key === 'recent');   // (fahmi, Dec 8: Recent Work pages dark, like their full-screen pictures)
    if (info && info.story) { renderStory(p, info, name); return; }
    const shell = info && galleryShell(p.slug);
    const gallery = info
      ? (shell ? `<section class="pd-top pw-gal" aria-label="Gallery">${shell}</section>` : '')   // (a cover-only project: no gallery)
      : `<section class="pd-gal pd-top" aria-label="Gallery">${ROWS.map((r) => `<div class="pd-row ${r}">${tile()}${tile()}</div>`).join('')}</section>`;
    const facts = info
      ? (info.details || []).map(({ label, lines }) => `<div><dt>${esc(label)}</dt><dd>${lines.map(esc).join('<br>')}</dd></div>`).join('')
      : `<div><dt>Year</dt><dd>2026</dd></div>
              <div><dt>Type</dt><dd>Project type</dd></div>
              <div><dt>Role</dt><dd>Role + Role</dd></div>
              <div><dt>Deliverables</dt><dd>Deliverable · Deliverable · Deliverable · Deliverable</dd></div>`;
    const text = info
      ? `${(info.description || []).map((t) => `<p>${esc(t)}</p>`).join('')}
            ${info.url ? `<a class="pd-pill" href="${esc(info.url)}" target="_blank" rel="noopener noreferrer" aria-label="Visit the ${name} site (opens in a new tab)">Visit site ↗</a>` : ''}`
      : `<p>A short description of the project: what it is, and who it is for.</p>
            <p>A second line on what it helps people do, and what the work covered.</p>
            <a class="pd-pill" href="#">Visit site ↗</a>`;
    el.innerHTML = `
      <section class="pd-hero" aria-label="Overview">
        <div class="pd-side pd-l">
          <p class="pd-name">${name}</p>
          <p class="pd-tags">${info ? esc(info.category || '') : 'Tag · Tag · Tag · Tag'}</p>
          <dl>
            ${facts}
          </dl>
        </div>
        <div class="pd-img" role="img" aria-label="${name}"></div>
        <div class="pd-side pd-r pd-txt">
          ${text}
        </div>
      </section>
      ${gallery}
      <div class="pd-in pd-foot">
        <footer class="pd-end">
          <div class="pd-talk"><span>Have something you want to discuss?</span><a class="pd-talk-btn stone stone-talk" href="https://t.me/fahmiauliya" target="_blank" rel="noopener"><span>Let’s Talk</span></a></div>
        </footer>
      </div>
      ${ringsHTML(p)}`;
    el.querySelector('.pd-img').appendChild(coverEl(p));
    if (info) addStills(el.querySelector('section.pw-gal'), p.slug);   // (no-op when the shell has them already)
    for (const a of el.querySelectorAll('a[href="#"]')) a.onclick = (e) => e.preventDefault();
  }

  // a story page (src/projects/shell.js story): the cover held on the first screens with its intro (read out here, drawn
  // by story-reveal.js), the beats and rows round the visuals' slots (the same figures the gallery has, so its live
  // tiles mount there), the footer, the pull ring
  function renderStory(p, info, name) {
    setStoryBox(p);
    const s = info.story, visit = info.url ? `<a class="ps-visit" href="${esc(info.url)}" target="_blank" rel="noopener noreferrer" aria-label="Visit the ${name} site (opens in a new tab)">Visit site ↗</a>` : '';
    el.innerHTML = `
      <section class="pd-hero" aria-label="Overview">
        <div class="pd-stick"><div class="ps-cover">
          <div class="pd-img" role="img" aria-label="${name}"></div>
          <div class="ps-intro">${(info.description || []).map((t) => `<p>${esc(t)}</p>`).join('')}</div>${visit}
        </div></div>
      </section>
      <section class="pd-top pw-gal ps-gal" aria-label="The story">${storyShell(p.slug) || ''}</section>
      <div class="pd-in pd-foot">
        <footer class="pd-end">
          <div class="pd-talk"><span>Have something you want to discuss?</span><a class="pd-talk-btn stone stone-talk" href="https://t.me/fahmiauliya" target="_blank" rel="noopener"><span>Let’s Talk</span></a></div>
        </footer>
      </div>
      ${ringsHTML(p)}`;
    el.querySelector('.pd-img').appendChild(coverEl(p));
    addStills(el.querySelector('section.pw-gal'), p.slug);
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
  // A coded cover has size-matched stills (a list of widths, tools/project-covers.mjs): the smallest at least as wide
  // as the page's cover box needs at this window and density is loaded (the same pixels as its live cover where they
  // hand over), and the choice is made again after a resize.
  const stillWidth = (list, slug) => {                       // (the width the cover's frame is drawn at in the page's box)
    const b0 = coverBox(slug ? { slug } : null), bw = b0.w || window.innerWidth * 0.92, bh = b0.h || bw / 2.08;
    const [fw, fh] = (slug && projectInfo(slug) && projectInfo(slug).cover) || [806, 706];   // (its own design frame: Almanac's is 836 x 627)
    const need = Math.round(fw * Math.max(bw / fw, bh / fh) * Math.min(window.devicePixelRatio || 1, 2));
    return list.find((w) => w >= need) || list[list.length - 1];
  };
  const coverSrc = (slug) => { const v = realCovers[slug]; return Array.isArray(v) ? `/projects/${slug}/cover-${stillWidth(v, slug)}.webp` : `/projects/${slug}/cover.webp`; };
  const loadCover = (slug) => {
    const src = coverSrc(slug), have = realImgs.get(slug);
    if (have && have.dataset.src === src) return Promise.resolve();
    const im = new Image(); im.dataset.src = src; im.src = src;
    return im.decode().then(() => { realImgs.set(slug, im); for (const k of [...realCache.keys()]) if (k.startsWith(slug + '-')) realCache.delete(k); },
      () => { if (!have) delete realCovers[slug]; });
  };
  // (fahmi, Dec 3 14:48 "the image still looks like skeleton": the room's first card showed its dark stand-in, then its
  // picture popped in) the covers of the cards the room shows first (the first set) load at once, alongside the hero,
  // and the Home preloader counts them and opens only once they are in (core/load-progress.js pagePictures), so the room
  // is drawn with its real pictures from the start. The others still wait for the hero (core/hero-gate.js), as before.
  const firstKey = sets[0][0], firstN = typeof count === 'function' ? count(firstKey) : count;
  const isFirst = (slug) => { const m = /^([a-z]+)-(\d+)$/.exec(slug); return !!m && m[1] === firstKey && +m[2] <= firstN; };
  const coversJson = fetch('/projects/covers.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).then((j) => { realCovers = j || {}; return realCovers; }, () => ({}));
  const firstCovers = coversJson.then((c) => Promise.all(Object.keys(c).filter(isFirst).map((slug) => pagePictures.add('cover:' + slug, COVER_BYTES, loadCover(slug)))));
  // (fahmi, Dec 8 "make it lighter, not the quality") the other set's covers (Recent) wait for `later` too: the visitor
  // showing they want them (the Recent tab under the pointer or the finger, the showcase scrolled into) or, on a
  // desktop, Home's own loading all done and the browser idle (project-swap.js recentWanted); its pages' stills with them
  const restCovers = (c) => Promise.all(Object.keys(c).filter((slug) => !isFirst(slug)).map(loadCover));
  const firstIn = Promise.all([firstCovers, heroGate.then(() => coversJson)]);
  const coversReady = Promise.all([firstIn, later]).then(([[, c]]) => restCovers(c), () => {});
  // the real projects' first-row tile stills (a few small images, the ones an open's picture shows), in idle time
  // once the covers are in: so an open's picture has them however it is opened (no hover, a tap)
  const stillsOf = (first) => () => (window.requestIdleCallback || setTimeout)(() => { for (const slug of realSlugs) if (isFirst(slug) === first) preloadStills(slug, { first: true }); }, { timeout: 3000 });
  Promise.all([firstIn, preloaderGone]).then(stillsOf(true), () => {}); coversReady.then(stillsOf(false));   // (Dec 16: after the preloader)
  let coverResize = 0;
  window.addEventListener('resize', () => { clearTimeout(coverResize); coverResize = setTimeout(() => { for (const slug of Object.keys(realCovers)) if (Array.isArray(realCovers[slug]) && realImgs.has(slug)) loadCover(slug); }, 400); }, { passive: true });   // (only the ones already in: the others wait for `later`)
  // a real cover laid out as the hero shows it (object-fit: cover over the window), resampled once, smoothly: the
  // hero and the cards' shader both use these very pixels, so the two match exactly
  const realCache = new Map();
  function realCanvas(p, w, h, dpr) {
    const im = realImgs.get(p.slug); if (!im) return null;
    const key = `${p.slug}-${w}x${h}@${dpr}`;
    if (realCache.has(key)) return realCache.get(key);
    const c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    const info = projectInfo(p.slug);
    if (info && info.cover) {                            // a coded cover's still: its frame placed as the live cover is
      const pl = coverPlace(info.cover, w, h, dpr), k = info.cover[0] * pl.s * dpr / im.naturalWidth;
      g.fillStyle = info.panel || '#fafafa'; g.fillRect(0, 0, c.width, c.height);   // its panel colour round the whole cover
      g.drawImage(im, pl.x, pl.y, im.naturalWidth * k, im.naturalHeight * k);
    } else {
      const k = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k;
      g.drawImage(im, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
    }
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
    const b = coverBox(p);
    f.appendChild(copyOf(cardCover(p, b.w, b.h, dpr), 'pd-big'));
    f.appendChild(copyOf(cardCover(p, Math.round(cssPx('--cw') || window.innerWidth * 0.448), Math.round(cssPx('--ch') || window.innerHeight * 0.418), dpr), 'pd-small'));
    return f;
  }

  // ---------------------------------------------------------------- a picture of the page (for the strip's stretch)
  // Painted from the page's own layout at this window size: the wall tile (fixed, 100vh tall, centred), then every
  // element in order (backgrounds, borders with their radii, the icon's dotted halo, the text word by word at the
  // positions the browser gave it). live: the page is open, as it is scrolled; otherwise it is laid out unseen.
  const wallImg = new Image(); let wallReady = Promise.resolve();
  if (wall) { wallImg.src = wall; wallReady = pagePictures.add('room-wall', WALL_BYTES, wallImg.decode().catch(() => {})); }   // (Dec 3: at once, with the first covers)
  const firstReady = Promise.all([wallReady, firstCovers]).catch(() => {});
  firstReady.then(() => pagePictures.done());
  const rgba = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return v.length < 4 ? [...v, 1] : v; };
  // the page's elements in order, for its picture: a real project's tiles count as their panels only (the figure, and
  // a Beam tile's preview panel), as the gallery's shell has them, and the live cover not at all, so the close's
  // picture of a page with its pieces mounted is the open's picture of its shell (and walks a few dozen elements)
  const pageElements = () => {
    const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_ELEMENT, { acceptNode(e) {
      if (e.classList.contains('pd-live') || e.classList.contains('ps-gl')) return NodeFilter.FILTER_REJECT;   // (the reveal: the pictures show the cover)
      if (e.classList.contains('ps-pull')) return NodeFilter.FILTER_REJECT;   // (the next / previous rings: unseen at rest, never in the picture)
      const f = e.parentElement && e.parentElement.closest('section.pw-gal figure');
      return f && !(e.parentElement === f && (e.classList.contains('beam-visual-preview') || e.classList.contains('pw-still'))) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    } });
    while (w.nextNode()) out.push(w.currentNode);
    return out;
  };
  function paint(p, cv, { live = false, scale = 0, noImage = false } = {}) {   // scale: canvas px per CSS px (default: the screen's)
    const vw = window.innerWidth, vh = window.innerHeight, dpr = scale || Math.min(window.devicePixelRatio || 1, 2);
    if (!live) { renderPage(p); el.style.visibility = 'hidden'; el.hidden = false; el.scrollTop = 0; }
    if (cv.width !== Math.round(vw * dpr) || cv.height !== Math.round(vh * dpr)) { cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); }   // (kept when the size is the same: no new 24 MB buffer per paint)
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = `rgb(${PLASTER.join(',')})`; g.fillRect(0, 0, vw, vh);   // the page's plaster, tiled from the window's top left as the CSS has it
    const flat = !!storyOf(p); if (flat) { g.fillStyle = p.key === 'recent' ? '#101010' : '#ecebe9'; g.fillRect(0, 0, vw, vh); }   // (a story page: the About page's flat wall)
    if (plaster && !flat) for (let y = 0; y < vh; y += TILE) for (let x = 0; x < vw; x += TILE) g.drawImage(plaster, x, y, TILE, TILE);
    const box = (r, cs, bw) => {
      const rad = cs.borderTopLeftRadius.endsWith('%') ? r.width * parseFloat(cs.borderTopLeftRadius) / 100 : parseFloat(cs.borderTopLeftRadius) || 0;
      g.beginPath(); g.roundRect(r.left + bw / 2, r.top + bw / 2, r.width - bw, r.height - bw, Math.max(0, Math.min(rad - bw / 2, (r.height - bw) / 2)));
    };
    for (const e of pageElements()) {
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
        const src = e.tagName === 'CANVAS' ? (e.dataset.slug ? (realCanvas(p, vw, vh, Math.min(window.devicePixelRatio || 1, 2)) || dummyCover(p, vw, vh, Math.min(window.devicePixelRatio || 1, 2))) : e)
          : (e.classList.contains('pw-still') ? stillImage(e.getAttribute('src')) || e : e);   // (a tile's still: decoded ahead, shell.js)
        const sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height;
        if (sw && sh) { const k = Math.max(r.width / sw, r.height / sh), dw = sw * k, dh = sh * k; g.save(); g.beginPath(); g.rect(r.left, r.top, r.width, r.height); g.clip(); g.drawImage(src, r.left + (r.width - dw) / 2, r.top + (r.height - dh) / 2, dw, dh); g.restore(); }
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

  // ---------------------------------------------------------------- the real projects' coded pieces (src/projects/)
  // Warmed (fetched and parsed) when the card is hovered or focused (project-list.js prepare) and when it is clicked
  // (begin), so they are ready by the landing. Nothing mounts during the open: a frame after it lands the live cover
  // mounts over the still (shown once its images are decoded, the next frame: its clocks still at 0, so the swap
  // shows no jump), then the tiles one per frame, nearest first (island.jsx). A close freezes them where they are
  // (nothing mounts or unmounts during its frames), hides the page, and takes them down one per frame once its reveal
  // has ended; the page is emptied after the last.
  let live = null;
  const warmUp = (p) => { const i = projectInfo(p.slug); if (i && i.cover) warm(p.slug).catch(() => {}); };
  function mountLive(p) {
    const info = projectInfo(p.slug); if (!info || !info.cover) return;   // (coded projects only: a cover-only one has no live pieces)
    const t = (live = { slug: p.slug });
    requestAnimationFrame(() => warm(p.slug).then(({ m, parts }) => requestAnimationFrame(() => {
      if (live !== t || !cur || cur.slug !== p.slug) return;
      t.ctl = m.createLive({ parts, coverBox: el.querySelector('.pd-img'), size: info.cover, place: coverPlace, panel: info.panel,
        gallery: el.querySelector('section.pw-gal'), scroller: el, eager: zoomTiles(p.slug) });   // (the magnifier's: built at once)
      const box = t.ctl.box;
      box.style.visibility = 'hidden';
      Promise.all([...box.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))).then(() => requestAnimationFrame(() => {
        if (live !== t) return;
        box.style.visibility = ''; t.ctl.release();   // shown at t = 0: its clocks start from here
      }));
    })).catch((e) => console.warn('project pieces failed to load', e)));
  }
  function unmountLive() {                            // at once (a page rendered over one still being taken down)
    if (!live) return;
    const t = live; live = null;
    if (t.ctl) t.ctl.destroy();
    el.classList.remove('pd-closing');
  }

  // ---------------------------------------------------------------- open and close (the strip plays the move)
  // a story page's motion: the scroll switches the cover for the intro (story-reveal.js), following it exactly over the
  // first REVEAL_VH of a screen (the cover is pinned for one): stop and it stops, scroll up and it rewinds; each fact's line fades in once its screen is 40% in view, and stays; at the end, pushing
  // on fills the ring at the bottom (it drains once you stop) and a full ring opens the next story. A flick's momentum
  // running into the end does not count: only a new push (after a pause), or one still growing once it has sat there
  // 0.3 s; a touch counts only the finger's own moves.
  let reveal = null, beatIo = null;
  const REVEAL_VH = 0.8;                             // (the text is whole by about 0.6 of it, then holds while still pinned)
  const revealAt = () => { if (reveal) reveal.set(el.scrollTop / (REVEAL_VH * window.innerHeight)); };
  // The next and the previous project (fahmi, Nov 25): at the end, pushing on fills the ring under the footer and a
  // full ring opens the next project; at the very top, pulling up (wheel up, or a finger down) fills one under the bar
  // and opens the previous. Each drains once you stop. Only a fresh gesture at the edge counts (a pause first, or one
  // still growing once it has sat there 0.3 s): a flick's momentum into the edge, or the scroll that opened the page
  // (LOCK_MS), never does. A touch counts only the finger's own moves.
  const PULL_PX = 520, PULL_TOUCH = 220, RING = 86.39, LOCK_MS = 700, PULL_TOP = 140, HOLD_MS = 1000;   // (HOLD_MS: fahmi, Nov 25: a pull let go stays a second, so a new drag carries it on)   // (wheel px / finger px for a full pull; the ring's length; the page's most move)   // (px of wheel / of finger for a full ring; drain per s; the ring's length)
  // (fahmi, Nov 29) letting go never jumps: scrolling back unwinds the pull with the wheel (UNWIND_PX a full one, twice
  // as fast as it winds), held only REV_HOLD_MS after that; let go, held HOLD_MS, then the page eases back from where it
  // is (ease-out cubic, SETTLE_MS + SETTLE_PER_MS for a full pull's 140 px), the ring and its name following
  const UNWIND_PX = 260, REV_HOLD_MS = 150, SETTLE_MS = 250, SETTLE_PER_MS = 200;
  const PULL_BAR = 40, BAR_IN = 0.35;                // (fahmi, Dec 2) the previous ring in the bar: the page's most move then; the ring is down in the bar by this much of the pull
  const offOf = (v) => PULL_TOP * (1 - (1 - v) * (1 - v)), vOf = (off) => 1 - Math.sqrt(Math.max(0, 1 - off / PULL_TOP));
  const UNWIND_TAU = 0.06;                           // (s: an unwind's wheel steps followed smoothly, not stepped)
  const mkPull = (dir) => ({ dir, v: 0, ring: null, armed: false, last: 0, prev: 0, edgeAt: 0, input: 0, hold: HOLD_MS, settle: null, goal: null, t: 0, raf: 0 });
  const pulls = { next: mkPull(1), prev: mkPull(-1) };
  const pull = { going: false, touch: false, ty: 0, lock: 0 };
  const atEnd = () => el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
  const atTop = () => el.scrollTop <= 0;
  function pullSet(q, v) {
    const was = q.v; q.v = Math.max(0, Math.min(1, v));
    // (fahmi, Dec 8: no sound on project pages: the pull is silent)
    const px = (o) => (reducedMotion ? 0 : (o.inBar ? PULL_BAR : PULL_TOP) * (1 - (1 - o.v) * (1 - o.v)));
    el.style.setProperty('--pull', (px(pulls.prev) - px(pulls.next)).toFixed(1) + 'px');   // (the page with the pull: down at the top, up at the end)
    if (q.peek && q.v === 0 && was > 0 && tip.q !== q) { peek(q, false); return; }   // (a pull that began under a tip, back at rest: its ring eases away)
    if (q.v > 0 && tip.el) tipOff(tip.q === q);         // (a pull starts: its tip goes, done for good when it is that way)
    if (!q.ring) return;
    const h = q.inBar ? 56 : q.ring.offsetHeight || 90, p = px(q);
    // (in the bar: down from the window's top edge by BAR_IN of the pull, easing out, then the ring fills where it is)
    const y = q.peek ? 0 : reducedMotion ? (q.v > 0 ? 0 : h) : q.inBar ? h * Math.pow(1 - Math.min(1, q.v / BAR_IN), 3) : Math.max(0, h - p);
    q.ring.style.setProperty('--ring-y', (q.dir < 0 ? -y : y).toFixed(1) + 'px');
    q.ring.style.setProperty('--ring-o', q.peek ? '1' : Math.min(1, q.v * 2.5).toFixed(3));
    q.ring.querySelector('.ps-pull-f').style.strokeDashoffset = (RING * (1 - q.v)).toFixed(2);
    q.ring.classList.toggle('full', q.v >= 1);   // (full: the button pressed, as that project opens)
  }
  function pullTick(q, now) {
    q.raf = 0;
    if (pull.going || !q.ring) return;
    const dt = q.t ? Math.min(1 / 20, (now - q.t) / 1000) : 1 / 60; q.t = now;
    if (q.goal !== null) {                           // (unwinding: the page follows the wheel's goal, eased)
      const off = offOf(q.v), to = offOf(q.goal), nx = off + (to - off) * (1 - Math.exp(-dt / UNWIND_TAU));
      if (Math.abs(to - nx) < 0.3) { pullSet(q, q.goal); q.goal = null; } else pullSet(q, vOf(nx));
    } else if (!pull.touch && now - q.input > q.hold) {   // (let go: held a moment, to be dragged on; then the page eases back from where it is)
      if (!q.settle) { const off = offOf(q.v); q.settle = { off, t0: now, dur: SETTLE_MS + SETTLE_PER_MS * off / PULL_TOP }; }
      const k = Math.min(1, (now - q.settle.t0) / q.settle.dur), e = 1 - Math.pow(1 - k, 3);
      pullSet(q, k >= 1 ? 0 : vOf(q.settle.off * (1 - e)));
    }
    if (q.v > 0) q.raf = requestAnimationFrame((t) => pullTick(q, t)); else { q.t = 0; q.armed = false; q.settle = null; q.goal = null; }   // (back at rest: a new pull arms afresh)
  }
  function pullUnwind(q, dv) {                        // a wheel step the other way: the goal goes back, the page follows it
    if (pull.going || !q.ring) return;
    q.input = performance.now(); q.hold = REV_HOLD_MS; q.settle = null;
    q.goal = Math.max(0, (q.goal === null ? q.v : q.goal) + dv);
    if (!q.raf) { q.t = 0; q.raf = requestAnimationFrame((t) => pullTick(q, t)); }
  }
  function pullAdd(q, dv, hold = HOLD_MS) {           // (any input stops a settle; the pull goes on from where it is)
    if (pull.going || !q.ring) return;
    q.input = performance.now(); q.hold = hold; q.settle = null; q.goal = null;
    pullSet(q, q.v + dv);
    if (q.v <= 0) { q.armed = false; return; }        // (unwound to rest: as a reset did)
    if (q.v >= 1) { pull.going = true; setTimeout(() => goTo(q.dir), 180); return; }   // (a beat on the full ring)
    if (q.v > 0 && !q.raf) { q.t = 0; q.raf = requestAnimationFrame((t) => pullTick(q, t)); }
  }
  // (fahmi, Nov 25) the next project slides in from below as this one goes up and out the top, one strip, both moving
  // together from where the pull left this one (the previous: the mirror, down). This page's own nodes (its live tiles
  // still running in them) move into a fixed layer for the slide; the next page is rendered at once in the page itself,
  // at its top, a window below; both ride one offset over SWAP_MS, then the old layer and its tiles go.
  const SWAP_MS = 800;
  function goTo(dir) {                                 // the next (1) or previous (-1) project, in this page's place (and its history entry's)
    const next = cur && neighbour(cur, dir);
    if (!next || el.hidden) { pull.going = false; pullSet(pulls.next, 0); pullSet(pulls.prev, 0); return; }
    const was = pushed, vh = el.clientHeight || window.innerHeight;   // (the page's own height: it starts under the bar)
    let ghost = null, oldLive = null, y0 = 0;
    if (!reducedMotion) {
      y0 = parseFloat(el.style.getPropertyValue('--pull')) || 0;
      // the page sliding out: this page's own nodes in a copy of the page's box (its classes and sizes, .pd-ghost: the
      // page's rules hold for it), scrolled where this one is, so it looks the same as it leaves
      document.documentElement.classList.add('project-vt-close');   // (its tiles hold as they are while it slides: useNearView)
      ghost = document.createElement('div');
      ghost.className = el.className.replace('pd-closing', '') + ' pd-ghost';
      ghost.style.cssText = el.style.cssText; ghost.style.setProperty('--pull', '0px');
      ghost.style.overflow = 'hidden'; ghost.style.pointerEvents = 'none'; ghost.setAttribute('aria-hidden', 'true');
      const st = el.scrollTop;
      for (const n of [...el.childNodes]) if (!(n.classList && n.classList.contains('ps-pull'))) ghost.appendChild(n);
      document.body.appendChild(ghost); ghost.scrollTop = st;
      ghost.style.transform = `translate3d(0, ${Math.round(y0)}px, 0)`;
      oldLive = live; live = null;                    // (kept running through the slide: taken down after it)
    }
    close({ fromHistory: true, animate: false });
    history.replaceState(was ? { pd: next.slug } : null, '', urlOf(next));
    show(next, { push: false }); pushed = was; tip.back = dir > 0;
    el.style.overflowY = 'hidden'; clearTimeout(goTo.hold);
    const done = () => {
      document.documentElement.classList.remove('project-vt-close');
      if (ghost) ghost.remove();
      if (oldLive && oldLive.ctl) oldLive.ctl.destroy();
      el.style.transform = '';
      pull.lock = performance.now() + LOCK_MS; pull.rested = false;
      // (the push's own momentum would scroll the new page on: it starts at its top, held there a moment)
      goTo.hold = setTimeout(() => { el.style.overflowY = ''; }, 300);
      setTimeout(() => { if (cur === next) tipCheck(); }, 350);   // (fahmi, Dec 2: arrived by a pull, at the top: the way back)
    };
    if (!ghost) { done(); return; }
    pull.going = true; goTo.busy = true;               // (no input, no close, while it slides)
    let t0 = 0; const end = -dir * vh;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const frame = (now) => {
      if (!t0) t0 = now;
      const t = Math.min(1, (now - t0) / SWAP_MS), y = Math.round(y0 + (end - y0) * ease(t));
      // (whole pixels, the two overlapping by one: no hairline of the room between them)
      ghost.style.transform = `translate3d(0, ${y}px, 0)`;
      el.style.transform = t < 1 ? `translate3d(0, ${y + dir * (vh - 1)}px, 0)` : '';
      if (t < 1) requestAnimationFrame(frame); else { pull.going = false; goTo.busy = false; done(); }
    };
    el.style.transform = `translate3d(0, ${Math.round(y0) + dir * (vh - 1)}px, 0)`;
    requestAnimationFrame(() => requestAnimationFrame(frame));   // (the new page's first paint before the move starts: no stutter in it)
  }
  // a wheel step at an edge: armed by a fresh push (a pause before it), or a growing one, or a mouse wheel's even steps
  function edgeStep(q, d, now, gap, prev, at) {
    if (!at) { if (q.v === 0) q.armed = false; q.edgeAt = 0; return; }   // (a pull still out, the page scrolled off the edge by an unwind: stays armed, to go on from there)
    if (!q.edgeAt) q.edgeAt = now;
    if (q.v > 0 && q.armed) { pullAdd(q, d / PULL_PX); return; }   // (a pull still held: the drag carries it on)
    if (now < pull.lock || !pull.rested) { q.armed = false; return; }   // (only once the hand has rested since the page opened)
    // (the top: only a fresh or growing push, not a wheel still spinning up into it: a fast scroll to the top stops there)
    if (!q.armed) q.armed = (gap > 140 && now - q.edgeAt > 40) || (now - q.edgeAt > 300 && d > prev + 0.5);   // (a fast scroll into either end stops there)
    if (q.armed) pullAdd(q, d / PULL_PX);
  }
  el.addEventListener('wheel', (e) => {
    if (!cur || pull.going) return;
    const now = performance.now(), d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
    const gap = now - (pulls.next.last || 0), prevD = pulls.next.prev;
    pulls.next.last = pulls.prev.last = now; pulls.next.prev = d; pulls.prev.prev = -d;
    if (gap > 350 && now > pull.lock) pull.rested = true;
    const N = pulls.next, P = pulls.prev;
    if (d > 0) {
      // (scrolling the other way unwinds a pull with the wheel, no jump; the page scrolls as ever meanwhile)
      if (P.v > 0) pullUnwind(P, -d / UNWIND_PX); else P.armed = false;
      edgeStep(N, d, now, gap, prevD, atEnd());
    } else if (d < 0) {
      if (N.v > 0) pullUnwind(N, d / UNWIND_PX); else N.armed = false;
      edgeStep(P, -d, now, gap, -prevD, atTop());
    }
  }, { passive: true });
  el.addEventListener('touchstart', (e) => { pull.touch = true; pull.ty = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchmove', (e) => {
    if (!cur || pull.going || performance.now() < pull.lock) return;
    const y = e.touches[0].clientY, dy = pull.ty - y; pull.ty = y;
    const N = pulls.next, P = pulls.prev;
    if (atEnd() && (dy > 0 || N.v > 0)) pullAdd(N, dy / PULL_TOUCH);
    if (atTop() && (dy < 0 || P.v > 0)) pullAdd(P, -dy / PULL_TOUCH);
  }, { passive: true });
  const touchUp = () => {
    pull.touch = false;
    for (const q of [pulls.next, pulls.prev]) { q.input = performance.now(); q.hold = HOLD_MS; q.settle = null; if (q.v > 0 && !q.raf && !pull.going) { q.t = 0; q.raf = requestAnimationFrame((t) => pullTick(q, t)); } }
  };
  el.addEventListener('touchend', touchUp, { passive: true });
  el.addEventListener('touchcancel', touchUp, { passive: true });
  // the showcase's cursor water on the page's cover (fahmi, Nov 25; core/water-tile.js), on a story page only while its
  // intro is not over it. The cover alone (fahmi, Dec 2: on the visuals "I feel that effect annoy when see the project
  // details, leave for the cover"; public/projects/story-tiles.json and its stills are unused since). Only while the page
  // is open and still (not while it scrolls, opens or closes).
  let scrolledAt = 0;
  const water = createWaterTiles({
    targets: () => {
      if (!cur || el.hidden || storyOf(cur)) return [];   // (none on the story pages, whose covers crumble: fahmi, Dec 3)
      const pi = el.querySelector('.pd-img'), big = pi && pi.querySelector('canvas.pd-big');
      return big && (!reveal || reveal.p === 0) ? [{ el: pi, src: () => big }] : [];
    },
    allowed: () => !!cur && !el.hidden && !el.classList.contains('pd-closing') && performance.now() - scrolledAt > 150
      && (!reveal || reveal.p === 0),                     // (never under the intro: stirred, then scrolled away, it would bring the cover back behind the text)
    zIndex: 40,                                          // (over the page, under its bar: a picture scrolled under it stays under it)
  });
  el.addEventListener('scroll', () => {
    scrolledAt = performance.now(); water.hide();
    if (!cur) return;
    revealAt();
    secsAt();
    barVisit();
    tipScroll();
  }, { passive: true });

  // the bar's Visit site: only once the intro's own pill (.ps-visit) has gone up under the bar; back up, gone again
  function barVisit() {
    const v = bar.querySelector('.pd-bar-visit'); if (!v) return;
    const iv = el.querySelector('.ps-visit');
    const on = !iv || iv.getBoundingClientRect().bottom < barH();
    v.classList.toggle('on', on); v.parentElement.parentElement.classList.toggle('on', on);   // (the panel widens with it: .pd-bar-vw)
  }
  // (fahmi, Dec 2) the previous ring's place: in the bar's empty middle when it fits there, 16 px clear of the name and
  // of the right panel at its widest (Visit site on); else under the bar in the page, as before
  function fitsBar(w) {
    const name = bar.querySelector('.pd-bar-name'), r = bar.querySelector('.pd-bar-r');
    if (!name || !r || !bar.classList.contains('pd-story')) return false;
    const vw = bar.querySelector('.pd-bar-vw'), visit = bar.querySelector('.pd-bar-visit'), b = bar.getBoundingClientRect(), mid = b.left + b.width / 2;
    const right = r.getBoundingClientRect().left - (vw && visit && !vw.classList.contains('on') ? visit.offsetWidth + 12 : 0);
    return mid - w / 2 >= name.getBoundingClientRect().right + 16 && mid + w / 2 <= right - 16;
  }
  function placePrev() {
    const q = pulls.prev, ring = q.ring;
    for (const r of bar.querySelectorAll('.ps-prev')) if (r !== ring) r.remove();
    if (!ring) { q.inBar = false; return; }
    const inBar = fitsBar(ring.offsetWidth);
    if (inBar !== (ring.parentNode === bar)) { ring.style.removeProperty('--ring-y'); (inBar ? bar : el).appendChild(ring); }
    q.inBar = inBar; pullSet(q, q.v);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (cur) placePrev(); });
  // (fahmi, Dec 2: Figma 813:815, his pick A "Stele") how to reach the other projects, pointing at the place, once per
  // visitor each (the browser remembers): the next tip when a page's end is reached and the page rests there (beside the
  // ring, or above it where there is no room: phones), the back tip after a next pull lands (under the previous ring).
  // Its ring rests in its place while it shows (q.peek). Done for good once the visitor pulls that way or taps Okay;
  // scrolled away from that edge instead, it goes, and comes back the next time
  const TIP = { next: 'pd-tip-next', prev: 'pd-tip-prev' }, TIP_REST_MS = 350, TIP_IN = 0.7, TIP_OUT = 0.45, TIP_PAD = 36;
  const tip = { el: null, q: null, key: '', t: 0, done: {}, back: false };   // (back: this page was reached by the next pull)
  const tipSeen = (key) => { if (tip.done[key]) return true; try { return localStorage.getItem(key) === '1'; } catch (e) { return false; } };
  const tipMark = (key) => { tip.done[key] = true; try { localStorage.setItem(key, '1'); } catch (e) { /* (private window: this visit only) */ } };
  function peek(q, on) {                              // the ring up in its place (or away again), eased; then it follows the pull as ever
    if (!q.ring || !!q.peek === on) return;
    q.peek = on; const r = q.ring;
    r.classList.add('pd-ease'); clearTimeout(r.__ease); r.__ease = setTimeout(() => r.classList.remove('pd-ease'), 520);
    pullSet(q, q.v);
  }
  // the stele (Figma 813:758 / :777 / :796): cut corners (5), a pediment on the pointing side (P high, hw half wide, at a
  // along that side), its tympanum and the inner line incised (a groove, its light edge under it); u along the pointing
  // side, v across it
  function stele(W, H, mode, a) {
    const left = mode === 'left', L = left ? H : W, D = left ? W : H, P = left ? 7 : 9, hw = left ? 18 : 26, c = 5, i = 4, ci = 3;
    a = Math.max(c + hw, Math.min(L - c - hw, a));
    const map = (pts) => pts.map(([u, v]) => (mode === 'up' ? [u, v] : mode === 'down' ? [u, D - v] : [v, u]));
    const r2 = (n) => Math.round(n * 100) / 100;
    const edge = (e) => map([[c, P + e], [a - hw, P + e], [a, e], [a + hw, P + e], [L - c, P + e], [L - e, P + c], [L - e, D - c], [L - c, D - e], [c, D - e], [e, D - c], [e, P + c]]);
    const ta = 4.8, tw = (P + i - ta) * hw / P;
    const rect = map([[i + ci, P + i], [L - i - ci, P + i], [L - i, P + i + ci], [L - i, D - i - ci], [L - i - ci, D - i], [i + ci, D - i], [i, D - i - ci], [i, P + i + ci]]);
    const tym = map([[a - tw, P + i], [a, ta], [a + tw, P + i]]);
    const d = (pts, close, dx = 0, dy = 0) => 'M' + pts.map(([x, y]) => r2(x + dx) + ' ' + r2(y + dy)).join('L') + (close ? 'Z' : '');
    return {
      clip: 'polygon(' + edge(0).map(([x, y]) => r2(x) + 'px ' + r2(y) + 'px').join(', ') + ')',
      svg: `<svg class="pd-tip-l" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" aria-hidden="true">`
        + `<path d="${d(rect, true, 0.5, 1)}${d(tym, false, 0.5, 1)}" stroke="#fff" stroke-opacity=".85"/>`
        + `<path d="${d(rect, true)}${d(tym, false)}" stroke="#1d1b18" stroke-opacity=".15"/>`
        + `<path d="${d(edge(0.5), true)}" stroke="#1d1b18" stroke-opacity=".18"/></svg>`,
    };
  }
  function tipOn(q) {
    const key = q === pulls.next ? TIP.next : TIP.prev;
    if (!cur || !q.ring || tip.el || tipSeen(key) || q.v > 0 || pull.going || el.hidden) return;
    const next = q === pulls.next;
    const t = document.createElement('div'); t.className = 'pd-tip'; t.setAttribute('role', 'note');
    t.innerHTML = `<div class="pd-tip-s"><div class="pd-tip-bg"></div><div class="pd-tip-c">${RING_SVG(next ? ARROW_DOWN : ARROW_UP)}`
      + `<span class="pd-tip-t"><b>${next ? 'Next project' : 'Previous project'}</b><span>${next ? 'Keep scrolling past the end' : 'Pull down at the top to go back'}</span></span>`
      + '<i class="pd-tip-d"></i><button type="button" class="stone stone-talk pd-tip-ok"><span>Okay</span></button></div></div>';
    t.querySelector('.ps-pull-f').style.strokeDashoffset = (RING / 2).toFixed(2);   // (half full, as in the card: what a pull does)
    t.querySelector('.pd-tip-ok').addEventListener('click', () => tipOff(true));
    hideText(t); el.appendChild(t);
    tip.el = t; tip.q = q; tip.key = key;
    tipPlace();                                       // (measured before the ring eases up: its rect less its slide is its rest)
    peek(q, true);
    if (reducedMotion) showText(t); else revealText(t, 1, () => {}, TIP_IN);
  }
  function tipPlace() {                               // where its ring rests (its rect less the slide it is in now)
    const t = tip.el, q = tip.q; if (!t || !q || !q.ring) return;
    const s = t.querySelector('.pd-tip-s'), vw = window.innerWidth;
    const ry = parseFloat(q.ring.style.getPropertyValue('--ring-y')) || 0;
    const rest = (n) => { const r = n.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top - ry, b: r.bottom - ry }; };
    const btn = rest(q.ring.querySelector('.ps-pull-b')), lab = rest(q.ring.querySelector('.ps-pull-l'));
    const cx = (btn.l + lab.r) / 2;
    // (fahmi, Dec 2 18:27: "not at the left or right side, make it top or bottom") over the next ring, under the previous
    const mode = q === pulls.next ? 'down' : 'up';
    t.className = 'pd-tip ' + mode;
    const W = s.offsetWidth, H = s.offsetHeight;
    const x = Math.max(16, Math.min(vw - 16 - W, cx - W / 2)), a = cx - x;
    const y = mode === 'down' ? btn.t - 8 - H : q.inBar ? bar.getBoundingClientRect().bottom + 2 : btn.b + 8;
    const sh = stele(W, H, mode, a);
    t.querySelector('.pd-tip-bg').style.clipPath = sh.clip;
    const old = s.querySelector('.pd-tip-l'); if (old) old.remove();
    s.querySelector('.pd-tip-c').insertAdjacentHTML('beforebegin', sh.svg);
    t.style.transform = `translate(${Math.round(x - TIP_PAD)}px, ${Math.round(y - TIP_PAD)}px)`;
  }
  function tipOff(mark = false, now = false) {
    clearTimeout(tip.t); tip.t = 0;
    const t = tip.el, q = tip.q; if (!t) return;
    if (mark) tipMark(tip.key);
    tip.el = null; tip.q = null;
    if (q && q.v === 0) peek(q, false);              // (pulling: its ring stays up through that pull, away once it rests: pullSet)
    if (now || reducedMotion) { t.remove(); return; }
    t.classList.add('out');
    revealText(t, -1, () => t.remove(), TIP_OUT);
  }
  // (fahmi, Dec 2 18:15 + 18:25) the page resting at either end: the next tip at the end; the back tip at the top, but
  // only on a page reached by the next pull ("after go to the next page the previous info appear, not at the first time")
  function tipCheck() {
    tip.t = 0;
    if (!cur || pull.going || tip.el || el.hidden) return;
    if (atEnd() && el.scrollTop > 0) tipOn(pulls.next); else if (atTop() && tip.back) tipOn(pulls.prev);
  }
  function tipScroll() {                             // scrolled away from its edge: it goes (to come back there); at an edge: a moment's rest, then its tip
    clearTimeout(tip.t); tip.t = 0;
    if (tip.el) { if (tip.q === pulls.next ? !atEnd() : el.scrollTop > 40) tipOff(); else return; }
    if (atEnd() || atTop()) tip.t = setTimeout(tipCheck, TIP_REST_MS);
  }
  function storyOff() {
    tipOff(false, true);
    secsOff();
    if (beatIo) { beatIo.disconnect(); beatIo = null; }
    if (reveal) { reveal.destroy(); reveal = null; }
    for (const q of [pulls.next, pulls.prev]) { if (q.raf) cancelAnimationFrame(q.raf); Object.assign(q, mkPull(q.dir)); }
    Object.assign(pull, { touch: false, going: false });
  }
  function storyOn(p) {
    storyOff();
    // every page: the rings, the name, the sections and their marks
    pulls.next.ring = el.querySelector('.ps-next'); pulls.prev.ring = el.querySelector('.ps-prev'); pullSet(pulls.next, 0); pullSet(pulls.prev, 0);
    placePrev();
    pull.lock = performance.now() + LOCK_MS; pull.rested = false;
    secsOn();
    const info = storyOf(p); bar.classList.toggle('ps-on', !!info);
    if (!info) return;
    const box = el.querySelector('.ps-cover');
    if (box) reveal = createStoryReveal({ box, cover: box.querySelector('.pd-img'), paras: info.description || [], visit: box.querySelector('.ps-visit'), reducedMotion, page: el, burn: p.slug, dark: p.key === 'recent' });   // (the covers story-reveal.js has holes for)
    revealAt();
    barVisit();
    const beats = el.querySelectorAll('.ps-beat'); if (!beats.length) return;
    if (reducedMotion || !('IntersectionObserver' in window)) { for (const b of beats) b.classList.add('in'); return; }
    beatIo = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); beatIo.unobserve(e.target); } }, { root: el, threshold: 0.4 });
    for (const b of beats) beatIo.observe(b);
  }
  window.addEventListener('resize', () => { if (cur) { setStoryBox(cur); if (reveal) { reveal.resize(); revealAt(); } secsMeasure(); secsAt(); placePrev(); tipPlace(); } }, { passive: true });

  // ---------------------------------------------------------------- the story's sections (fahmi, Nov 25)
  // Every beat and every row is a screen of its own. As one leaves the middle of the window it slides up (SEC_Y px) and
  // fades out, and the next rises from SEC_Y px below as it comes in: set from the scroll position itself, each frame it
  // moves (no clock, no snap: still when the scroll is still; back up, it plays back). The two overlap, so there is no
  // empty screen between them. With reduced motion they simply scroll. And the navigator at the left (#ps-nav): one
  // mark a section, the one nearest the middle current, a click scrolls it to the middle.
  // (fahmi, Nov 25: pictures share the screen now) by their edges: one arriving rises from SEC_Y px below and comes in
  // as its top edge goes from the window's bottom to EDGE of a window above it; one leaving goes up and out as its
  // bottom edge goes from EDGE of a window down to the top. Whatever is in the middle is always clear. Not the first
  // section (the cover and its intro: their own motion) nor the last (the page's end stays still).
  const SEC_Y = 100, EDGE = 0.3;
  // (fahmi, Dec 2 22:40 "some content look running in the place") on a phone 100 px is an eighth of the screen: the
  // sections moved against the finger. Phones scroll them as they are (the texts still carve in)
  const SEC_PHONE = matchMedia('(max-width: 759px)');
  let secs = [], secTop = [], secH = [], secNav = null, secRaf = 0, secCur = -1;
  function secsMeasure() {
    if (!secs.length) return;
    for (const s of secs) { s.style.transform = ''; s.style.opacity = ''; }
    const top0 = el.getBoundingClientRect().top - el.scrollTop;
    secTop = secs.map((s) => s.getBoundingClientRect().top - top0); secH = secs.map((s) => s.offsetHeight);
  }
  function secsApply() {
    secRaf = 0; if (!secs.length) return;
    const vh = el.clientHeight || window.innerHeight, mid = el.scrollTop + vh / 2;   // (the page under the bar)
    let best = 0, bd = Infinity;
    const st = el.scrollTop, last = secs.length - 1;
    secs.forEach((s, i) => {
      const dist = secTop[i] + secH[i] / 2 - mid;
      if (Math.abs(dist) < bd) { bd = Math.abs(dist); best = i; }
      if (reducedMotion || SEC_PHONE.matches || i === 0 || i === last || s.classList.contains('pd-hero')) return;
      const top = secTop[i] - st, bottom = top + secH[i];
      const kin = Math.min(1, Math.max(0, (vh - top) / (EDGE * vh))), kout = Math.min(1, Math.max(0, bottom / (EDGE * vh)));
      const ease = (k) => k * k * (3 - 2 * k), k = ease(Math.min(kin, kout));
      const y = kin < kout ? SEC_Y * (1 - ease(kin)) : -SEC_Y * (1 - ease(kout));
      s.style.transform = k < 1 ? `translate3d(0, ${y.toFixed(1)}px, 0)` : '';
      s.style.opacity = k < 1 ? k.toFixed(3) : '';
    });
    if (secNav) {
      secNav.classList.toggle('on', secs.length > 1 && !el.classList.contains('pd-closing'));
      if (best !== secCur) {
        // (fahmi, Dec 8: the line steps silently; the paper crinkle is gone)
        secCur = best;
        secNav.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('cur', i === best); if (i === best) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      }
    }
  }
  const secsAt = () => { if (secs.length && !secRaf) secRaf = requestAnimationFrame(secsApply); };
  function secsOn() {
    secsOff();
    secs = [...el.querySelectorAll('.pd-hero, .ps-beat, .ps-row, .pd-gal > .pd-row')]; if (!secs.length) return;
    secNav = document.createElement('nav'); secNav.id = 'ps-nav'; secNav.setAttribute('aria-label', 'Sections');
    secNav.innerHTML = secs.map((_, i) => `<button type="button" aria-label="Section ${i + 1} of ${secs.length}"><i></i></button>`).join('');
    secNav.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => {   // (its middle to the window's; a tall one: its top)
      const vh = el.clientHeight || window.innerHeight, top = secH[i] > vh ? secTop[i] : secTop[i] + secH[i] / 2 - vh / 2;
      el.scrollTo({ top: Math.max(0, top), behavior: reducedMotion ? 'auto' : 'smooth' });
    }));
    document.body.appendChild(secNav);
    secsMeasure(); secCur = -1; secsApply();
  }
  function secsOff() {
    if (secRaf) cancelAnimationFrame(secRaf); secRaf = 0;
    for (const s of secs) { s.style.transform = ''; s.style.opacity = ''; }
    secs = []; secTop = []; secH = []; secCur = -1;
    if (secNav) { secNav.remove(); secNav = null; }
  }

  let cur = null, pushed = false, began = null, handOff = null;
  const CLOSE_MS = 1350;                             // the close's reveal (project-list.js CLOSE_S, 1.2 s) and a little
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  function begin(p, { push = true } = {}) {          // the move starts: the plaque takes the tabs' place, the link updates
    // (the band fades in with the open; kept as it is when another page takes this one's place: goTo, Back)
    const fresh = bar.hidden && performance.now() - (barOn.offAt || 0) > 100;
    began = p; renderBar(p); navOff(true); warmUp(p);
    // (fahmi, Nov 29) a fresh open: nothing at the click but the tab going; the bar waits above the window (opaque,
    // off-screen) and slides down after the cover has grown, its label and x on it the whole way. Replacing
    // another page (next / previous, Back): it stays as it is
    if (fresh && !reducedMotion) {
      bar.classList.add('pd-now'); bar.classList.remove('pd-in', 'pd-out'); barOn(true); void bar.offsetWidth; bar.classList.remove('pd-now');
      barClear(); barT.t0 = performance.now(); barT.enter = setTimeout(() => { barT.enter = 0; barIn(true); }, BAR.at * 1000);
      const xb = bar.querySelector('.pd-x'); xRest(xb, false); clearTimeout(barT.x); barT.x = setTimeout(() => { barT.x = 0; xPlay(xb, 'in'); }, X_IN.at * 1000);
    } else { barOn(true); barIn(false); }
    if (onOpen) onOpen(p);
    if (push) { history.pushState({ pd: p.slug }, '', urlOf(p)); pushed = true; }
    document.addEventListener('keydown', onKey);
  }
  function show(p, { push = true } = {}) {           // the page itself, at once (where the stretch lands)
    if (!began || began.slug !== p.slug) begin(p, { push });
    // (no move came before: a direct link, reduced motion, a card off screen) the bar there at once; after a move it is
    // already in (or on its way): left as it is
    if (barT.enter && performance.now() - (barT.t0 || 0) < BAR.at * 1000 - 50 && !bar.classList.contains('pd-in')) {
      barIn(false); clearTimeout(barT.x); barT.x = 0; xPlay(bar.querySelector('.pd-x'), 'in');   // (its x turns in once, as the page shows)
    }
    cur = p; began = null; tip.back = false;
    renderPage(p);
    el.hidden = false; el.scrollTop = 0;
    document.documentElement.classList.add('pd-open');
    bar.querySelector('.pd-x').focus({ preventScroll: true, focusVisible: false });   // (no focus ring unless the keyboard moves it)
    storyOn(p);
    { const land = (barT.t0 || 0) + (BAR.at + BAR.slide) * 1000 - performance.now(); tip.t = setTimeout(tipCheck, Math.max(600, land + 300)); }   // (opened: at the top once the bar has landed)
    if (storyOf(p) && p.key !== 'recent') stoneOn(el, { now: !!document.querySelector('.pd-ghost') }); else stoneOff(el);
    mountLive(p);
    // (fahmi, Nov 24: the hero text's appear on every text) the page's text blocks come in in blotches as they scroll
    // into view and go out again when scrolled back up past (the bar's label comes in with the bar, begin)
    if (texts) texts.stop();
    texts = watchText(el.querySelectorAll('.pd-name, .pd-tags, .ps-line, .ps-cap, .pd-talk > span, .pd-links'));
  }
  let texts = null;
  function close({ fromHistory = false, animate = !reducedMotion } = {}) {
    if (el.hidden || !cur || el.classList.contains('pd-closing') || goTo.busy) return;
    const p = cur; cur = null;
    if (live && live.ctl) live.ctl.stop();                            // nothing mounts or unmounts from here
    if (animate) stoneOff(el);                                        // (the stone fades to the flat wall as the bar lifts)
    if (reveal) reveal.to(0, 0.45);                                   // (a story page: the cover back while it scrolls to its top)
    pull.going = true;
    document.removeEventListener('keydown', onKey);
    // (its buttons go out the same way, then the bar; at once when another page takes its place)
    const gen = (close.gen = (close.gen || 0) + 1), btns = [...bar.querySelectorAll('.pd-bar-visit, .pd-x, .pd-bar-l > span')];
    // (fahmi, Nov 29) animated: the bar slides up first (its text with it), the cover's close starts once it is up;
    // the room's tab comes back 0.47 s into that close (as before). At once otherwise
    barClear(); clearTimeout(barT.x); barT.x = 0;
    tipOff(false, true);                                              // (a tip: wiped with the page)
    if (animate && btns.length) {
      xPlay(bar.querySelector('.pd-x'), 'out');                         // (its x turns out as the bar lifts)
      bar.classList.remove('pd-in'); bar.classList.add('pd-out');
      setTimeout(() => { if (close.gen === gen && !cur && !began) { barOn(false); bar.innerHTML = ''; } }, BAR.up * 1000 + 20);
      setTimeout(() => { if (close.gen === gen && !cur && !began) navOff(false); }, (BAR.up + 0.47) * 1000);
    } else { barOn(false); bar.innerHTML = ''; navOff(false); }
    if (texts) { texts.stop(); texts = null; }
    if (secNav) { secNav.remove(); secNav = null; }                  // (the section marks go with the bar)
    if (!fromHistory) {
      if (pushed) history.back();                                     // the entry the open added
      else history.replaceState(null, '', '/' + location.search + '#' + p.tab);   // opened from the link: back to the room's tab (the home page's address)
    }
    pushed = false;
    const hide = () => {
      const t = live;
      if (t && t.ctl) {                                               // hidden now, taken down after the close's reveal
        el.classList.add('pd-closing');
        setTimeout(() => t.ctl.teardown(() => { if (live !== t) return; live = null; el.classList.remove('pd-closing'); el.hidden = true; el.innerHTML = ''; }), CLOSE_MS);
      } else { unmountLive(); el.hidden = true; el.innerHTML = ''; }
      document.documentElement.classList.remove('pd-open');
      storyOff();
      if (onClose) onClose(p);
    };
    if (animate && handOff && btns.length && !reducedMotion) setTimeout(() => { if (close.gen === gen) handOff(p, hide); }, BAR.up * 1000);
    else if (animate && handOff) handOff(p, hide); else hide();
  }

  window.addEventListener('popstate', () => {
    const p = here();
    if (p) tidyProjectPath();                         // (an old #project/ link followed on this page: its new address)
    if (p && (!cur || cur.slug !== p.slug)) { if (cur) close({ fromHistory: true, animate: false }); show(p, { push: false }); pushed = true; }
    else if (!p && cur) close({ fromHistory: true });
  });

  // opened from its link: straight into the page
  const first = here();
  if (first) {
    tidyProjectPath();                              // (/Beam/ or #project/selected-01 -> /beam)
    show(first, { push: false });
    coversReady.then(() => {                        // its real cover (if it has one) arrives after this first show
      const img = cur && cur.slug === first.slug && realImgs.has(first.slug) && el.querySelector('.pd-img');
      if (!img) return;
      for (const c of img.querySelectorAll(':scope > canvas')) c.remove();
      img.insertBefore(coverEl(first), img.firstChild);
    });
  }

  const project = (key, n) => { const set = sets.find(([k]) => k === key); return { key, label: set[1], tab: set[2], n, slug: `${key}-${nn(n)}` }; };
  return { project, begin, coverBox, isStory: (p) => !!storyOf(p), warm: warmUp, isReal: (p) => !!projectInfo(p.slug), firstStills: (p) => preloadStills(p.slug, { first: true }), show, close, paint, parse, coverLight, wallTile, realCanvas, cardCover, get el() { return el; }, get wallReady() { return firstReady; }, setHandOff(fn) { handOff = fn; }, get current() { return cur; } };
}

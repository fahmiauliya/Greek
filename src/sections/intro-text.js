// Section: the intro text on the Greek hero's wall (Figma Portfolio v1.0, frame 86:5, Content 86:7).
// Two paragraphs, a Let's Talk tablet (a link to Telegram) and four icon links, in GFS Neohellenic capitals, centred on
// the window's centre (the point the burn hole and the wall's zoom are centred on).
//
// It is drawn twice, in the same place:
//   - into a canvas (`canvas`, device pixels), which the hero's composite pass lays on the stone before the
//     burn, so the text zooms and burns with the wall exactly;
//   - as real HTML above the canvas: invisible ("ghost") but selectable, clickable and read by screen readers,
//     scaled with the wall (setScale) and made inert piece by piece as the hole reaches it (burn).
// Without WebGL (the still image) the HTML is shown instead (setMode('visible')).
// The canvas is drawn from the HTML's own layout (line breaks, the pill's contents), so the two always agree.
//
// Greek blend: Figma's effects are kept but lit from the top left like the wall's baked key light (Figma
// lights from the top right, so every x offset is mirrored), the #1b1b1b ink is the wall's darkest crevice
// tone brought to the same darkness, Copy Email is a raised plaster tablet and the icons are pressed in.

import { viewH, heroScreens } from '../core/hero-core.js';   // (Dec 4: phones' steady height, as greek-hero.js's burn)

// ---------------------------------------------------------------- contact: fill these in
// An empty value does nothing (no link, nothing copied, no placeholder text). Links open in a new tab.
export const INTRO_CONTACT = {
  email: 'fahmiauliyarohman@gmail.com',   // (fahmi, Nov 30)
  github: 'https://github.com/fahmiauliya',
  linkedin: 'https://www.linkedin.com/in/fahmiauliya/',
  threads: 'https://www.threads.com/@fahmiauliyaa',   // (fahmi, Nov 25 / 29: Threads in X's place)
  dribbble: 'https://dribbble.com/FahmiAuliya',
};

const NAME = 'Fahmi Auliya';
const ROLE = 'Product Designer / Engineer';   // (fahmi, Dec 15: "just change with Product Designer / Engineer"; hidden, for screen readers and search)
// (fahmi, Nov 29: Figma "Hero / 02 Settled") the copy, with his line breaks at desktop width (phones: natural wrap, flow())
const P1 = 'My work sits somewhere between designing products and\nbuilding them. I’m Fahmi Auliya, a product designer / engineer working across product design and front-end development';
const P2 = 'I work on interfaces, interactions, motion,\nuse code and Framer to take my designs further.';
// the word in P1 drawn underlined (paint(): a line under it, in the text canvas, so it reveals, warps and burns with
// the letters), and a link to ABOUT: a transparent <a> laid over the word's box (its Range rect, flow()), outside the
// <p> (the canvas draws each paragraph from its single text node); one of the `pieces`, so it goes inert with the burn
const UNDERLINE = 'Fahmi Auliya', ABOUT = '/about';
// (fahmi, Nov 25) the tablet says Let's Talk and opens his Telegram (it copied the email before); the name and role
// stay in the HTML for screen readers and search, off the wall
export const TALK = 'Let’s Talk', TALK_URL = 'https://t.me/fahmiauliya';
// (fahmi, Nov 29 / 30) under the tablet: "Prefer email? Copy here" and a copy icon; a click copies the address and
// only the action changes, "Copied" and a check, for MAIL.hold s, carved in and out as the hero text (mailSwap). The address: INTRO_CONTACT.email
// (fahmi's, Nov 30; project-cta.js CTA_EMAIL is the same)
const MAIL = { ask: 'PREFER EMAIL? ', act: 'COPY HERE', done: 'COPIED',   // (fahmi, Dec 8: in caps, as the rest of the hero, every state)
  hold: 1.6, ico: 10, gap: 6, sq: 5.83, stroke: 0.9, soft: '#6F6A62' };
// (fahmi, Dec 3, as the contact line Dec 2) the word sits in one fixed slot (as wide as "Copy here"), "Copied" centred in
// it, so the line and the icon never move; the swap: the old word and icon carved out from their own middles (0-0.14 s),
// then the new ones carved in the same way (0.14-0.30 s), never both at once (s)
const MSWAP = { out: 0.10, at: 0.14, in: 0.12, ramp: 0.04 };

export const INK = '#1d1b18';        // #1b1b1b in Figma; the hue of the wall's darkest crevice (167,166,164), as dark
const ROLE_INK = '#6b6862';
const FONT = '/fonts/v1/GFSNeohellenic-Regular.woff2';   // the same file and family as the scroll11 nav (game-nav.js)
const FAMILY = "'GFS Neohellenic'";
const ICONS = '/intro/icons/';

// ---------------------------------------------------------------- layout (CSS px, Figma 1440 x 900)
// Figma sets the text at 14px; fahmi asked for 12px. Only the type size changes: the gaps between the items
// (Figma's, measured between line boxes), the 440 px paragraph width, the 242 px tablet with its padding, the
// 14 px icons and the divider are Figma's. The tops follow from the gaps and the paragraphs' measured heights
// (flow() below), so the block is shorter than Figma's and stays centred on the same point.
// GFS Neohellenic's x-height is 0.387 em (Geist's 0.530): 16 px gives the x-height Geist had at 12 px (6.19 vs 6.36 px)
export const SIZE = 12;              // the text size (px): fahmi, 12 px (it was 16; 14 in Figma)
export const LINE = SIZE * 1.4;      // line height 1.4 (the line pitch; text-current.js reads it)
// all of it in capitals, tracked 0.04 em: the copy below stays in normal case (it is drawn and laid out in capitals)
const TRACK = 0.04 * SIZE;          // letter spacing (px), the HTML's and the canvas's
const W_DESK = 440;                  // the paragraph width; phones (under 700 px): the window less 24 px a side (layout())
const PHONE_SIDE = 24;
// gap above each item (Nov 29, Figma 478:98: tops 0 / 63 / 130 / 180 / 213 from the block's top; Figma's text boxes
// are whole px (51, 34), the canvas lines 16.8: 12.6 and 33.4 land the tablet and the line below on Figma's tops)
const GAP = { role: 2.4, divider: 23.4, p1: 23.4, p2: 12.6, column: 33.4, mail: 12, row: 16 };
// (fahmi, Nov 26) Let's Talk is a small stone tablet in the hero stone, its label carved in; on hover moss grows over
// it from its edges and cracks (soil, dark and light moss, ferns) and dries back when the pointer leaves. Baked (the
// hero's stone recipe + a moss growth map: project files moss-tablet/src/gen.py) into public/intro/moss/: the tablet
// at rest, young moss (a thin dark film of soil and first shoots), full moss without the ferns (bare) and with them
// (full), all 2x with the shade they cast on the wall as black + alpha, and tablet-grow.png: when each pixel's moss
// arrives (red) and when the ferns reach it (green, from each frond's base to its tip), 0..250 of the hover, 255
// never. The pictures are MOSS.m CSS px larger than the tablet on every side.
// The motion (fahmi, Nov 26 01:17): each spot comes as young moss, then thickens to full over MOSS.thick; the growth
// starts where the pointer comes in (MOSS.near of each spot's time is its distance from there, the rest the map:
// edges and cracks still first) and eases out over MOSS.grow s. Left, the moss dries (browner, thinner: MOSS.dry s)
// and dies back over MOSS.fall s.
const PILL = { w: 160, h: 38 };   // (Nov 29, Figma 478:98: the compact tablet; it was 280 x 44)
const MOSS = { dir: '/intro/moss/', m: 26, w: 212, h: 90, grow: 0.9, fall: 0.6, edge: 0.05, lag: 0.04, thick: 0.30, near: 0.30, dry: 0.25, wet: 0.2, press: 0.06 };   // press: how much darker the whole tablet gets while pressed
const MOSS_END = 1 + MOSS.lag + MOSS.thick;   // the hover's end: the last spot grown and thick
const ROW = { h: 33, cell: 29, gap: 2 };
const PAD = 16;                      // canvas margin around the block, for the shadows

// shadows: [x, y, blur, colour], x mirrored from Figma (light from the top left)
const SH = {
  name: [0.5, 0.6, 0.6, 'rgba(0,0,0,0.16)'],
  para: [0.5, 0.5, 0.3, 'rgba(255,255,255,0.95)'],
  ruleDrop: [0.9, 1.1, 1.3, 'rgba(0,0,0,0.22)'],
  ruleIn: [[-0.7, -0.7, 0.8, 'rgba(0,0,0,0.14)'], [0.7, 0.7, 0.5, '#ffffff']],
  pillDrop: [1.5, 2.5, 4, 'rgba(0,0,0,0.1)'],
  pillIn: [[-1, -1, 1.5, 'rgba(0,0,0,0.06)'], [1, 1, 1, 'rgba(255,255,255,0.95)']],
};
const RULE_FILL = 'rgba(255,255,255,0.3)';
// the tablet: raised out of the same plaster as the wall, its label carved in the text's ink (fahmi, Nov 25: back to
// this from the dark pill, "blended with the background")
const PILL_FILL = 'rgba(255,255,255,0.45)';
const DIV = { rule: [92, 1.6], x: -46 };    // one thin line, x from the centre (was two 36 px rules and a gem between)
const ULINE = { h: 0.1 * SIZE, dy: 0.19 * SIZE };   // the underline: its weight (as the letters' stems), its top this far below the baseline (CSS px)

// the icons: the Figma exports (tools/ref/intro-icons/), effects mirrored by tools/mirror_intro_icons.mjs;
// w/h are the exports' own sizes, centred in a 14 px box (the mirrored files are 1 unit wider, to the right)
const IC = 14;                       // the icon box
const ICON = {
  paperclip: { w: 11.887, h: 12.7084 },
  github: { w: 13.5052, h: 13.113, mask: { w: 13.5052, h: 13.25 } },
  linkedin: { w: 13.475, h: 11.375 },
  threads: { w: 11.9673, h: 13.5 },   // (tools/ref/intro-icons/threads.svg: the glyph 10.97 x 12.5, in x.svg's format)
  dribbble: { w: 12.25, h: 12.25 },
};
const LINKS = [['github', 'GitHub'], ['linkedin', 'LinkedIn'], ['threads', 'Threads'], ['dribbble', 'Dribbble']];

// The tablet and the four icons are carved shapes the hero's hover turns to metal (composite9.frag.glsl, the hero's
// stone.frag.glsl metal lines, with the hero's own trail and torch). metalCanvas holds their shape, on the text
// canvas's pixels: R the height (the shape's mask with a soft bevel), G the same blurred (the hero's "height minus its
// blur" leads the metal's edge), B which shape (255 the tablet, 128 an icon). The label and the paperclip on the
// tablet are cut into it (the flat ink, in the composite pass).
export const METAL = { bevel: 1.2, lead: 3, h: 2.0, depth: 0.6, pad: 2 };
// the icons out of the metal (fahmi: on silver they lost their contrast): only the tablet turns metal; the icons stay as
// drawn (B 0 in metalCanvas, no hit)
const ICON_METAL = false;   // CSS px: bevel blur, edge blur, height, cut depth, hit pad
// (fahmi, Nov 25 23:37: "the CTA button look so off") the tablet out of the metal too: no hero metal, trail or hit on
// it (B 0 in metalCanvas, hitMetal false); its hover is the drawn lift and light only (paint(), press)
const TABLET_METAL = false;
// Copy Email <-> Copied: carved in and out per pixel behind a liquid front from the tablet's centre, as the intro
// text rises (the old label sinks as the front passes, the new one rises just behind it); s
const CARVE = { span: 0.17, ramp: 0.06, lag: 0.02 };

const css = (s) => `${s[0]}px ${s[1]}px ${s[2]}px ${s[3]}`;
const inset = (list) => list.map((s) => 'inset ' + css(s)).join(', ');

function iconImg(name, file = name) {
  const i = ICON[name];
  return `<img src="${ICONS}${file}.svg" alt="" draggable="false" style="left:${(IC - i.w) / 2}px;top:${(IC - i.h) / 2}px;width:${i.w + 1}px;height:${i.h}px">`;
}

export function createIntroText() {
  const RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);   // instant label swap
  // ---------------------------------------------------------------- styles
  const style = document.createElement('style');
  style.textContent = `
  @font-face { font-family: ${FAMILY}; src: url(${FONT}) format('woff2'); font-weight: 400; font-style: normal; font-display: block; }
  #intro-layer { position: fixed; inset: 0; z-index: 3; pointer-events: none; transform-origin: 50% 50%; }
  #intro { position: absolute; width: var(--iw, ${W_DESK}px); font: 400 ${SIZE}px/1.4 ${FAMILY}, serif; color: ${INK}; text-transform: uppercase; letter-spacing: ${TRACK}px;
    -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision; }
  #intro h1, #intro p { position: absolute; left: 0; width: var(--iw, ${W_DESK}px); margin: 0; font: inherit; text-align: center; pointer-events: auto; }
  #intro .i-name { text-shadow: ${css(SH.name)}; }
  #intro .i-role { color: ${ROLE_INK}; text-shadow: ${css(SH.name)}; }
  #intro .i-name, #intro .i-role { width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; pointer-events: none; }   /* (off the wall: screen readers and search) */
  #intro .i-p { white-space: pre-line; }
  #intro .i-p1 { text-shadow: ${css(SH.para)}; }
  #intro .i-p2 { text-shadow: ${css(SH.para)}; }
  #intro .i-rule { position: absolute; background: ${RULE_FILL}; }
  #intro .i-rule { width: ${DIV.rule[0]}px; height: ${DIV.rule[1]}px; border-radius: ${DIV.rule[1] / 2}px;
    box-shadow: ${css(SH.ruleDrop)}, ${inset(SH.ruleIn)}; }
  #intro .i-me { position: absolute; z-index: 1; display: block; pointer-events: auto; cursor: pointer; }
  #intro-layer:not(.ghost) .i-me { border-bottom: ${(0.1 * SIZE).toFixed(1)}px solid ${INK}; box-sizing: border-box; }   /* (the still image: the HTML shows) */
  #intro .i-copy { position: absolute; left: calc((var(--iw, ${W_DESK}px) - ${PILL.w}px) / 2); width: ${PILL.w}px; height: ${PILL.h}px; box-sizing: border-box;
    padding: 6px 14px; border: 0; border-radius: 3px; background: url(${MOSS.dir}tablet-rest.webp) -${MOSS.m}px -${MOSS.m}px / ${MOSS.w}px ${MOSS.h}px no-repeat; box-shadow: none;
    display: flex; align-items: center; justify-content: center; gap: 4px; font: inherit; color: inherit; text-decoration: none; text-transform: inherit; letter-spacing: inherit; cursor: pointer; pointer-events: auto; }
  #intro .i-label { text-shadow: ${css(SH.name)}; white-space: nowrap; }
  #intro .i-copy .i-label { color: transparent; text-shadow: none; }   /* (the label is carved in the tablet's picture) */
  #intro .i-ico { position: relative; display: block; width: ${IC}px; height: ${IC}px; flex: none; }
  #intro .i-ico img, #intro .i-ico .i-mask { position: absolute; display: block; }
  #intro .i-ico .i-mask { inset: 0; -webkit-mask: url(${ICONS}github-mask.svg) no-repeat; mask: url(${ICONS}github-mask.svg) no-repeat;
    -webkit-mask-size: ${ICON.github.mask.w + 1}px ${ICON.github.mask.h}px; mask-size: ${ICON.github.mask.w + 1}px ${ICON.github.mask.h}px;
    -webkit-mask-position: ${(IC - ICON.github.w) / 2}px ${(IC - ICON.github.h) / 2}px; mask-position: ${(IC - ICON.github.w) / 2}px ${(IC - ICON.github.h) / 2}px; }
  #intro .i-links { position: absolute; left: calc((var(--iw, ${W_DESK}px) - ${4 * ROW.cell + 3 * ROW.gap}px) / 2); height: ${ROW.h}px; display: flex; gap: ${ROW.gap}px; }
  #intro .i-links > * { width: ${ROW.cell}px; height: ${ROW.h}px; display: flex; align-items: center; justify-content: center; pointer-events: auto; }
  #intro ::selection { background: rgba(29, 27, 24, 0.16); }
  #intro :focus-visible { outline: 1.5px solid rgba(29, 27, 24, 0.55); outline-offset: 2px; }
  #intro .i-links a:focus-visible { border-radius: 6px; }
  /* ghost: the canvas shows the block; the HTML stays for selecting, clicking and screen readers */
  #intro-layer.ghost #intro, #intro-layer.ghost #intro ::selection { color: transparent; }
  #intro-layer.ghost #intro * { color: transparent; text-shadow: none; }
  #intro-layer.ghost .i-rule { visibility: hidden; }
  #intro-layer.ghost .i-copy { background: transparent; box-shadow: none; }
  /* (fahmi, Nov 25: better hover and press) over the drawn tablet and icons, a quiet light: hover brightens and lifts
     it a touch (its label stays the drawn one, readable), a click presses it in for a moment */
  /* (the drawn tablet and icons light up, lift and press in themselves: press(), paint(); the HTML only while it shows) */
  #intro-layer:not(.ghost) .i-copy { transition: transform .14s ease; }
  #intro-layer:not(.ghost) .i-copy:hover { background-image: url(${MOSS.dir}tablet-full.webp); }   /* (no canvas: the moss at once) */
  #intro-layer:not(.ghost) .i-copy:active { transform: translateY(1px); transition-duration: .06s; }
  #intro-layer.ghost .i-ico { opacity: 0; }
  /* the email line: one button, in caps (Dec 8), centred (its text drawn on the canvas, as the rest) */
  #intro .i-mail { position: absolute; left: 0; display: flex; align-items: center; gap: ${MAIL.gap}px; margin: 0; padding: 0; border: 0;
    background: none; font: 400 ${SIZE}px/${LINE}px ${FAMILY}, serif; letter-spacing: ${TRACK}px; text-transform: none; white-space: nowrap; color: ${MAIL.soft};
    text-shadow: ${css(SH.para)}; cursor: pointer; pointer-events: auto; -webkit-appearance: none; appearance: none; }
  #intro .i-mail-b { display: inline-grid; justify-items: center; color: ${INK}; }
  #intro .i-mail-b::before, #intro .i-mail-b::after { grid-area: 1 / 1; visibility: hidden; }
  #intro .i-mail-b::before { content: "${MAIL.act}"; content: "${MAIL.act}" / ""; }
  #intro .i-mail-b::after { content: "${MAIL.done}"; content: "${MAIL.done}" / ""; }
  #intro .i-mail-t { grid-area: 1 / 1; text-decoration: underline; text-underline-offset: 2px; }
  #intro .i-mail.copied .i-mail-t { text-decoration: none; }
  #intro .i-mail.copied .i-mail-b { justify-items: center; }   /* (fahmi, Dec 8 21:47 "make the icon same place, not jumping", 21:53 "text align center": the icon stays put; COPIED centred in COPY HERE's slot) */
  #intro-layer:not(.ghost) .i-mail:hover { color: ${INK}; }
  #intro .i-mail-ico { display: block; width: ${MAIL.ico}px; height: ${MAIL.ico}px; flex: none; }
  #intro .i-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  #intro-layer.hidden { visibility: hidden; }
  #intro .burned { pointer-events: none; }
  /* past: scrolled beyond the hero (burn or not, e.g. its maps still loading): never over the room, never clicked */
  #intro-layer.past, #intro-layer.past * { pointer-events: none !important; }
  #intro-layer.past { visibility: hidden; }
  #intro-layer, #intro-layer * { -webkit-tap-highlight-color: transparent; }   /* (no blue tap flash on the links: phones) */
`;
  document.head.appendChild(style);

  // ---------------------------------------------------------------- the HTML
  const layer = document.createElement('div'); layer.id = 'intro-layer'; layer.className = 'ghost';
  const link = ([k, label]) => {
    const url = INTRO_CONTACT[k];
    const ico = k === 'github' ? `<span class="i-ico"><span class="i-mask">${iconImg('github', 'github-fill')}</span></span>` : `<span class="i-ico">${iconImg(k)}</span>`;
    // without an address it is not a link yet: the same box and icon, read as an image with its name
    return url ? `<a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${label}">${ico}</a>` : `<span class="i-off" role="img" aria-label="${label}">${ico}</span>`;
  };
  layer.innerHTML = `<div id="intro">
    <h1 class="i-name">${NAME}</h1>
    <p class="i-role">${ROLE}</p>
    <p class="i-p i-p1">${P1}</p>
    <p class="i-p i-p2">${P2}</p>
    <a class="i-me" href="${ABOUT}" aria-label="About ${NAME}"></a>
    <a class="i-copy" href="${TALK_URL}" target="_blank" rel="noopener noreferrer"><span class="i-label">${TALK}</span></a>
    <button type="button" class="i-mail"><span class="i-mail-a">${MAIL.ask}</span><span class="i-mail-b"><span class="i-mail-t">${MAIL.act}</span></span><span class="i-mail-ico" aria-hidden="true"></span></button>
    <span class="i-sr" aria-live="polite"></span>
    <nav class="i-links" aria-label="Elsewhere">${LINKS.map(link).join('')}</nav>
  </div>`;
  document.body.appendChild(layer);
  // past the hero (the scroll where greek-hero.js's burn is complete, p >= 0.999 of 3 window heights), from the
  // scroll alone: a slow first visit whose hero maps are still loading never draws the burn that would hide this layer
  const pastHero = () => {
    const on = window.scrollY >= 0.999 * heroScreens() * viewH();   // (Dec 4: viewH, not innerHeight: Safari's toolbar moving no longer flips it)
    if (on === layer.classList.contains('past')) return;
    layer.classList.toggle('past', on);
    if (on) layer.setAttribute('inert', ''); else layer.removeAttribute('inert');
  };
  window.addEventListener('scroll', pastHero, { passive: true });
  window.addEventListener('resize', pastHero);
  pastHero();
  const block = layer.querySelector('#intro');
  const $ = (s) => block.querySelector(s);
  const label = $('.i-label');

  // ---------------------------------------------------------------- state
  const canvas = document.createElement('canvas');
  const inkCanvas = document.createElement('canvas');   // the same without shadows: the text flat on the wall
  let flat = false;                            // drawing inkCanvas
  const front = { R: 1 };                      // the reveal's reach: 95% of the ink lies this close to the centre (CSS px)
  const box = { x: 0, y: 0, w: 1, h: 1 };     // the canvas on screen at wall scale 1 (CSS px, from the top left)
  let W = W_DESK;                              // the paragraphs' width now (CSS px)
  let pr = 1, scale = 1, vw = 0, vh = 0, ready = false, redrawn = () => {}, copiedTimer = 0;
  const metalCanvas = document.createElement('canvas');
  let metalDirty = true;
  let carve = null;                            // the label being carved: { a, b (label canvases), t0, out, ink }
  const moss = { ready: false, p: 0, dry: 0, on: false, u: 0, from: 0, v: 0, dp: -1, dd: -1, dark: 0, dk: -1, idx: null, iw: 0, ih: 0, rest: null, young: null, bare: null, full: null,
    Tm: null, Tf: null, Te: null, Tef: null, cv: document.createElement('canvas'), out: null };
  const under = [document.createElement('canvas'), document.createElement('canvas')], underAt = [-1, -1];   // the paragraphs, cached (paras())
  let underVer = 0;
  const pieces = [...block.querySelectorAll('h1, p, .i-me, .i-copy, .i-mail, .i-links > *')];
  let pieceBox = null;                         // each piece's box relative to the block (CSS px, unscaled)
  let TOP = {}, H = 0;                         // the items' tops and the block's height (flow)
  let mailLeft = 0;                            // the email line's left edge (rest state, centred)

  function flow() {                            // the items top to bottom, Figma's gaps between them
    const t = { name: 0, role: 0, divider: 0 };   // (fahmi, Nov 25: no name and role on the wall) the block starts at the divider
    t.p1 = 0;                                  // (fahmi, Nov 25: no divider above the text: the block starts at it)
    const ht = (sel) => $(sel).getBoundingClientRect().height / scale;   // exact (offsetHeight rounds)
    // his line breaks at desktop width; on phones the text wraps by itself
    for (const [sel, str] of [['.i-p1', P1], ['.i-p2', P2]]) { const want = W === W_DESK ? str : str.replace(/\n/g, ' '); if ($(sel).textContent !== want) $(sel).textContent = want; }
    t.p2 = t.p1 + ht('.i-p1') + GAP.p2;
    t.column = t.p2 + ht('.i-p2') + GAP.column;
    t.mail = t.column + PILL.h + GAP.mail;
    t.row = t.mail + LINE + GAP.row;
    H = t.row + ROW.h;
    TOP = t;
    const top = (sel, y) => { for (const el of block.querySelectorAll(sel)) el.style.top = y + 'px'; };
    top('.i-name', t.name); top('.i-role', t.role);
    top('.i-p1', t.p1); top('.i-p2', t.p2); top('.i-copy', t.column); top('.i-mail', t.mail); top('.i-links', t.row);
    // the email line centred as it reads at rest ("...? Copy" and the icon); its left edge kept when "Copied" runs longer
    { const ml = $('.i-mail'); mailLeft = (W - ml.getBoundingClientRect().width / scale) / 2; ml.style.left = mailLeft + 'px'; }   // (one width in both states)
    { const m = document.createElement('canvas').getContext('2d'); m.font = '400 ' + SIZE + 'px ' + FAMILY; if ('letterSpacing' in m) m.letterSpacing = TRACK + 'px';
      $('.i-mail').style.setProperty('--mail-ck', Math.max(0, m.measureText(MAIL.act).width - m.measureText(MAIL.done).width) + 'px'); }   // (the slot's room past COPIED: the check pulled in by it)
    block.style.height = H + 'px';
    // the About link over the underlined word (after the paragraphs have their tops)
    const p1 = $('.i-p1'), node = p1.firstChild, at = node.data.indexOf(UNDERLINE), me = $('.i-me');
    if (at >= 0) {
      const range = document.createRange(); range.setStart(node, at); range.setEnd(node, at + UNDERLINE.length);
      const w = range.getBoundingClientRect(), b = block.getBoundingClientRect();
      Object.assign(me.style, { left: (w.left - b.left) / scale + 'px', top: (w.top - b.top) / scale + 'px', width: w.width / scale - TRACK + 'px', height: w.height / scale + 'px' });
    } else me.hidden = true;
  }

  let laid = '';
  function layout(w, h, pixelRatio) {          // the block's place: centred, on whole device pixels
    const key = [w, h, pixelRatio, scale, ready].join();   // (greek-hero calls this on every redraw: fahmi, Nov 26, smooth moss)
    if (key === laid) return;                  // the same place: nothing to measure or move
    laid = key;
    vw = w; vh = h;
    // (phones, 26 Nov: the 440 px block was cut off on both sides) under 700 px wide the text re-wraps to the window
    // less 24 px a side; the type, tracking and line height stay
    const iw = w < 700 ? Math.min(W_DESK, w - 2 * PHONE_SIDE) : W_DESK;
    const wNew = iw !== W;
    if (wNew) { W = iw; if (W === W_DESK) block.style.removeProperty('--iw'); else block.style.setProperty('--iw', W + 'px'); }
    flow();
    const prChanged = pixelRatio !== pr; pr = pixelRatio;
    const left = Math.round(((vw - W) / 2) * pr) / pr, top = Math.round((vh / 2 - H / 2) * pr) / pr;
    block.style.left = left + 'px'; block.style.top = top + 'px'; pieceBox = null;
    const cw = Math.ceil((W + 2 * PAD) * pr), ch = Math.ceil((H + 2 * PAD) * pr);
    Object.assign(box, { x: left - PAD, y: top - PAD, w: cw / pr, h: ch / pr });
    metalDirty = true;
    if (prChanged || wNew || canvas.width !== cw || canvas.height !== ch) {
      canvas.width = inkCanvas.width = cw; canvas.height = inkCanvas.height = ch; if (ready) draw();
    }
  }

  // ---------------------------------------------------------------- the canvas (the HTML's layout, drawn)
  const imgs = {};
  function loadImg(file) {
    const i = new Image(); i.src = ICONS + file + '.svg';
    return i.decode().then(() => { imgs[file] = i; }, () => {});   // a missing icon is left out
  }
  const rel = (r, b) => ({ x: (r.left - b.left) / scale, y: (r.top - b.top) / scale, w: r.width / scale, h: r.height / scale });
  // the lines of a text element as the browser broke them: [{ text, x, y (top of the line's content box) }]
  function lines(el) {
    const node = el.firstChild, s = node.data, b = block.getBoundingClientRect(), out = [];
    const range = document.createRange();
    let start = 0, top = null;
    const words = [...s.matchAll(/[^\s-]+-*|-+/g)];   // (a word broken after its hyphen, as FRONT-END on a phone: its two parts)
    const flush = (end) => { range.setStart(node, start); range.setEnd(node, end); const r = rel(range.getBoundingClientRect(), b); out.push({ text: s.slice(start, end), x: r.x, y: r.y }); };
    for (const m of words) {
      range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
      const t = Math.round(range.getBoundingClientRect().top);
      if (top === null) { top = t; start = m.index; }
      else if (Math.abs(t - top) > 2) { flush(s.slice(0, m.index).trimEnd().length); start = m.index; top = t; }
    }
    flush(s.length);
    return out;
  }
  function shadow(g, s) { if (flat) return noShadow(g); g.shadowOffsetX = s[0] * pr; g.shadowOffsetY = s[1] * pr; g.shadowBlur = s[2] * pr; g.shadowColor = s[3]; }
  function noShadow(g) { g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0; }
  function text(g, el, sh, colour, spacing = 0) {
    const ls = 'letterSpacing' in g;
    if (ls) g.letterSpacing = spacing + 'px';
    const asc = g.measureText(NAME).fontBoundingBoxAscent;
    g.fillStyle = colour; shadow(g, sh);
    for (const l of lines(el)) {
      const t = l.text.toUpperCase();                      // laid out in capitals by the HTML (text-transform), drawn so
      if (ls || !spacing) { g.fillText(t, l.x, l.y + asc); continue; }
      let x = l.x;                                         // no canvas letterSpacing: one character at a time
      for (const c of t) { g.fillText(c, x, l.y + asc); x += g.measureText(c).width + spacing; }
    }
    if (ls) g.letterSpacing = '0px';
    noShadow(g);
  }
  // a line under `word` in el's text (its first match), in ink with the paragraph's shadow: from the word's first
  // letter to its last (the HTML's box ends with one letter-spacing past it), ULINE.dy below the baseline
  function underline(g, el, word) {
    const node = el.firstChild, i = node.data.indexOf(word);
    if (i < 0) return;
    const range = document.createRange(); range.setStart(node, i); range.setEnd(node, i + word.length);
    const r = rel(range.getBoundingClientRect(), block.getBoundingClientRect());
    const asc = g.measureText(NAME).fontBoundingBoxAscent;
    g.fillStyle = INK; shadow(g, SH.para);
    g.beginPath(); g.roundRect(r.x, r.y + asc + ULINE.dy, r.w - TRACK, ULINE.h, ULINE.h / 2); g.fill();
    noShadow(g);
  }
  // a shape with CSS box-shadow semantics: the drop shadow only outside it, then the fill, then the insets.
  // path(c, dx) adds the shape to c's current path, moved dx CSS px. The drop shadow is cast on its own layer by a
  // copy moved FAR device px away (off the canvas), its shadow brought back (shadowOffset is in device px, not
  // transformed); the shape is then cut out of the layer with the same edge as its fill, so no shadow is left
  // under the half-covered edge pixels (a clip there leaves a dark ring in Chrome's software canvas).
  const FAR = 4096;
  const layer2 = document.createElement('canvas');
  function plate(g, path, fill, drop, insets) {
    if (flat) { g.beginPath(); path(g, 0); g.fillStyle = fill; g.fill(); return; }
    const l = layer2.getContext('2d');
    if (layer2.width !== canvas.width || layer2.height !== canvas.height) { layer2.width = canvas.width; layer2.height = canvas.height; }
    l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, layer2.width, layer2.height); l.setTransform(g.getTransform());
    l.beginPath(); path(l, -FAR / pr); shadow(l, drop); l.shadowOffsetX += FAR; l.fillStyle = '#000'; l.fill(); noShadow(l);
    l.globalCompositeOperation = 'destination-out'; l.beginPath(); path(l, 0); l.fill(); l.globalCompositeOperation = 'source-over';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(layer2, 0, 0); g.restore();
    g.beginPath(); path(g, 0); g.fillStyle = fill; g.fill();
    const big = () => g.rect(-FAR, -FAR, 2 * FAR, 2 * FAR);
    for (const s of insets.slice().reverse()) {                                 // the first listed on top, as in CSS
      g.save(); g.beginPath(); path(g, 0); g.clip();
      g.beginPath(); big(); path(g, 0); shadow(g, s); g.fillStyle = '#000'; g.fill('evenodd');
      g.restore();
    }
    noShadow(g);
  }
  const rrect = (x, y, w, h, r) => (c, dx) => c.roundRect(x + dx, y, w, h, r);
  function draw() {
    if (!ready) return;
    underVer++;
    flat = true; paint(inkCanvas); flat = false; paint(canvas);
    if (metalDirty) paintMetal();
    reachSoon();
    redrawn();
  }
  // (Dec 4, phones: a 0.14 s task at load) the reach read back in the next quiet moment, not with the paint: only the
  // burn's reveal reads it, seconds later
  let reachOn = false;
  function reachSoon() {
    if (reachOn) return;
    reachOn = true;
    const run = () => { reachOn = false; reach(); };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 400 }); else setTimeout(run, 50);
  }

  // ---------------------------------------------------------------- the carved shapes (metalCanvas)
  function shapeBoxes() {                      // the tablet and the icon cells, relative to the block (CSS px)
    const b = block.getBoundingClientRect();
    return { pill: rel($('.i-copy').getBoundingClientRect(), b), icons: [...block.querySelectorAll('.i-links .i-ico')].map((e) => rel(e.getBoundingClientRect(), b)) };
  }
  let metalVer = 0;
  function paintMetal() {
    metalDirty = false; metalVer++;
    const w = canvas.width, h = canvas.height;
    metalCanvas.width = w; metalCanvas.height = h;
    // (Dec 29, PageSpeed: up to 0.9 s of blur and read-back at load) neither shape is metal now: B is 0 everywhere, and
    // composite9.frag.glsl's tmMetal returns the drawn pixel wherever B is under 0.25 (it reads R and G only past that),
    // so the map is plain black, the same size; the screen is the same pixel for pixel. Either flag on: the full map
    if (!TABLET_METAL && !ICON_METAL) { const g = metalCanvas.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); return; }
    const layerOf = (fn, blur = 0, src = null) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true });
      if (src) { g.filter = `blur(${blur * pr}px)`; g.drawImage(src, 0, 0); g.filter = 'none'; return c; }
      g.setTransform(pr, 0, 0, pr, PAD * pr, PAD * pr); fn(g); return c;
    };
    const { pill } = shapeBoxes();
    const tablet = layerOf((g) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(pill.x, pill.y, pill.w, pill.h, pill.h / 2); g.fill(); });
    // the icons: their drawn shapes (the ink canvas has them flat, without the tablet's shading), cut to solid
    const icons = layerOf((g) => {
      const b = block.getBoundingClientRect();
      for (const e of block.querySelectorAll('.i-links .i-ico')) { const r = rel(e.getBoundingClientRect(), b); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(inkCanvas, (PAD + r.x) * pr, (PAD + r.y) * pr, r.w * pr, r.h * pr, (PAD + r.x) * pr, (PAD + r.y) * pr, r.w * pr, r.h * pr); g.restore(); }
    });
    { const g = icons.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, w, h);
      for (let i = 3; i < d.data.length; i += 4) { const on = d.data[i] > 96 ? 255 : 0; d.data[i - 3] = d.data[i - 2] = d.data[i - 1] = 255; d.data[i] = on; }
      g.putImageData(d, 0, 0); }
    const both = document.createElement('canvas'); both.width = w; both.height = h;
    { const g = both.getContext('2d'); g.drawImage(tablet, 0, 0); g.drawImage(icons, 0, 0); }
    const R = layerOf(null, METAL.bevel, both), G = layerOf(null, METAL.lead, R);
    const read = (c) => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
    const r = read(R), gg = read(G), t = read(tablet), ic = read(icons);
    const g = metalCanvas.getContext('2d'), out = g.createImageData(w, h), o = out.data;
    for (let i = 0; i < o.length; i += 4) {
      o[i] = r[i + 3]; o[i + 1] = gg[i + 3]; o[i + 2] = TABLET_METAL && t[i + 3] > 127 ? 255 : ICON_METAL && ic[i + 3] > 127 ? 128 : 0; o[i + 3] = 255;
    }
    g.putImageData(out, 0, 0);
  }
  // is a point (CSS px on the unscaled wall) on the tablet or an icon (METAL.pad around them)?
  function hitMetal(x, y) {
    if (!ready || !vw) return false;
    const { pill, icons } = shapeBoxes(), bx = box.x + PAD, by = box.y + PAD, p = METAL.pad;
    const inR = (r, rad) => {
      const cx = Math.min(Math.max(x - bx, r.x + rad), r.x + r.w - rad), cy = Math.min(Math.max(y - by, r.y + rad), r.y + r.h - rad);
      return Math.hypot(x - bx - cx, y - by - cy) <= rad + p;
    };
    return (TABLET_METAL && inR(pill, pill.h / 2)) || (ICON_METAL && icons.some((r) => inR(r, 1)));
  }

  // ---------------------------------------------------------------- Copy Email <-> Copied, carved
  function labelLayer(isFlat) {                // the label alone, as paint() draws it
    const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height;
    const g = c.getContext('2d');
    g.setTransform(pr, 0, 0, pr, PAD * pr, PAD * pr);
    g.font = '400 ' + SIZE + 'px ' + FAMILY; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const was = flat; flat = isFlat; text(g, label, SH.name, INK, TRACK); flat = was;
    return c;
  }
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  function vnoise(x, y) {                      // smooth value noise, -1..1
    const i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, u = f * f * (3 - 2 * f), v = k * k * (3 - 2 * k);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return 2 * (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) - 1;
  }
  function relabel(to) {
    if (RM || !ready) { label.textContent = to; draw(); return; }
    const { pill } = shapeBoxes();
    const a = [labelLayer(false), labelLayer(true)];
    label.textContent = to;
    const b = [labelLayer(false), labelLayer(true)];
    // the region: the tablet and its label's shadow, in device px
    const x0 = Math.max(0, Math.floor((PAD + pill.x - 4) * pr)), y0 = Math.max(0, Math.floor((PAD + pill.y - 4) * pr));
    const x1 = Math.min(canvas.width, Math.ceil((PAD + pill.x + pill.w + 4) * pr)), y1 = Math.min(canvas.height, Math.ceil((PAD + pill.y + pill.h + 4) * pr));
    const rw = x1 - x0, rh = y1 - y0, cx = (PAD + pill.x + pill.w / 2) * pr, cy = (PAD + pill.y + pill.h / 2) * pr, reachPx = (pill.w / 2) * pr;
    const T = new Float32Array(rw * rh);       // each pixel's arrival (s): out from the centre, a liquid edge
    for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) {
      const px = x0 + x, py = y0 + y, r = Math.min(1, Math.hypot(px - cx, (py - cy) * 2.5) / reachPx);
      const liquid = vnoise(px / (14 * pr), py / (14 * pr)) * 0.6 + vnoise(px / (5 * pr) + 9.1, py / (5 * pr) + 3.3) * 0.25;
      T[y * rw + x] = Math.max(0, CARVE.span * (r + 0.22 * liquid * Math.min(1, r * 3)));
    }
    const data = (c) => c.getContext('2d', { willReadFrequently: true }).getImageData(x0, y0, rw, rh).data;
    carve = { a: a.map(data), b: b.map(data), T, x0, y0, rw, rh, t0: performance.now() / 1000,
      out: [labelLayer(false), labelLayer(true)].map((c) => { c.getContext('2d').clearRect(0, 0, c.width, c.height); return c; }) };
    const end = CARVE.span * 1.4 + CARVE.lag + CARVE.ramp;
    const frame = () => {
      if (!carve) return;
      const t = window.__carveAt != null ? window.__carveAt : performance.now() / 1000 - carve.t0;   // (tests: hold a moment)
      composeCarve(Math.min(t, end));
      flat = true; paint(inkCanvas); flat = false; paint(canvas);
      redrawn();
      if (t < end) requestAnimationFrame(frame); else { carve = null; draw(); }
    };
    requestAnimationFrame(frame);
  }
  function composeCarve(t, cv = carve) {       // the region: old sinking, new rising, per pixel
    const carve = cv;
    const { T, rw, rh, x0, y0 } = carve, ease = (u) => 1 - (1 - u) * (1 - u) * (1 - u);
    const Tb = carve.Tb || T, lag = carve.lag ?? CARVE.lag, ramp = carve.ramp ?? CARVE.ramp;   // (the email line: its own times)
    for (let k = 0; k < 2; k++) {
      const A = carve.a[k], B = carve.b[k], g = carve.out[k].getContext('2d'), img = g.createImageData(rw, rh), o = img.data;
      for (let i = 0, p = 0; p < T.length; p++, i += 4) {
        const uo = Math.min(1, Math.max(0, (t - T[p]) / ramp)), un = ease(Math.min(1, Math.max(0, (t - Tb[p] - lag) / ramp)));
        const wa = (A[i + 3] / 255) * (1 - uo), wb = (B[i + 3] / 255) * un, al = wa + wb;
        if (al <= 0) continue;
        for (let c = 0; c < 3; c++) o[i + c] = (A[i + c] * wa + B[i + c] * wb) / al;
        o[i + 3] = Math.min(255, al * 255);
      }
      g.putImageData(img, x0, y0);
    }
  }
  const probe = document.createElement('canvas');
  function reach() {                           // front.R from the drawn ink (alpha), around the block's centre
    // read from a copy: reading the canvas itself would move it to Chrome's software path for good
    probe.width = canvas.width; probe.height = canvas.height;
    const pg = probe.getContext('2d', { willReadFrequently: true }); pg.drawImage(canvas, 0, 0);
    const d = pg.getImageData(0, 0, canvas.width, canvas.height).data;
    const cx = (PAD + W / 2) * pr, cy = (PAD + H / 2) * pr, hist = new Uint32Array(1024);
    let n = 0;
    for (let y = 0, i = 3; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++, i += 4) {
      if (d[i] < 128) continue;
      hist[Math.min(1023, Math.floor(Math.hypot(x - cx, y - cy) / pr))]++; n++;
    }
    for (let r = 0, c = 0; r < 1024; r++) { c += hist[r]; if (c >= 0.95 * n) { front.R = r + 1; break; } }
  }
  // the paragraphs and their underline: drawn (with their shadows, the slow part) once a draw() and copied in on the
  // frames between, when only the tablet's moss and the icons' hover change (fahmi, Nov 26: smooth moss)
  function paras(g) {
    const n = flat ? 1 : 0, u = under[n];
    if (u.width !== canvas.width || u.height !== canvas.height) { u.width = canvas.width; u.height = canvas.height; underAt[n] = -1; }
    if (underAt[n] !== underVer) {
      const ug = u.getContext('2d');
      ug.setTransform(1, 0, 0, 1, 0, 0); ug.clearRect(0, 0, u.width, u.height); ug.setTransform(g.getTransform());
      ug.font = g.font; ug.textBaseline = g.textBaseline; ug.textAlign = g.textAlign;
      text(ug, $('.i-p1'), SH.para, INK, TRACK); underline(ug, $('.i-p1'), UNDERLINE); text(ug, $('.i-p2'), SH.para, INK, TRACK);
      underAt[n] = underVer;
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(u, 0, 0); g.restore();
  }
  function paint(cv) {
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(pr, 0, 0, pr, PAD * pr, PAD * pr);
    g.font = '400 ' + SIZE + 'px ' + FAMILY; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const b = block.getBoundingClientRect();


    paras(g);

    // Let's Talk (fahmi, Nov 26): the stone tablet with the moss grown as far as the hover has gone (mossCompose);
    // pressed it stays put, it is stone (fahmi, Nov 26 01:34 "not move like that, thats like a rock"): the whole
    // picture (stone, moss, ferns and their shade) a touch darker together (mossCompose)
    const pill = rel($('.i-copy').getBoundingClientRect(), b), ph = press.pill.h, pp = press.pill.p;
    if (moss.ready) {
      g.drawImage(moss.cv, pill.x - MOSS.m, pill.y - MOSS.m, MOSS.w, MOSS.h);
    } else {                                     // (the pictures missing: the plain raised tablet)
      g.save(); g.translate(0, -1.5 * ph * (1 - pp) + 1 * pp);
      plate(g, rrect(pill.x, pill.y, pill.w, pill.h, pill.h / 2), `rgba(255,255,255,${(0.45 + 0.2 * ph - 0.13 * pp).toFixed(3)})`,
        [1.5, 2.5 + 2 * ph - 2.2 * pp, 4 + 3 * ph - 3.5 * pp, `rgba(0,0,0,${(0.1 + 0.06 * ph - 0.08 * pp).toFixed(3)})`],
        [[-1, -1 + 2.2 * pp, 1.5 + 1.5 * pp, `rgba(0,0,0,${(0.06 + 0.2 * pp).toFixed(3)})`], [1, 1, 1, `rgba(255,255,255,${(0.95 - 0.55 * pp).toFixed(3)})`]]);
      if (carve) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(carve.out[flat ? 1 : 0], 0, 0); g.restore(); }
      else text(g, label, SH.name, INK, TRACK);
      g.restore();
    }
    let ii = -1;
    for (const img of block.querySelectorAll('.i-ico img')) {
      const file = img.src.split('/').pop().slice(0, -4), r = rel(img.getBoundingClientRect(), b), im = imgs[file];
      if (file === 'paperclip') { if (im) { g.save(); g.translate(0, -1.5 * ph * (1 - pp) + 1 * pp); g.drawImage(im, r.x, r.y, r.w, r.h); g.restore(); } continue; }
      ii++;
      if (!im) continue;
      // an icon hovered: the mark itself a touch darker and up 1 px (no light round it: fahmi, Nov 25 23:37 "no fill
      // white container"); pressed: down and 8% smaller
      const st = press.icons[ii] || { h: 0, p: 0 }, cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      g.save();
      const dark = !flat && st.h > 0.01 ? 0.45 * st.h : 0;   // the darkening: the mark multiplied over itself
      const twice = (fn) => { fn(); if (dark) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = dark; fn(); g.restore(); } };
      g.translate(cx, cy - 1 * st.h * (1 - st.p) + 0.8 * st.p); g.scale(1 - 0.08 * st.p, 1 - 0.08 * st.p); g.translate(-cx, -cy);
      if (file !== 'github-fill') { twice(() => g.drawImage(im, r.x, r.y, r.w, r.h)); g.restore(); continue; }
      const m = imgs['github-mask'];                         // the GitHub mark is shown through its mask
      const o = document.createElement('canvas'); o.width = Math.ceil(16 * pr); o.height = Math.ceil(16 * pr);
      const og = o.getContext('2d'); og.scale(pr, pr);
      const cell = rel(img.parentElement.parentElement.getBoundingClientRect(), b);   // the icon box
      og.drawImage(im, r.x - cell.x, r.y - cell.y, r.w, r.h);
      if (m) { og.globalCompositeOperation = 'destination-in';
        og.drawImage(m, (IC - ICON.github.w) / 2, (IC - ICON.github.h) / 2, ICON.github.mask.w + 1, ICON.github.mask.h); }
      twice(() => g.drawImage(o, cell.x, cell.y, o.width / pr, o.height / pr));
      g.restore();
    }
    mailLine(g, b);
  }

  // ---------------------------------------------------------------- the email line (fahmi, Nov 29)
  // "Prefer email?" in the soft ink (the ink on hover), "Copy here" in ink, underlined as the About word, and
  // the copy icon: two overlapping rounded squares, the back one cut where the front one lies. Copied: "Copied" and a check.
  const mix = (a, b2, t) => { const h = (c, i) => parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(h(a, i) + (h(b2, i) - h(a, i)) * t)).join(',')})`; };
  function mailLine(g, b) {
    const A = $('.i-mail-a'), hov = flat ? 0 : press.mail.h;
    mailText(g, b, A, mix(MAIL.soft, INK, hov), false);
    if (mcarve) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(mcarve.out[flat ? 1 : 0], 0, 0); g.restore(); return; }
    mailAct(g, b);
  }
  function mailText(g, b, span, colour, under) {
    if (!span.textContent) return;
    const asc = g.measureText('Hg').fontBoundingBoxAscent, r = rel(span.getBoundingClientRect(), b);
    if ('letterSpacing' in g) g.letterSpacing = TRACK + 'px';   // (the caps' tracking, as the HTML's)
    g.fillStyle = colour; shadow(g, SH.para); g.fillText(span.textContent, r.x, r.y + asc); noShadow(g);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    if (under) { g.fillStyle = colour; shadow(g, SH.para); g.beginPath(); g.roundRect(r.x, r.y + asc + ULINE.dy, r.w - TRACK, ULINE.h, ULINE.h / 2); g.fill(); noShadow(g); }   // (first letter to last: the box ends one tracking past it)
  }
  // the action: "Copy" underlined and the copy icon, or "Copied" and a check (the state the HTML is in now)
  // the icon's box: across, as laid out; up and down, centred on the letters' cap height (the flex line put it on the
  // line box's middle, ~2.3 px under the letters' middle at 12 px: fahmi, Dec 3 "icon not at the center")
  const meas = document.createElement('canvas').getContext('2d');
  function mailIco(b) {
    meas.font = '400 ' + SIZE + 'px ' + FAMILY;
    const r = rel($('.i-mail-ico').getBoundingClientRect(), b), t = rel($('.i-mail-t').getBoundingClientRect(), b);
    const mid = t.y + meas.measureText('Hg').fontBoundingBoxAscent - meas.measureText('H').actualBoundingBoxAscent / 2;
    return { x: r.x, y: mid - r.h / 2, w: r.w, h: r.h };
  }
  function mailAct(g, b) {
    const B = $('.i-mail-t'), done = $('.i-mail').classList.contains('copied');
    mailText(g, b, B, INK, !done);
    const r = mailIco(b), k = r.w / MAIL.ico, q = MAIL.sq * k, rad = 1.3 * k;
    g.save(); g.lineWidth = MAIL.stroke * k; g.strokeStyle = INK; g.lineCap = g.lineJoin = 'round'; shadow(g, SH.para);
    if (done) { g.beginPath(); g.moveTo(r.x + 1.6 * k, r.y + 5.3 * k); g.lineTo(r.x + 4 * k, r.y + 7.7 * k); g.lineTo(r.x + 8.6 * k, r.y + 2.4 * k); g.stroke(); }
    else {
      const o = 0.5 * k, f = r.w - q - o;                    // the back square at the top left, the front one at the bottom right
      g.beginPath(); g.roundRect(r.x + f, r.y + f, q, q, rad); g.stroke();
      g.save(); g.beginPath(); g.rect(r.x - 2, r.y - 2, r.w + 4, r.h + 4); g.roundRect(r.x + f - 0.9 * k, r.y + f - 0.9 * k, q + 1.8 * k, q + 1.8 * k, rad + 0.9 * k); g.clip('evenodd');
      g.beginPath(); g.roundRect(r.x + o, r.y + o, q, q, rad); g.stroke(); g.restore();
    }
    noShadow(g); g.restore();
  }
  // the action alone, as paint() draws it, on a canvas of its own (for the carve)
  function actLayer(isFlat) {
    const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height;
    const g = c.getContext('2d'); g.setTransform(pr, 0, 0, pr, PAD * pr, PAD * pr);
    g.font = '400 ' + SIZE + 'px ' + FAMILY; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const was = flat; flat = isFlat; mailAct(g, block.getBoundingClientRect()); flat = was;
    return c;
  }
  // Copy <-> Copied: the word and its icon carved out, then in, per pixel behind liquid fronts from their own middles
  // (the hero text's own appear, as the old tablet label's relabel/composeCarve; MSWAP). Nothing on the line moves.
  let mcarve = null;
  function mailSwap(done) {
    const el = $('.i-mail'), set = () => {
      el.classList.toggle('copied', done); $('.i-mail-t').textContent = done ? MAIL.done : MAIL.act;
      pieceBox = null;   // (its name is its own text, as shown; .i-sr says "copied")
    };
    if (RM || !ready) { mcarve = null; set(); if (ready) draw(); return; }
    const a = [actLayer(false), actLayer(true)];
    const i0 = mailIco(block.getBoundingClientRect());   // (the icon before: the check sits nearer than the copy icon)
    set();
    const bb = [actLayer(false), actLayer(true)];
    // the region: the word's slot and the icon (neither moves), in device px
    const bk = block.getBoundingClientRect(), s = rel($('.i-mail-b').getBoundingClientRect(), bk), i1 = mailIco(bk);
    const ix = Math.min(i0.x, i1.x), i = { x: ix, y: Math.min(i0.y, i1.y), w: Math.max(i0.x + i0.w, i1.x + i1.w) - ix, h: Math.max(i0.h, i1.h) };   // (both icons' places)
    const x0 = Math.max(0, Math.floor((PAD + Math.min(s.x, i.x) - 4) * pr)), y0 = Math.max(0, Math.floor((PAD + Math.min(s.y, i.y) - 4) * pr));
    const x1 = Math.min(canvas.width, Math.ceil((PAD + Math.max(s.x + s.w, i.x + i.w) + 4) * pr)), y1 = Math.min(canvas.height, Math.ceil((PAD + Math.max(s.y + s.h, i.y + i.h) + 4) * pr));
    const rw = x1 - x0, rh = y1 - y0, split = (PAD + s.x + s.w + MAIL.gap / 2) * pr;
    // two fronts at once, each from its own middle: the word's (an ellipse across the slot) and the icon's
    const F = [{ cx: (PAD + s.x + s.w / 2) * pr, cy: (PAD + s.y + s.h / 2) * pr, R: (s.w / 2) * pr, sy: 2.5 },
      { cx: (PAD + i.x + i.w / 2) * pr, cy: (PAD + i.y + i.h / 2) * pr, R: (i.w / 2) * 1.45 * pr, sy: 1 }];
    const T = new Float32Array(rw * rh), Tb = new Float32Array(rw * rh);   // each pixel's time out and time in (s)
    for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) {
      const px = x0 + x, py = y0 + y, f = px < split ? F[0] : F[1], r = Math.min(1, Math.hypot(px - f.cx, (py - f.cy) * f.sy) / f.R);
      const liquid = vnoise(px / (14 * pr), py / (14 * pr)) * 0.6 + vnoise(px / (5 * pr) + 9.1, py / (5 * pr) + 3.3) * 0.25;
      const u = Math.min(1, Math.max(0, r + 0.22 * liquid * Math.min(1, r * 3)));
      T[y * rw + x] = MSWAP.out * u; Tb[y * rw + x] = MSWAP.in * u;
    }
    const data = (c) => c.getContext('2d', { willReadFrequently: true }).getImageData(x0, y0, rw, rh).data;
    const out = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; return c; });
    const me = mcarve = { a: a.map(data), b: bb.map(data), T, Tb, lag: MSWAP.at, ramp: MSWAP.ramp, x0, y0, rw, rh, t0: performance.now() / 1000, out };
    const end = MSWAP.at + MSWAP.in + MSWAP.ramp;
    const frame = () => {
      if (mcarve !== me) return;
      const t = window.__carveAt != null ? window.__carveAt : performance.now() / 1000 - me.t0;   // (tests: hold a moment)
      composeCarve(Math.min(t, end), me);
      flat = true; paint(inkCanvas); flat = false; paint(canvas);
      redrawn();
      if (t < end) requestAnimationFrame(frame); else { mcarve = null; draw(); }
    };
    requestAnimationFrame(frame);
  }


  // ---------------------------------------------------------------- the moss on the tablet (fahmi, Nov 26)
  // Each pixel, age = how far the hover has gone past its time (Te: its time in the map, partly its distance from
  // where the pointer came in): before it the tablet at rest; then young moss coming in over MOSS.edge, thickening to
  // full after MOSS.lag over MOSS.thick; the ferns over it as their own time (Tef) passes, base first. Dried (left) the
  // moss turns browner and thinner. Mixed with alpha premultiplied so the shade on the wall blends right. Runs only
  // while the moss changes (one 664 x 192 pass a frame).
  const smooth01 = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const NEVER = 1e9;
  function loadMoss() {
    const get = (f) => { const i = new Image(); i.src = MOSS.dir + f; return i.decode().then(() => i); };
    const gap = () => new Promise((res) => setTimeout(res, 0));   // (Dec 4, phones: the five read back one task each, not one long task)
    return Promise.all(['tablet-rest.webp', 'tablet-young.webp', 'tablet-bare.webp', 'tablet-full.webp', 'tablet-grow.png'].map(get)).then(async ([r, y, b, f, t]) => {
      const w = r.naturalWidth, h = r.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true });
      const px = (im) => { g.clearRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
      const pm = (d) => { const o = new Float32Array(d.length); for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; o[i] = d[i] * a; o[i + 1] = d[i + 1] * a; o[i + 2] = d[i + 2] * a; o[i + 3] = d[i + 3]; } return o; };
      const T = px(t), n = w * h, Tm = new Float32Array(n), Tf = new Float32Array(n);
      for (let j = 0; j < n; j++) { const a = T[4 * j], b2 = T[4 * j + 1]; Tm[j] = a === 255 ? NEVER : a / 250; Tf[j] = b2 === 255 ? NEVER : b2 / 250; }
      const act = []; for (let j = 0; j < n; j++) if (Tm[j] < NEVER || Tf[j] < NEVER) act.push(j);   // the pixels the moss or ferns reach
      await gap(); const rest = pm(px(r)); await gap(); const young = pm(px(y)); await gap(); const bare = pm(px(b)); await gap(); const full = pm(px(f));
      Object.assign(moss, { iw: w, ih: h, rest, young, bare, full, Tm, Tf, Te: new Float32Array(n), Tef: new Float32Array(n), idx: Int32Array.from(act) });
      moss.cv.width = w; moss.cv.height = h; moss.out = moss.cv.getContext('2d').createImageData(w, h);
      mossFrom(0.5, 0.5); moss.ready = true; mossCompose();
    }, () => {});                                // (missing pictures: the plain tablet is drawn instead)
  }
  // where the growth starts: (fx, fy) the pointer's place on the tablet (0..1). Each spot's time is (1 - near) its
  // time in the map and near its distance from there (1 at the farthest corner of the tablet)
  function mossFrom(fx, fy) {
    const { iw: w, ih: h, Tm, Tf, Te, Tef } = moss, k = w / MOSS.w, nr = MOSS.near;
    const ex = (MOSS.m + fx * PILL.w) * k, ey = (MOSS.m + fy * PILL.h) * k;
    const x0 = MOSS.m * k, x1 = (MOSS.m + PILL.w) * k, y0 = MOSS.m * k, y1 = (MOSS.m + PILL.h) * k;
    const dmax = Math.max(Math.hypot(ex - x0, ey - y0), Math.hypot(x1 - ex, ey - y0), Math.hypot(ex - x0, y1 - ey), Math.hypot(x1 - ex, y1 - ey));
    for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j++) {
      const d = nr * Math.min(1, Math.hypot(x - ex, y - ey) / dmax);
      Te[j] = Tm[j] >= NEVER ? NEVER : (1 - nr) * Tm[j] + d;
      Tef[j] = Tf[j] >= NEVER ? NEVER : (1 - nr) * Tf[j] + d;
    }
    moss.dp = -1;
  }
  function mossCompose() {
    const p = moss.p, dw = moss.dry, dk = moss.dark;
    if (!moss.ready || (p === moss.dp && dw === moss.dd && dk === moss.dk)) return;
    const all = dk !== moss.dk;                  // (only the pixels the moss reaches change with it; all of them with the press)
    moss.dp = p; moss.dd = dw; moss.dk = dk;
    const { rest, young, bare, full, Te, Tef, idx } = moss, o = moss.out.data, E = MOSS.edge, LAG = MOSS.lag, TK = MOSS.thick;
    const dry = 0.7 * smooth01(dw), thin = 1 - 0.65 * smooth01(dw), N = all ? o.length >> 2 : idx.length;
    const shade = 255 * (1 - MOSS.press * dk);  // pressed: the whole picture darker together
    for (let q = 0; q < N; q++) {
      const j = all ? q : idx[q], i = j << 2;
      let r = rest[i], g = rest[i + 1], b = rest[i + 2], a = rest[i + 3];
      const age = p - Te[j], af = p - Tef[j];
      if (age > 0 || af > 0) {
        const m = age > 0 ? smooth01(age / E) : 0, f = af > 0 ? smooth01(af / E) : 0;
        const k = age > LAG ? thin * smooth01((age - LAG) / TK) : 0;        // young -> full moss
        let mr = young[i] + (bare[i] - young[i]) * k, mg = young[i + 1] + (bare[i + 1] - young[i + 1]) * k;
        let mb = young[i + 2] + (bare[i + 2] - young[i + 2]) * k, ma = young[i + 3] + (bare[i + 3] - young[i + 3]) * k;
        if (f > 0) { mr += (full[i] - mr) * f; mg += (full[i + 1] - mg) * f; mb += (full[i + 2] - mb) * f; ma += (full[i + 3] - ma) * f; }
        const c = m > f ? m : f;
        r += (mr - r) * c; g += (mg - g) * c; b += (mb - b) * c; a += (ma - a) * c;
        if (dry > 0) {                           // dried: the green goes to straw and olive brown
          const e = (g - (r + b) / 2) * dry;
          if (e > 0) { r = Math.min(a, r + 0.35 * e); g -= 0.45 * e; b = Math.max(0, b - 0.05 * e); }
        }
      }
      const sc = a > 0.5 ? shade / a : 0;
      o[i] = r * sc; o[i + 1] = g * sc; o[i + 2] = b * sc; o[i + 3] = a;
    }
    moss.cv.getContext('2d').putImageData(moss.out, 0, 0);
  }
  // one frame of the moss (dt ms): hovered it grows (eased out over MOSS.grow s, on from wherever it was) and gets
  // wet again; left it dries and dies back (eased in and out over MOSS.fall s). True while it changes.
  function mossStep(dt) {
    const s = dt / 1000, on = press.pill.th > 0.5, p0 = moss.p, d0 = moss.dry;
    if (on !== moss.on) {
      moss.on = on;
      if (on) moss.u = 1 - Math.pow(Math.max(0, 1 - moss.p / MOSS_END), 1 / 2.2); else { moss.from = moss.p; moss.v = 0; }
    }
    if (on) {
      moss.u = Math.min(1, moss.u + s / MOSS.grow); moss.p = MOSS_END * (1 - Math.pow(1 - moss.u, 2.2));
      moss.dry = Math.max(0, moss.dry - s / MOSS.wet);
    } else {
      moss.v = Math.min(1, moss.v + s / MOSS.fall); moss.p = moss.from * (1 - smooth01(moss.v));
      moss.dry = moss.p > 0 ? Math.min(1, moss.dry + s / MOSS.dry) : 0;
    }
    if (moss.p === p0 && moss.dry === d0) return false;
    mossCompose(); return true;
  }
  // the pointer comes onto the tablet: a bare tablet starts its moss from there
  function mossEnter(e) {
    if (!moss.ready || moss.p > 0.05) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) mossFrom(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)));
  }

  // ---------------------------------------------------------------- hover and press, drawn (fahmi, Nov 25)
  // The tablet and the icons answer the pointer on the wall itself: hovered they ease up and lighten (~150 ms; fahmi, Nov 25 23:37), pressed
  // they sink in fast (60 ms) and come back slower (250 ms). Each frame of a change repaints the block (as the label's
  // carve does); nothing runs at rest.
  const press = { pill: { h: 0, p: 0, th: 0, tp: 0 }, mail: { h: 0, p: 0, th: 0, tp: 0 }, icons: [], raf: 0, t: 0 };
  function pressTick(now) {
    press.raf = 0;
    const dt = press.t ? Math.min(50, now - press.t) : 16; press.t = now;
    let moving = false;
    for (const st of [press.pill, press.mail, ...press.icons]) {
      const step = (v, to, tau) => { const n = v + (to - v) * (1 - Math.exp(-dt / tau)); return Math.abs(to - n) < 0.004 ? to : n; };
      st.h = step(st.h, st.th, 50); st.p = step(st.p, st.tp, st.tp > st.p ? 60 / 3 : (st === press.pill ? 150 : 250) / 3);   // (the tablet back in 150 ms)
      if (st.h !== st.th || st.p !== st.tp) moving = true;
    }
    if (moss.ready) {                              // the moss grows while hovered and dries back after; pressed, darker
      moss.dark = press.pill.p;
      if (mossStep(dt)) moving = true;
      mossCompose();
    }
    if (ready && !carve && layer.classList.contains('ghost')) { flat = true; paint(inkCanvas); flat = false; paint(canvas); redrawn(); }
    if (moving) press.raf = requestAnimationFrame(pressTick); else press.t = 0;
  }
  const pressAt = (st, key, v) => {
    st[key] = v;
    if (RM) {                                    // (reduced motion: the moss at once, no growing)
      if (st === press.pill && key === 'th' && ready) { moss.on = v > 0.5; moss.p = moss.on ? MOSS_END : 0; moss.dry = 0; mossCompose(); if (layer.classList.contains('ghost')) { flat = true; paint(inkCanvas); flat = false; paint(canvas); redrawn(); } }
      return;
    }
    if (!press.raf) press.raf = requestAnimationFrame(pressTick);
  };
  const hook = (elx, st) => {
    elx.addEventListener('pointerenter', () => pressAt(st, 'th', 1));
    elx.addEventListener('pointerleave', () => { st.tp = 0; pressAt(st, 'th', 0); });
    elx.addEventListener('pointerdown', () => pressAt(st, 'tp', 1));
    for (const ev of ['pointerup', 'pointercancel']) elx.addEventListener(ev, () => pressAt(st, 'tp', 0));
  };
  $('.i-copy').addEventListener('pointerenter', mossEnter);   // (before the hover starts it: where the moss starts)
  hook($('.i-copy'), press.pill);
  block.querySelectorAll('.i-links > *').forEach((a) => { const st = { h: 0, p: 0, th: 0, tp: 0 }; press.icons.push(st); if (a.tagName === 'A') hook(a, st); });

  // (fahmi, Nov 25) the tablet is a link now (Telegram); (Nov 29) the email line copies the address
  hook($('.i-mail'), press.mail);
  const ADDRESS = INTRO_CONTACT.email;   // (fahmi's own address, Nov 30)
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
    const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok;
  }
  let mailTimer = 0;
  $('.i-mail').addEventListener('click', async () => {
    await copyText(ADDRESS);
    const was = $('.i-mail').classList.contains('copied');
    if (!was) mailSwap(true);
    $('.i-sr').textContent = 'Email address copied';
    clearTimeout(mailTimer); mailTimer = setTimeout(() => { mailSwap(false); $('.i-sr').textContent = ''; }, MAIL.hold * 1000);
  });

  // ready once the font and the icons are in (nothing is drawn with a fallback font)
  const loaded = Promise.all([
    document.fonts.load('400 ' + SIZE + 'px ' + FAMILY).then(() => document.fonts.ready),
    ...['github-fill', 'github-mask', 'linkedin', 'threads', 'dribbble'].map(loadImg), loadMoss(),
  ]).then(() => { ready = true; if (vw) layout(vw, vh, pr); draw(); return api; });

  const api = {
    el: layer, canvas, inkCanvas, metalCanvas, box, front, loaded, contact: INTRO_CONTACT, hitMetal,
    get holdTop() { return box.y + PAD + (TOP.column || 0); },   // the Copy Email tablet's top (CSS px, unscaled wall): the cursor water stops above it
    get carving() { return !!carve; }, get metalVer() { return metalVer; },
    get ready() { return ready; },
    layout,
    draw,
    onRedraw(fn) { redrawn = fn; },
    // 'ghost' (the canvas shows it), 'visible' (the HTML shows it: no WebGL) or 'hidden'
    setMode(m) { layer.classList.toggle('ghost', m === 'ghost'); layer.classList.toggle('hidden', m === 'hidden'); },
    setScale(k) { if (k !== scale) { scale = k; layer.style.transform = k === 1 ? '' : `scale(${k})`; } },
    // the burn's hole: every piece fully inside the hole (r < rIn, in window heights from the centre, wall
    // units) stops taking the pointer and leaves the tab order and the accessibility tree
    burn(rIn, covered = null) {                 // covered (optional, greek-hero's burn from several points): (top, bottom, left, right; window CSS px) => gone
      if (!pieceBox) { const b = block.getBoundingClientRect(); pieceBox = pieces.map((el) => rel(el.getBoundingClientRect(), b)); }
      const left = box.x + PAD - vw / 2, top = box.y + PAD - vh / 2;        // the block from the window's centre
      pieces.forEach((el, i) => {
        const r = pieceBox[i];
        const dx = Math.max(Math.abs(left + r.x), Math.abs(left + r.x + r.w)), dy = Math.max(Math.abs(top + r.y), Math.abs(top + r.y + r.h));
        const gone = covered ? covered(box.y + PAD + r.y, box.y + PAD + r.y + r.h, box.x + PAD + r.x, box.x + PAD + r.x + r.w)
          : rIn > 0 && Math.hypot(dx, dy) / vh < rIn;                         // its farthest corner is in the hole
        if (gone !== el.classList.contains('burned')) {
          el.classList.toggle('burned', gone);
          if (gone) el.setAttribute('inert', ''); else el.removeAttribute('inert');
        }
      });
    },
  };
  return api;
}

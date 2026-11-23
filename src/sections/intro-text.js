// Section: the intro text on the Greek hero's wall (Figma Portfolio v1.0, frame 86:5, Content 86:7).
// Name, role, a divider, two paragraphs, a Copy Email tablet and four icon links, in GFS Neohellenic 16px capitals, centred on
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

// ---------------------------------------------------------------- contact: fill these in
// An empty value does nothing (no link, nothing copied, no placeholder text). Links open in a new tab.
export const INTRO_CONTACT = {
  email: '',
  github: 'https://github.com/fahmiauliya',
  linkedin: '',
  x: '',
  dribbble: 'https://dribbble.com/FahmiAuliya',
};

const NAME = 'Fahmi Auliya';
const ROLE = 'Product Designer';
const P1 = 'Most of my work starts with understanding what needs to be solved, then figuring out how the product should work and feel. I’m Fahmi, a design engineer working across product design and front-end development.';
const P2 = 'I like staying involved after the design is done, too. I work with code, motion, and Framer to build and refine the experience, rather than leaving everything at the handoff.';
// the word in P1 drawn underlined (paint(): a line under it, in the text canvas, so it reveals, warps and burns with
// the letters), and a link to ABOUT: a transparent <a> laid over the word's box (its Range rect, flow()), outside the
// <p> (the canvas draws each paragraph from its single text node); one of the `pieces`, so it goes inert with the burn
const UNDERLINE = 'Fahmi', ABOUT = '/about';
const COPY = 'Copy Email', COPIED = 'Copied', COPIED_MS = 1500;

export const INK = '#1d1b18';        // #1b1b1b in Figma; the hue of the wall's darkest crevice (167,166,164), as dark
const ROLE_INK = '#6b6862';
const FONT = '/intro/fonts/GFSNeohellenic-Regular.woff2';   // the same file and family as the scroll11 nav (game-nav.js)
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
const W = 440;
const GAP = { role: 2.4, divider: 23.4, p1: 23.4, p2: 12.8, column: 31.1, row: 8 };   // gap above each item
const PILL = { w: 242, h: 6 + 12 * 1.4 + 6 };   // the tablet keeps its size (it was sized for the 12 px line)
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
const RULE_FILL = 'rgba(255,255,255,0.3)', PILL_FILL = 'rgba(255,255,255,0.45)';
const DIV = { rule: [92, 1.6], x: -46 };    // one thin line, x from the centre (was two 36 px rules and a gem between)
const ULINE = { h: 0.1 * SIZE, dy: 0.19 * SIZE };   // the underline: its weight (as the letters' stems), its top this far below the baseline (CSS px)

// the icons: the Figma exports (tools/ref/intro-icons/), effects mirrored by tools/mirror_intro_icons.mjs;
// w/h are the exports' own sizes, centred in a 14 px box (the mirrored files are 1 unit wider, to the right)
const IC = 14;                       // the icon box
const ICON = {
  paperclip: { w: 11.887, h: 12.7084 },
  github: { w: 13.5052, h: 13.113, mask: { w: 13.5052, h: 13.25 } },
  linkedin: { w: 13.475, h: 11.375 },
  x: { w: 13.5885, h: 12.375 },
  dribbble: { w: 12.25, h: 12.25 },
};
const LINKS = [['github', 'GitHub'], ['linkedin', 'LinkedIn'], ['x', 'X'], ['dribbble', 'Dribbble']];

// The tablet and the four icons are carved shapes the hero's hover turns to metal (composite9.frag.glsl, the hero's
// stone.frag.glsl metal lines, with the hero's own trail and torch). metalCanvas holds their shape, on the text
// canvas's pixels: R the height (the shape's mask with a soft bevel), G the same blurred (the hero's "height minus its
// blur" leads the metal's edge), B which shape (255 the tablet, 128 an icon). The label and the paperclip on the
// tablet are cut into it (the flat ink, in the composite pass).
export const METAL = { bevel: 1.2, lead: 3, h: 2.0, depth: 0.6, pad: 2 };
// the icons out of the metal (fahmi: on silver they lost their contrast): only the tablet turns metal; the icons stay as
// drawn (B 0 in metalCanvas, no hit)
const ICON_METAL = false;   // CSS px: bevel blur, edge blur, height, cut depth, hit pad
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
  #intro { position: absolute; width: ${W}px; font: 400 ${SIZE}px/1.4 ${FAMILY}, serif; color: ${INK}; text-transform: uppercase; letter-spacing: ${TRACK}px;
    -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision; }
  #intro h1, #intro p { position: absolute; left: 0; width: ${W}px; margin: 0; font: inherit; text-align: center; pointer-events: auto; }
  #intro .i-name { text-shadow: ${css(SH.name)}; }
  #intro .i-role { color: ${ROLE_INK}; text-shadow: ${css(SH.name)}; }
  #intro .i-p1 { text-shadow: ${css(SH.para)}; }
  #intro .i-p2 { text-shadow: ${css(SH.para)}; }
  #intro .i-rule { position: absolute; background: ${RULE_FILL}; }
  #intro .i-rule { width: ${DIV.rule[0]}px; height: ${DIV.rule[1]}px; border-radius: ${DIV.rule[1] / 2}px;
    box-shadow: ${css(SH.ruleDrop)}, ${inset(SH.ruleIn)}; }
  #intro .i-me { position: absolute; z-index: 1; display: block; pointer-events: auto; cursor: pointer; }
  #intro-layer:not(.ghost) .i-me { border-bottom: ${(0.1 * SIZE).toFixed(1)}px solid ${INK}; box-sizing: border-box; }   /* (the still image: the HTML shows) */
  #intro .i-copy { position: absolute; left: ${(W - PILL.w) / 2}px; width: ${PILL.w}px; height: ${PILL.h}px; box-sizing: border-box;
    padding: 6px 14px; border: 0; border-radius: 999px; background: ${PILL_FILL}; box-shadow: ${css(SH.pillDrop)}, ${inset(SH.pillIn)};
    display: flex; align-items: center; justify-content: center; gap: 4px; font: inherit; color: inherit; text-transform: inherit; letter-spacing: inherit; cursor: pointer; pointer-events: auto; }
  #intro .i-label { text-shadow: ${css(SH.name)}; white-space: nowrap; }
  #intro .i-ico { position: relative; display: block; width: ${IC}px; height: ${IC}px; flex: none; }
  #intro .i-ico img, #intro .i-ico .i-mask { position: absolute; display: block; }
  #intro .i-ico .i-mask { inset: 0; -webkit-mask: url(${ICONS}github-mask.svg) no-repeat; mask: url(${ICONS}github-mask.svg) no-repeat;
    -webkit-mask-size: ${ICON.github.mask.w + 1}px ${ICON.github.mask.h}px; mask-size: ${ICON.github.mask.w + 1}px ${ICON.github.mask.h}px;
    -webkit-mask-position: ${(IC - ICON.github.w) / 2}px ${(IC - ICON.github.h) / 2}px; mask-position: ${(IC - ICON.github.w) / 2}px ${(IC - ICON.github.h) / 2}px; }
  #intro .i-links { position: absolute; left: ${(W - (4 * ROW.cell + 3 * ROW.gap)) / 2}px; height: ${ROW.h}px; display: flex; gap: ${ROW.gap}px; }
  #intro .i-links > * { width: ${ROW.cell}px; height: ${ROW.h}px; display: flex; align-items: center; justify-content: center; pointer-events: auto; }
  #intro ::selection { background: rgba(29, 27, 24, 0.16); }
  #intro :focus-visible { outline: 1.5px solid rgba(29, 27, 24, 0.55); outline-offset: 2px; }
  #intro .i-links a:focus-visible { border-radius: 6px; }
  /* ghost: the canvas shows the block; the HTML stays for selecting, clicking and screen readers */
  #intro-layer.ghost #intro, #intro-layer.ghost #intro ::selection { color: transparent; }
  #intro-layer.ghost #intro * { color: transparent; text-shadow: none; }
  #intro-layer.ghost .i-rule { visibility: hidden; }
  #intro-layer.ghost .i-copy { background: transparent; box-shadow: none; }
  #intro-layer.ghost .i-ico { opacity: 0; }
  #intro-layer.hidden { visibility: hidden; }
  #intro .burned { pointer-events: none; }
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
    <span class="i-rule" style="left:${W / 2 + DIV.x}px" aria-hidden="true"></span>
    <p class="i-p i-p1">${P1}</p>
    <p class="i-p i-p2">${P2}</p>
    <a class="i-me" href="${ABOUT}" aria-label="About ${NAME}"></a>
    <button class="i-copy" type="button"><span class="i-label" aria-live="polite">${COPY}</span><span class="i-ico" aria-hidden="true">${iconImg('paperclip')}</span></button>
    <nav class="i-links" aria-label="Elsewhere">${LINKS.map(link).join('')}</nav>
  </div>`;
  document.body.appendChild(layer);
  const block = layer.querySelector('#intro');
  const $ = (s) => block.querySelector(s);
  const label = $('.i-label');

  // ---------------------------------------------------------------- state
  const canvas = document.createElement('canvas');
  const inkCanvas = document.createElement('canvas');   // the same without shadows: the text flat on the wall
  let flat = false;                            // drawing inkCanvas
  const front = { R: 1 };                      // the reveal's reach: 95% of the ink lies this close to the centre (CSS px)
  const box = { x: 0, y: 0, w: 1, h: 1 };     // the canvas on screen at wall scale 1 (CSS px, from the top left)
  let pr = 1, scale = 1, vw = 0, vh = 0, ready = false, redrawn = () => {}, copiedTimer = 0;
  const metalCanvas = document.createElement('canvas');
  let metalDirty = true;
  let carve = null;                            // the label being carved: { a, b (label canvases), t0, out, ink }
  const pieces = [...block.querySelectorAll('h1, p, .i-me, .i-copy, .i-links > *')];
  let pieceBox = null;                         // each piece's box relative to the block (CSS px, unscaled)
  let TOP = {}, H = 0;                         // the items' tops and the block's height (flow)

  function flow() {                            // the items top to bottom, Figma's gaps between them
    const t = { name: 0 };
    t.role = t.name + LINE + GAP.role;
    t.divider = t.role + LINE + GAP.divider;   // the rules' top
    t.p1 = t.divider + DIV.rule[1] + GAP.p1;
    const ht = (sel) => $(sel).getBoundingClientRect().height / scale;   // exact (offsetHeight rounds)
    t.p2 = t.p1 + ht('.i-p1') + GAP.p2;
    t.column = t.p2 + ht('.i-p2') + GAP.column;
    t.row = t.column + PILL.h + GAP.row;
    H = t.row + ROW.h;
    TOP = t;
    const top = (sel, y) => { for (const el of block.querySelectorAll(sel)) el.style.top = y + 'px'; };
    top('.i-name', t.name); top('.i-role', t.role); top('.i-rule', t.divider);
    top('.i-p1', t.p1); top('.i-p2', t.p2); top('.i-copy', t.column); top('.i-links', t.row);
    block.style.height = H + 'px';
    // the About link over the underlined word (after the paragraphs have their tops)
    const p1 = $('.i-p1'), node = p1.firstChild, at = node.data.indexOf(UNDERLINE), me = $('.i-me');
    if (at >= 0) {
      const range = document.createRange(); range.setStart(node, at); range.setEnd(node, at + UNDERLINE.length);
      const w = range.getBoundingClientRect(), b = block.getBoundingClientRect();
      Object.assign(me.style, { left: (w.left - b.left) / scale + 'px', top: (w.top - b.top) / scale + 'px', width: w.width / scale - TRACK + 'px', height: w.height / scale + 'px' });
    } else me.hidden = true;
  }

  function layout(w, h, pixelRatio) {          // the block's place: centred, on whole device pixels
    vw = w; vh = h;
    flow();
    const prChanged = pixelRatio !== pr; pr = pixelRatio;
    const left = Math.round(((vw - W) / 2) * pr) / pr, top = Math.round((vh / 2 - H / 2) * pr) / pr;
    block.style.left = left + 'px'; block.style.top = top + 'px'; pieceBox = null;
    const cw = Math.ceil((W + 2 * PAD) * pr), ch = Math.ceil((H + 2 * PAD) * pr);
    Object.assign(box, { x: left - PAD, y: top - PAD, w: cw / pr, h: ch / pr });
    metalDirty = true;
    if (prChanged || canvas.width !== cw || canvas.height !== ch) {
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
    const words = [...s.matchAll(/\S+/g)];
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
    flat = true; paint(inkCanvas); flat = false; paint(canvas);
    if (metalDirty) paintMetal();
    reach();
    redrawn();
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
      o[i] = r[i + 3]; o[i + 1] = gg[i + 3]; o[i + 2] = t[i + 3] > 127 ? 255 : ICON_METAL && ic[i + 3] > 127 ? 128 : 0; o[i + 3] = 255;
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
    return inR(pill, pill.h / 2) || (ICON_METAL && icons.some((r) => inR(r, 1)));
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
  function composeCarve(t) {                   // the label region: old sinking, new rising, per pixel
    const { T, rw, rh, x0, y0 } = carve, ease = (u) => 1 - (1 - u) * (1 - u) * (1 - u);
    for (let k = 0; k < 2; k++) {
      const A = carve.a[k], B = carve.b[k], g = carve.out[k].getContext('2d'), img = g.createImageData(rw, rh), o = img.data;
      for (let i = 0, p = 0; p < T.length; p++, i += 4) {
        const uo = Math.min(1, Math.max(0, (t - T[p]) / CARVE.ramp)), un = ease(Math.min(1, Math.max(0, (t - T[p] - CARVE.lag) / CARVE.ramp)));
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
  function paint(cv) {
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(pr, 0, 0, pr, PAD * pr, PAD * pr);
    g.font = '400 ' + SIZE + 'px ' + FAMILY; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const b = block.getBoundingClientRect();

    text(g, $('.i-name'), SH.name, INK, TRACK);
    text(g, $('.i-role'), SH.name, ROLE_INK, TRACK);

    // divider: one thin line
    const [rw, rh] = DIV.rule;
    plate(g, rrect(W / 2 + DIV.x, TOP.divider, rw, rh, rh / 2), RULE_FILL, SH.ruleDrop, SH.ruleIn);

    text(g, $('.i-p1'), SH.para, INK, TRACK);
    underline(g, $('.i-p1'), UNDERLINE);
    text(g, $('.i-p2'), SH.para, INK, TRACK);

    // Copy Email: the raised tablet, its label and the paperclip
    const pill = rel($('.i-copy').getBoundingClientRect(), b);
    plate(g, rrect(pill.x, pill.y, pill.w, pill.h, pill.h / 2), PILL_FILL, SH.pillDrop, SH.pillIn);
    if (carve) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(carve.out[flat ? 1 : 0], 0, 0); g.restore(); }
    else text(g, label, SH.name, INK, TRACK);
    for (const img of block.querySelectorAll('.i-ico img')) {
      const file = img.src.split('/').pop().slice(0, -4), r = rel(img.getBoundingClientRect(), b), im = imgs[file];
      if (!im) continue;
      if (file !== 'github-fill') { g.drawImage(im, r.x, r.y, r.w, r.h); continue; }
      const m = imgs['github-mask'];                         // the GitHub mark is shown through its mask
      const o = document.createElement('canvas'); o.width = Math.ceil(16 * pr); o.height = Math.ceil(16 * pr);
      const og = o.getContext('2d'); og.scale(pr, pr);
      const cell = rel(img.parentElement.parentElement.getBoundingClientRect(), b);   // the icon box
      og.drawImage(im, r.x - cell.x, r.y - cell.y, r.w, r.h);
      if (m) { og.globalCompositeOperation = 'destination-in';
        og.drawImage(m, (IC - ICON.github.w) / 2, (IC - ICON.github.h) / 2, ICON.github.mask.w + 1, ICON.github.mask.h); }
      g.drawImage(o, cell.x, cell.y, o.width / pr, o.height / pr);
    }
  }

  // ---------------------------------------------------------------- Copy Email
  // the label is carved to Copied and back even without an address (the preview); the clipboard only with one
  $('.i-copy').addEventListener('click', () => {
    const email = INTRO_CONTACT.email;
    const done = () => {
      if (label.textContent !== COPIED) relabel(COPIED);
      clearTimeout(copiedTimer);
      copiedTimer = setTimeout(() => relabel(COPY), COPIED_MS);
    };
    if (email && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(email).then(done, () => {});
    else if (!email) done();
  });

  // ready once the font and the icons are in (nothing is drawn with a fallback font)
  const loaded = Promise.all([
    document.fonts.load('400 ' + SIZE + 'px ' + FAMILY).then(() => document.fonts.ready),
    ...['paperclip', 'github-fill', 'github-mask', 'linkedin', 'x', 'dribbble'].map(loadImg),
  ]).then(() => { ready = true; if (vw) layout(vw, vh, pr); draw(); return api; });

  const api = {
    el: layer, canvas, inkCanvas, metalCanvas, box, front, loaded, contact: INTRO_CONTACT, hitMetal,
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

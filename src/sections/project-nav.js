// Section part: the floating project nav (scroll 10). A long stone plaque, top centre, with two links:
// "Selected Project" and "Recent Work". Greek and a little classic, after fahmi's references (a long plaque with
// pointed tips, a small ornament on the top edge, a star between the two labels, a glow on hover), made in our
// materials: light stone a touch lighter than the wall, lit from the top left like the wall's key light, frame
// lines in the hero's neutral silver-pewter metal (no gold), a soft shadow so it floats.
//
// It drops in from the top once the burn has finished (show(true)) and rises back out when the page scrolls back
// into the burn; no fade. Hover: a soft white light breathes along the inner top and bottom edges of the hovered
// half and the frame there catches a highlight (a 1 s loop, only while hovered). The section in view keeps its
// half softly lit (setActive) and carries aria-current. Everything is SVG and CSS; nothing animates at rest.
// Reduced motion: it appears and goes at once, and the hover light holds still instead of breathing.

const W = 560, H = 80, CX = 280, CY = 42;   // the plaque's drawing box; the labels sit in its two halves
const LEFT = [68, 272], RIGHT = [288, 492];  // the halves' x ranges (inside the inner border)

// the 8-point star between the labels
function star(cx, cy, r, ri) {
  let d = '';
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2, q = i % 2 ? ri : r;
    d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(2) + ' ' + (cy + q * Math.sin(a)).toFixed(2);
  }
  return d + 'Z';
}
// the palmette (anthemion) on the top edge: seven petals fanned from the edge's centre, and a small base
function palmette(cx, base) {
  let s = '';
  for (let i = -3; i <= 3; i++) {
    const a = i * 22, len = i === 0 ? 6.4 : 5.6 - Math.abs(i) * 0.5;
    s += `<ellipse cx="${cx}" cy="${base - len}" rx="1.35" ry="${len}" transform="rotate(${a} ${cx} ${base})" />`;
  }
  return s + `<path d="M${cx - 4.5} ${base} Q${cx} ${base - 3.2} ${cx + 4.5} ${base}Z" />`;
}

const OUTER = 'M30 42 L62 16 L498 16 L530 42 L498 68 L62 68 Z';
const INNER = 'M42 42 L68 21 L492 21 L518 42 L492 63 L68 63 Z';

const SVG = `
<svg class="pn-plaque" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="pn-stone" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" style="stop-color: var(--pn-stone-hi)" />
      <stop offset="1" style="stop-color: var(--pn-stone-lo)" />
    </linearGradient>
    <linearGradient id="pn-silver" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b9bdc2" /><stop offset="0.45" stop-color="#8b9096" /><stop offset="1" stop-color="#6d7278" />
    </linearGradient>
    <linearGradient id="pn-silver-hi" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" /><stop offset="0.42" stop-color="#eef0f2" /><stop offset="0.58" stop-color="#5f646a" /><stop offset="1" stop-color="#c9cdd1" />
    </linearGradient>
    <pattern id="pn-key" width="10" height="5" patternUnits="userSpaceOnUse">
      <path d="M0 4.7 H10 M1 4.7 V0.4 H8.6 V3.3 H3.6 V1.9 H6.2" fill="none" stroke="#8b9096" stroke-width="0.55" />
    </pattern>
    <filter id="pn-blur" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="2" /></filter>
    <clipPath id="pn-left"><rect x="0" y="0" width="${CX}" height="${H}" /></clipPath>
    <clipPath id="pn-right"><rect x="${CX}" y="0" width="${W - CX}" height="${H}" /></clipPath>
  </defs>
  <!-- the diamond tips and their stems -->
  <g class="pn-metal-fill">
    <path d="M4 42 L15 35.5 L26 42 L15 48.5 Z" /><path d="M534 42 L545 35.5 L556 42 L545 48.5 Z" />
  </g>
  <path class="pn-line" d="M26 42 H30 M530 42 H534" />
  <!-- the plaque: raised stone, lit from the top left (a light edge up-left, a shadow edge down-right) -->
  <path d="${OUTER}" fill="none" stroke="rgba(255,255,255,0.95)" stroke-width="1.4" transform="translate(-0.8 -0.8)" />
  <path d="${OUTER}" fill="none" stroke="rgba(40,36,30,0.22)" stroke-width="1.4" transform="translate(0.8 0.9)" />
  <path d="${OUTER}" fill="url(#pn-stone)" />
  <!-- the double border in silver-pewter -->
  <path class="pn-line" d="${OUTER}" />
  <path class="pn-line pn-thin" d="${INNER}" />
  <!-- the meander band, very faint, inside the border -->
  <rect x="96" y="24.5" width="368" height="5" fill="url(#pn-key)" opacity="0.38" />
  <rect x="96" y="54.5" width="368" height="5" fill="url(#pn-key)" opacity="0.38" transform="rotate(180 280 57)" />
  <!-- the light: per half, a highlight on the frame and a soft light along the inner top and bottom edges -->
  <g class="pn-light pn-light-sel" clip-path="url(#pn-left)">
    <path class="pn-hi" d="${OUTER}" /><path class="pn-hi pn-thin" d="${INNER}" />
    <path class="pn-shade" d="M${LEFT[0] + 6} 23.6 H${LEFT[1] - 4} M${LEFT[0] + 6} 60.4 H${LEFT[1] - 4}" />
    <path class="pn-glow" d="M${LEFT[0] + 6} 23 H${LEFT[1] - 4} M${LEFT[0] + 6} 61 H${LEFT[1] - 4}" filter="url(#pn-blur)" />
    <path class="pn-core" d="M${LEFT[0] + 6} 22.4 H${LEFT[1] - 4} M${LEFT[0] + 6} 61.6 H${LEFT[1] - 4}" />
  </g>
  <g class="pn-light pn-light-rec" clip-path="url(#pn-right)">
    <path class="pn-hi" d="${OUTER}" /><path class="pn-hi pn-thin" d="${INNER}" />
    <path class="pn-shade" d="M${RIGHT[0] + 4} 23.6 H${RIGHT[1] - 6} M${RIGHT[0] + 4} 60.4 H${RIGHT[1] - 6}" />
    <path class="pn-glow" d="M${RIGHT[0] + 4} 23 H${RIGHT[1] - 6} M${RIGHT[0] + 4} 61 H${RIGHT[1] - 6}" filter="url(#pn-blur)" />
    <path class="pn-core" d="M${RIGHT[0] + 4} 22.4 H${RIGHT[1] - 6} M${RIGHT[0] + 4} 61.6 H${RIGHT[1] - 6}" />
  </g>
  <!-- the ornaments: the palmette on the top edge, a small diamond on the bottom edge, the star between the labels -->
  <g class="pn-metal-fill">${palmette(CX, 16)}</g>
  <path class="pn-metal-fill" d="M${CX - 5} 68 L${CX} 64.6 L${CX + 5} 68 L${CX} 71.4 Z" />
  <path class="pn-metal-fill" d="${star(CX, CY, 5.2, 1.7)}" />
</svg>`;

const CSS = `
  @font-face { font-family: 'Geist'; src: url(/intro/fonts/Geist-Regular.woff2) format('woff2'); font-weight: 400; font-style: normal; font-display: block; }
  .pn-wrap { position: fixed; top: 24px; left: 0; right: 0; z-index: 4; display: flex; justify-content: center; pointer-events: none;
    transform: translateY(calc(-100% - 64px)); transition: transform 0.45s cubic-bezier(0.22, 0.8, 0.24, 1); }
  .pn-wrap.pn-on { transform: none; }
  .pn { position: relative; width: 520px; aspect-ratio: ${W} / ${H}; pointer-events: auto;
    --pn-stone-hi: rgb(239, 238, 238); --pn-stone-lo: rgb(224, 222, 223); }
  .pn-plaque { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible;
    filter: drop-shadow(0 8px 14px rgba(40, 36, 30, 0.16)) drop-shadow(0 1px 2px rgba(40, 36, 30, 0.12)); }
  .pn-line { fill: none; stroke: url(#pn-silver); stroke-width: 1.1; }
  .pn-thin { stroke-width: 0.8; }
  .pn-metal-fill, .pn-metal-fill * { fill: url(#pn-silver); }
  .pn-hi { fill: none; stroke: url(#pn-silver-hi); stroke-width: 1.6; }
  .pn-shade { fill: none; stroke: rgba(95, 100, 106, 0.45); stroke-width: 1.2; }
  .pn-glow { fill: none; stroke: #ffffff; stroke-width: 5.5; stroke-linecap: round; }
  .pn-core { fill: none; stroke: #ffffff; stroke-width: 1.3; stroke-linecap: round; }
  .pn-light { opacity: 0; }
  .pn[data-active="selected"] .pn-light-sel, .pn[data-active="recent"] .pn-light-rec { opacity: 0.6; }
  .pn:has(.pn-sel:hover) .pn-light-sel, .pn:has(.pn-rec:hover) .pn-light-rec { animation: pn-breathe 1s ease-in-out infinite; }
  @keyframes pn-breathe { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
  .pn a { position: absolute; top: ${(21 / H) * 100}%; height: ${(42 / H) * 100}%; display: flex; align-items: center; justify-content: center;
    font: 400 12px/1 'Geist', system-ui, sans-serif; letter-spacing: 0.06em; color: #1d1b18; text-decoration: none; border-radius: 6px;
    -webkit-tap-highlight-color: transparent; }
  .pn .pn-sel { left: ${(LEFT[0] / W) * 100}%; width: ${((LEFT[1] - LEFT[0]) / W) * 100}%; }
  .pn .pn-rec { left: ${(RIGHT[0] / W) * 100}%; width: ${((RIGHT[1] - RIGHT[0]) / W) * 100}%; }
  .pn a[aria-current="true"], .pn a:hover { text-shadow: 0 0 6px rgba(255, 255, 255, 0.95), 0 0 1px #ffffff; }
  .pn a:focus-visible { outline: 1px solid #6b6862; outline-offset: -3px; }
  @media (max-width: 699px) {
    .pn-wrap { top: 14px; }
    .pn { width: min(92vw, 380px); }
    .pn a { font-size: 11px; letter-spacing: 0.03em; }
  }
  @media (prefers-reduced-motion: reduce) {
    .pn-wrap { transition: none; }
    .pn:has(.pn-sel:hover) .pn-light-sel, .pn:has(.pn-rec:hover) .pn-light-rec { animation: none; opacity: 0.85; }
  }
`;

// labels and targets: { selected: [label, id], recent: [label, id] }; onGo(key) scrolls to that section
export function createProjectNav({ labels, onGo }) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  const wrap = document.createElement('div');
  wrap.className = 'pn-wrap';
  wrap.innerHTML = `<nav class="pn" aria-label="Projects" data-active="selected">${SVG}
    <a class="pn-sel" href="#${labels.selected[1]}" aria-current="true">${labels.selected[0]}</a>
    <a class="pn-rec" href="#${labels.recent[1]}">${labels.recent[0]}</a></nav>`;
  document.body.appendChild(wrap);
  const nav = wrap.querySelector('.pn'), links = { selected: nav.querySelector('.pn-sel'), recent: nav.querySelector('.pn-rec') };
  for (const key of ['selected', 'recent']) {
    links[key].addEventListener('click', (e) => { e.preventDefault(); onGo(key); });
  }
  let on = null, active = 'selected';
  function show(v) {
    if (v === on) return;
    on = v;
    wrap.classList.toggle('pn-on', v);
    nav.inert = !v;                     // not focusable while it is out of sight
  }
  show(false);
  return {
    el: wrap,
    show,
    setActive(key) {
      if (key === active) return;
      active = key;
      nav.dataset.active = key;
      for (const k of ['selected', 'recent']) {
        if (k === key) links[k].setAttribute('aria-current', 'true'); else links[k].removeAttribute('aria-current');
      }
    },
    setColour(rgb) {                    // the plaque: a touch lighter than the wall at the top left, the wall itself at the bottom right
      const hi = rgb.map((v) => Math.min(255, Math.round(v + (255 - v) * 0.3)));
      nav.style.setProperty('--pn-stone-hi', 'rgb(' + hi.join(',') + ')');
      nav.style.setProperty('--pn-stone-lo', 'rgb(' + rgb.map((v) => Math.round(v * 0.965)).join(',') + ')');
    },
  };
}

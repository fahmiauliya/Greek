// Section part: the project nav for the dark room (scroll 11). Since Nov 29 (fahmi): the stone tab from his Figma
// (set 569:1026, polished, 328 x 36): a slot carved into the room's stone; the selected tab is a raised stone block in
// it, the other the empty slot with its label engraved (stoneArt, STONE_CSS, below). Everything is SVG and CSS;
// labels are GFS Neohellenic 12 px, uppercased, their ink centred on each tab (centreLabels).
//
// It is a tablist: "Selected Project" and "Recent Work" are tabs (links to #selected-project / #recent-work,
// aria-selected, roving tabindex, arrow keys / Home / End). The other tab: hover shows its stone, dim; pressing pushes
// it into the slot; switching cross-fades (0.16 s). Nothing moves.
// Motion: once the burn has cleared the window the nav comes in with the site's blotch appear (core/blotch-reveal.js),
// as every text block; it lives under the burn: scrolling back up, the wall closes over it. Reduced motion: an
// instant reveal, no cross-fade.
// (The silver v3 plaque's helpers below stay for plaqueBarArt, still exported.)

// ---- v3 tab plaque (Figma "Tab button · plaque v3", set 149:6) ----
// SVG units: 740 x 110 viewBox drawn at 407 x 60.5 CSS px (1 unit = 0.55 px).
// Tab keys: index 0 = left tab, index 1 = right tab.
import { blotchAt, blotchInk, MASK2D } from '../core/blotch-reveal.js';
const PW = 740, PH = 110, POY = 24, PTC = [196, 544];
const SW = 1.3636;            // 0.75 px hairline at 407 px wide
const LEAD = '#0b0b0c';
const pf = v => Math.round(v * 100) / 100;
const pmap = (d, m) => d.replace(/(-?\d+\.?\d*)[ ,](-?\d+\.?\d*)/g, (_, x, y) => { const q = m(+x, +y); return pf(q[0]) + ' ' + pf(q[1]); });
const pMX = (x, y) => [PW - x, y];
const pboth = d => d + pmap(d, pMX);
const pB = d => pmap(d, (x, y) => [x, y + POY]);
const pside = (d, i) => (i === 0 ? d : pmap(d, pMX));
function prng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function prr(x, y, w, h) { return `M${pf(x)} ${pf(y)}L${pf(x + w)} ${pf(y)}L${pf(x + w)} ${pf(y + h)}L${pf(x)} ${pf(y + h)}Z`; }
function pcircle(cx, cy, r) { const k = .5523 * r; return `M${pf(cx - r)} ${pf(cy)}C${pf(cx - r)} ${pf(cy - k)} ${pf(cx - k)} ${pf(cy - r)} ${pf(cx)} ${pf(cy - r)}C${pf(cx + k)} ${pf(cy - r)} ${pf(cx + r)} ${pf(cy - k)} ${pf(cx + r)} ${pf(cy)}C${pf(cx + r)} ${pf(cy + k)} ${pf(cx + k)} ${pf(cy + r)} ${pf(cx)} ${pf(cy + r)}C${pf(cx - k)} ${pf(cy + r)} ${pf(cx - r)} ${pf(cy + k)} ${pf(cx - r)} ${pf(cy)}Z`; }
function pdia(x, y, rx, ry) { ry = ry || rx; return `M${pf(x)} ${pf(y - ry)}L${pf(x + rx)} ${pf(y)}L${pf(x)} ${pf(y + ry)}L${pf(x - rx)} ${pf(y)}Z`; }
function pstar4(x, y, r, w) { return `M${pf(x)} ${pf(y - r)}C${pf(x + w * .6)} ${pf(y - w * 1.6)} ${pf(x + w * 1.6)} ${pf(y - w * .6)} ${pf(x + r)} ${pf(y)}C${pf(x + w * 1.6)} ${pf(y + w * .6)} ${pf(x + w * .6)} ${pf(y + w * 1.6)} ${pf(x)} ${pf(y + r)}C${pf(x - w * .6)} ${pf(y + w * 1.6)} ${pf(x - w * 1.6)} ${pf(y + w * .6)} ${pf(x - r)} ${pf(y)}C${pf(x - w * 1.6)} ${pf(y - w * .6)} ${pf(x - w * .6)} ${pf(y - w * 1.6)} ${pf(x)} ${pf(y - r)}Z`; }
const pp = (d, a) => `<path d="${d}" ${a || ''}/>`;
function pgem(x, y, rx, ry) {
  const c = ['#f4f5f6', '#b9bbbe', '#55575b', '#8e9094'];
  const fac = [[x - rx, y, x, y - ry], [x, y - ry, x + rx, y], [x + rx, y, x, y + ry], [x, y + ry, x - rx, y]];
  return fac.map((q, i) => pp(pB(`M${pf(q[0])} ${pf(q[1])}L${pf(q[2])} ${pf(q[3])}L${pf(x)} ${pf(y)}Z`), `fill="${c[i]}"`)).join('') +
    pp(pB(pdia(x, y, rx * .38, ry * .38)), 'fill="#fff" fill-opacity=".35"') +
    pp(pB(pdia(x, y, rx, ry)), `stroke="${LEAD}" stroke-width="1.1" stroke-linejoin="round"`);
}
function pspeckles(seed, n, x0, y0, w, h) {
  const r = prng(seed); let L = '', D = '';
  for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h, s = .3 + r() * .8; (r() < .5 ? (L += pdia(x, y, s)) : (D += pdia(x, y, s))); }
  return pp(pB(L), 'fill="#fff" fill-opacity=".06"') + pp(pB(D), 'fill="#000" fill-opacity=".12"');
}
const plg = (id, stops, h) => `<linearGradient id="${id}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}">` +
  stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] !== undefined ? ` stop-opacity="${s[2]}"` : ''}/>`).join('') + '</linearGradient>';

// keys = ['selected', 'recent']; starX = distance (units) from tab centre to each label star.

// The same plaque with one long panel (the project detail's bar: back, the name, close): the frame, the smoky panel
// lit, the engraved inner border, two short engraved rules setting off the end buttons
// (at x 92 and 648), no divider gem. Its own ids (prefix `pre`), so it can sit beside the tab plaque.
export function plaqueBarArt(pre = 'gb') {
  const OUTER = 'M6 32L36 2L704 2L734 32L704 62L36 62Z';
  const BED = 'M2 32L36 -2L704 -2L738 32L704 66L36 66Z';
  const PANEL = 'M17 32L40 9L700 9L723 32L700 55L40 55Z';
  const IN = 'M30 32L46 16L694 16L710 32L694 48L46 48Z';
  const svg = `<svg class="gn-art" viewBox="0 0 ${PW} ${PH}" fill="none" aria-hidden="true" focusable="false"><defs>` +
    plg('gn-silver', [[0, '#f6f7f8'], [.35, '#bfc1c5'], [.6, '#74777b'], [.85, '#3b3d41'], [1, '#7e8186']]) +
    plg('gn-bead', [[0, '#ffffff'], [.45, '#a3a6aa'], [1, '#2c2d30']]) +
    plg('gn-smoke', [[0, '#606266'], [.55, '#3f4144'], [1, '#4b4d50']]) +
    plg('gn-shadetop', [[0, '#000', .38], [1, '#000', 0]]) +
    plg('gn-lift', [[0, '#fff', .16], [.5, '#fff', .05], [1, '#fff', .1]]) +
    `<clipPath id="gn-panel"><path d="${pB(PANEL)}"/></clipPath>` +
    `<filter id="gn-bed" x="-15%" y="-150%" width="130%" height="400%">` +
      `<feGaussianBlur in="SourceAlpha" stdDeviation="16" result="b1"/><feOffset in="b1" dy="8" result="o1"/>` +
      `<feFlood flood-color="#000" flood-opacity=".30"/><feComposite in2="o1" operator="in" result="s1"/>` +
      `<feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b2"/><feOffset in="b2" dy="2" result="o2"/>` +
      `<feFlood flood-color="#000" flood-opacity=".25"/><feComposite in2="o2" operator="in" result="s2"/>` +
      `<feMerge><feMergeNode in="s1"/><feMergeNode in="s2"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` +
    `<filter id="gn-sheen" x="-5%" y="-200%" width="110%" height="500%"><feGaussianBlur stdDeviation="3"/></filter>` +
    '</defs>' +
    pp(pB(BED), `fill="${LEAD}" filter="url(#gn-bed)"`) +
    pp(pB(OUTER + PANEL), 'fill="url(#gn-silver)" fill-rule="evenodd"') +
    pp(pB(pboth('M6 32L17 32L40 55L36 62Z')), 'fill="#000" fill-opacity=".28"') +
    pp(pB(pboth('M6 32L17 32L40 9L36 2Z')), 'fill="#fff" fill-opacity=".22"') +
    pp(pB('M6.8 32L36.3 2.7L703.7 2.7L733.2 32'), `stroke="#fff" stroke-opacity=".6" stroke-width="${SW}" stroke-linejoin="round"`) +
    pp(pB(OUTER + PANEL), `stroke="${LEAD}" stroke-width="${SW}" stroke-linejoin="round"`) +
    `<g clip-path="url(#gn-panel)">` +
      pp(pB(PANEL), 'fill="url(#gn-smoke)"') + pp(pB(PANEL), 'fill="url(#gn-lift)"') +
      pp(pB(prr(17, 9, 706, 11)), 'fill="url(#gn-shadetop)"') +
      pp(pB('M48 12L692 12L684 19L56 19Z'), 'fill="#fff" fill-opacity=".09" filter="url(#gn-sheen)"') +
      pspeckles(41, 760, 17, 9, 706, 46) +
    '</g>' +
    pp(pmap(pB(IN), (x, y) => [x, y + .9]), `stroke="#000" stroke-opacity=".55" stroke-width="${SW}" stroke-linejoin="round"`) +
    pp(pB(IN), `stroke="#d9dbde" stroke-opacity=".9" stroke-width="${SW}" stroke-linejoin="round"`) +
    pp(pB('M92 20L92 44M648 20L648 44'), `stroke="#000" stroke-opacity=".55" stroke-width="1.4"`) +
    pp(pB('M93.2 20L93.2 44M649.2 20L649.2 44'), `stroke="#fff" stroke-opacity=".14" stroke-width="${SW}"`) +
    '</svg>';
  return svg.replace(/gn-(silver|bead|smoke|shadetop|lift|panel|bed|sheen)\b/g, `${pre}-$1`);
}

// Centre each label's ink (not its em box) on the tab centre, like Figma v3.
// Ink size comes from canvas metrics; the baseline comes from the real layout (a 0x0 probe on the baseline).
async function centreLabels(nav) {
  try { await document.fonts.load("12px 'GFS Neohellenic'"); } catch (e) {}
  const ctx = document.createElement('canvas').getContext('2d');
  nav.querySelectorAll('.gn-tabs .gn-tab span').forEach(span => {
    span.style.setProperty('--gn-dx', '0px');
    span.style.setProperty('--gn-dy', '0px');
    const cs = getComputedStyle(span);
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = cs.letterSpacing;
    const m = ctx.measureText(span.textContent.toUpperCase());
    const probe = document.createElement('i');
    probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    span.appendChild(probe);
    const baseY = probe.getBoundingClientRect().top;
    probe.remove();
    const r = span.getBoundingClientRect();
    const inkMidX = r.left + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
    const inkMidY = baseY - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    span.style.setProperty('--gn-dx', (r.left + r.width / 2 - inkMidX).toFixed(2) + 'px');
    span.style.setProperty('--gn-dy', (r.top + r.height / 2 - inkMidY).toFixed(2) + 'px');
  });
}


// ---- the nav's motion (scroll 11): rise reveal, cursor light, tab-switch wipe, hover draw-out ----
// All of it runs only while something changes, then stops its rAF; nothing moves at rest.
//
// The reveal is the home page's own: the nav rises out of the room's stone the way the intro text rises out of
// the white wall (composite9.frag.glsl, textRise; the intro's tools/make_reveal_times2.py): a wavy liquid front
// blooms out from the centre gem (0.5 s to cross the plaque, the same domain-warped lobes and radial smears), and
// behind it each pixel rises over 0.25 s, ease-out cubic. Here the front is normalised to the plaque's long shape
// so it reaches both tips together, and "rising" is the nav's own look (art, labels, shadow) coming up per pixel
// through a mask on the nav's box, while the shadow lengthens from flat (dy 0) to its resting offsets. At the end
// the mask is removed: the nav is then drawn exactly as at rest.

const DIV = 370;                             // the divider
const PANEL_X = { selected: [17, 367], recent: [373, 723] };
const WIPE = 0.3;
const SILVER = '#eceef1';                    // the wipe's light and glints: neutral silver-white
const GEM = [370, 56], HALF = [364, 30];     // the centre gem and the plaque's half-extent (tip, rim), SVG units
const SPREAD = 0.5, RAMP = 0.25;             // (the old front's: riseStart, kept for reference)
const NAV_T = 1.0;                           // s: the blotch appear, as the page's text blocks (a little quicker: the nav is small)
const PAD = { x: 40, top: 40, bottom: 60 };  // the mask's margin around the nav's box (CSS px): room for the shadow
const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
const RM = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// burn7-noise.glsl's gradient noise (bh2 / bgn), in JS, so the front has the same character as on the wall
const fract = (v) => v - Math.floor(v);
function bh2(x, y) {
  const a = x * 127.1 + y * 311.7, b = x * 269.5 + y * 183.3;
  return [-1 + 2 * fract(Math.sin(a) * 43758.5453123), -1 + 2 * fract(Math.sin(b) * 43758.5453123)];
}
function bgn(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const g = (cx, cy) => { const h = bh2(ix + cx, iy + cy); return h[0] * (fx - cx) + h[1] * (fy - cy); };
  const a = g(0, 0), b = g(1, 0), c = g(0, 1), d = g(1, 1);
  return (a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uy;
}
// textRise's start time for a point (CSS px); centre and half-extents in CSS px; s = CSS px per px of the 3840 frame
function riseStart(px, py, cx, cy, rx, ry, s) {
  const nx = (px - cx) / rx, ny = (py - cy) / ry;
  const r = Math.min(Math.hypot(nx, ny), 1.35);
  const f0 = px / s, f1 = py / s;
  const w0 = 110 * bgn(f0 / 440 + 12.3, f1 / 440 + 4.1) * 3.2, w1 = 110 * bgn(f0 / 440 + 1.7, f1 / 440 + 13.9) * 3.2;
  const liquid = Math.min(Math.max(bgn((f0 + w0) / 300 + 5.5, (f1 + w1) / 300 + 2.2) * 3.2, -3), 3);
  const a = Math.atan2(ny, nx);
  const polar = (0.83 * Math.cos(3 * a + 1.9) + 0.48 * Math.cos(4 * a + 4.4) + 0.37 * Math.cos(5 * a + 0.7)
               + 0.40 * Math.cos(6 * a + 2.8) + 0.25 * Math.cos(7 * a + 5.6)) / 0.80;
  return Math.max(SPREAD * (r + 0.22 * liquid * clamp01(r * 3) + 0.10 * polar * clamp01(r * 2)), 0);
}



// ---- v5 stone tab (fahmi, Nov 29 10:55: Figma "Nav v4 · option C" set 569:1026, polished: 328 x 36) ----
// A slot carved into the room's stone (viewBox 328 x 36). The SELECTED tab is a raised stone block in
// it; the other is the empty slot with its label engraved. Hovering the other shows its stone, dim, lifted a little
// out of the slot; pressing pushes that stone into the slot. Nothing moves: every state is a cross-fade (0.16 s).
// Paths: the Figma vectors in nav coordinates (variant 569:951 after the real-fracture pass, 11:3x: one slab broken in
// two, spalls, a loose shard and corner; tmp/figma-home/nav/paths5c.json). The art spills ~5 px out of the box (rim chips, wall cracks, crumbs): not clipped.
const STONE5 = {
  slot: 'M1.6 0.3L12.57 0.17L26.62 0.33L35.31 0.28L46.77 0.09L57.06 0.06L72.02 0.35L80.48 0.47L91.38 0.33L105.18 0.11L114.75 0.1L125.81 0.19L135.98 0.38L151.38 0L160.4 0.2L162.9-1L166.8-1.5L170.2-2.9L174.6-3.2L177.4-1.9L179.6-1.7L181.8 0.2L196.03 0.36L202.98 0.41L215.45 0.39L225.79 0.11L241.33 0.04L250.25 0.14L263.61 0.01L270.68 0.2L285.8 0.04L296.31 0.16L308.45 0.18L318.5 0.2L321-1.4L325.5-1.9L328.6-0.4L329.6 2.4L328 5.2L328.09 13.8L327.87 24.75L327.7 33.6L326.4 34.9L314.21 34.72L303.19 34.73L295.11 34.8L281.89 35L272.96 34.75L262.4 34.95L250.38 34.98L239.8 34.79L229 34.88L219.21 34.93L204.75 34.75L196.13 35.01L183.1 34.98L174.97 34.96L163.33 35.02L148.96 34.86L138.51 34.95L127.64 34.79L119.01 34.98L107.34 34.68L95.88 34.71L87.15 34.83L73.46 34.77L64.2 34.9L62.2 36.2L57.2 36.7L53.4 35.9L51.6 34.9L43.86 34.9L31.75 34.87L19.64 34.71L12.87 34.75L1.5 34.8L0.3 33.5L0.13 22.22L0.18 11.55L0.2 1.5L1.6 0.3Z',
  wallCracks: 'M174.6-1.97L175.95-3.02L177.12-4.64L179.33-5.48L181.01-5.8L180.99-6L179.21-6L176.68-5.36L175.17-3.9L173.8-3.23L174.6-1.97ZM329.3 0.98L330.11-0.05L331.23-0.67L331.54-1.73L332.36-2.52L332.24-2.68L331.2-1.98L330.77-1.13L329.6-0.76L328.5 0.22L329.3 0.98Z',
  crumbs: 'M163.3 16.5L161.49 15.7L160.36 18.25L162.51 19.2L163.62 16.71L163.3 16.5ZM172.4 7.22L171.9 7.61L171.22 7.45L170.88 7.19L171.15 6.63L171.53 6.16L172.27 6.59L172.4 7.22ZM327.41 18.45L326.85 18.96L326.04 18.96L325.89 18.15L326.47 17.57L327.3 17.85L327.41 18.45ZM58.28 38.62L57.58 39.49L56.95 39.31L56.48 38.85L56.81 38.07L57.73 37.73L58.25 38.29L58.28 38.62ZM181.28-3.3L180.93-2.71L180.06-3.15L179.9-3.53L180.55-3.9L181.08-3.76L181.28-3.3ZM158.7 32.71L158.27 32.99L157.58 33.12L157.6 32.53L158.01 32.03L158.58 32.19L158.7 32.71Z',
  specks: 'M140.9 6.2L140.4 6.6L140 6.2L140 5.9L140.5 5.8L140.9 6.2ZM159.9 8.2L159.5 8.6L159 8.2L159.2 7.5L159.7 7.7L159.9 8.2ZM286.2 25.4L285.9 25.7L285.6 25.5L285.7 25.1L285.9 25.1L286.2 25.4ZM63 28.7L62.5 29L62 28.9L62 28.4L62.9 28.3L63 28.7ZM163.1 23.1L162.7 23.3L162.4 23L162.3 22.6L162.8 22.6L163.1 23.1ZM22.4 8.4L22.1 8.6L21.8 8.4L21.9 8.2L22.2 8.1L22.4 8.4ZM138.2 18.2L137.4 18.8L137 18.4L137.2 17.9L137.8 17.9L138.2 18.2ZM23.6 12.6L23.4 12.7L23 12.6L23.1 12.3L23.5 12.2L23.6 12.6ZM48.6 10.5L48.3 10.6L47.9 10.5L48 10.2L48.5 10.1L48.6 10.5ZM8.1 26.2L7.7 26.5L7.3 26.4L7.4 25.9L7.8 25.9L8.1 26.2ZM156.7 20.8L156.4 21.1L156.1 20.9L156.2 20.5L156.5 20.5L156.7 20.8ZM87.7 20.6L87.4 20.8L87.1 20.7L87 20.3L87.5 20.3L87.7 20.6ZM231.1 16.7L230.7 17L230.3 16.7L230.5 16.2L230.9 16.2L231.1 16.7ZM192.4 15.5L192.2 15.6L191.9 15.5L191.9 15.3L192.3 15.2L192.4 15.5ZM102.6 19.7L102.3 19.9L102 19.7L102.1 19.4L102.3 19.4L102.6 19.7ZM301.5 8.3L301.1 8.8L300.5 8.5L300.6 7.8L301.2 7.8L301.5 8.3ZM160.8 26.3L160.5 26.6L160.2 26.3L160.2 25.9L160.7 25.9L160.8 26.3ZM125.3 12.3L124.8 12.4L124.3 12.3L124.5 11.8L125.1 11.7L125.3 12.3ZM274.9 15.8L274.6 16L274 15.8L274.3 15.6L274.6 15.5L274.9 15.8ZM185.6 12.8L185.4 13.1L184.8 13L184.9 12.5L185.5 12.5L185.6 12.8ZM124.4 15.8L124.1 15.9L123.8 15.8L123.9 15.4L124.3 15.5L124.4 15.8ZM156.3 21.5L155.9 21.7L155.6 21.6L155.7 21.2L156.3 21.1L156.3 21.5ZM262.5 18.4L262.1 18.7L261.7 18.5L261.7 17.9L262.1 18L262.5 18.4ZM170.4 14.3L170 14.5L169.6 14.4L169.7 13.9L170.1 14L170.4 14.3ZM199.1 20.9L198.7 21L198.4 20.9L198.5 20.5L198.8 20.5L199.1 20.9ZM150.1 7.1L149.9 7.2L149.5 7.1L149.6 6.7L149.9 6.6L150.1 7.1ZM16.6 15.6L16.4 15.9L15.8 15.7L16 15.3L16.5 15.3L16.6 15.6ZM144 11.5L143.7 11.7L143.3 11.5L143.4 11.1L143.9 11L144 11.5ZM202.3 6.5L202 6.8L201.7 6.5L201.8 6.3L202.2 6.2L202.3 6.5ZM264.5 22.7L264.2 23L263.8 22.7L263.9 22.3L264.6 22.3L264.5 22.7ZM194.3 13.3L193.7 13.7L193.4 13.3L193.5 13L194.1 12.9L194.3 13.3ZM172.8 30.8L172.4 31.1L172 31L172.1 30.6L172.6 30.4L172.8 30.8ZM8.5 25.7L8.2 25.9L7.8 25.7L7.8 25.4L8.3 25.5L8.5 25.7ZM16.4 15.7L16.2 15.8L16 15.7L16.1 15.5L16.4 15.4L16.4 15.7ZM265.6 17.4L265.4 17.5L265 17.4L265.1 17.1L265.4 17L265.6 17.4ZM215.5 14.4L215.1 14.7L214.9 14.4L215 14.1L215.4 14.2L215.5 14.4ZM73.8 7.5L73.4 7.9L73 7.6L73.1 7.2L73.6 7.2L73.8 7.5ZM263.5 26L263.2 26.1L263 26L263 25.7L263.4 25.6L263.5 26ZM166.8 30L166.5 30.2L165.9 29.8L166.1 29.5L166.6 29.6L166.8 30ZM265.4 20.8L265.2 20.9L264.8 20.8L264.8 20.3L265.3 20.4L265.4 20.8ZM79.3 5.3L79 5.6L78.5 5.4L78.7 5L79 5.1L79.3 5.3ZM66.7 17.3L66.1 17.5L65.6 17.4L65.7 16.8L66.4 16.9L66.7 17.3ZM249 24.9L248.7 25.2L248.4 24.9L248.5 24.8L248.8 24.7L249 24.9ZM67 25.3L66.5 25.6L66.3 25.4L66.2 25.1L66.9 25L67 25.3ZM178.8 17.4L178.5 17.7L178.3 17.5L178.4 17.2L178.6 17.1L178.8 17.4ZM299.2 11.1L298.8 11.3L298.4 11L298.5 10.6L299 10.7L299.2 11.1Z',
  pecks: 'M135.05 19.19L136.42 16.63M63.27 9.94L64.79 7.06M39.77 11.76L41.28 10.27M67.39 14.66L69.65 11.48M78.9 15.88L79.66 14.2M21.57 24.66L22.45 22.8M136.48 6.51L139.24 2.84M40.59 21.27L42.47 17.94M147.03 13.77L148.89 11.84M30.91 21.33L32.92 17.66M34.03 12.84L36.61 10.09M125.76 14.58L127.93 10.64M97.95 11.68L99.85 9.88M197.82 23.98L199.07 22.6M187.83 15.79L190.61 12.47M267.29 6.68L268.19 4.4M195.88 16.07L197.22 14.25M246.86 22.7L247.57 20.84M265.82 20.81L266.72 19M225.59 19.68L227.74 16.27M170.28 13.38L172.09 10.4M314.12 23.67L316.4 20.26M314.52 9.71L315.74 8.03M271.62 7.35L273.25 4.35M205.69 14.48L207.07 12.41M233.74 10.27L235.36 7.9',
  stoneL: 'M2.99 33.37L11.31 33.11L18.19 33.08L26.42 33.49L35.51 33.08L41.12 33.04L47.91 33.09L56.82 32.99L63.49 33.36L71.72 33.46L80.26 33.51L86.59 33.04L94.99 33.21L96.89 32.01L100.59 31.25L105.39 31.78L107.19 33.18L113.81 33.2L122.42 32.84L130.55 33L138.51 33.22L148.48 32.87L153.45 33.1L154.02 31.48L154.82 28.74L156.67 25.97L157.87 23.84L158.57 22.37L159.22 19.95L159.34 18.77L157.85 17.44L157.54 12.84L161.89 13.55L162.45 12.74L163.69 12.76L165.33 11.82L164.13 11.02L165.12 6.02L166.28 2L157.95 2.02L149.12 2.02L139.87 2.49L133.51 2.14L127.21 2.07L116.84 2.51L109.43 2.4L102.34 2.36L96.15 2.21L87.62 2.44L79.17 2.45L69.2 2.64L63.39 2.35L54.35 2.52L48.76 2.6L37.42 2.34L29.85 2.85L23.76 2.32L14.02 2.64L7.61 2.66L4.31 4.37L2.82 5.87L2.81 16.9L2.9 23.9L2.99 33.37Z',
  pitsL: 'M64.9 25.3L64.3 25.9L63.8 25.6L63.8 25.1L64 24.6L64.7 24.9L64.9 25.3ZM74.2 31.5L73.8 31.9L73.3 31.8L73.2 31.2L73.6 31.1L74.1 31.2L74.2 31.5ZM17.8 27.2L17.3 27.6L16.7 27.5L16.5 26.9L16.8 26.5L17.6 26.5L17.8 27.2ZM141.8 23.2L141.4 23.4L140.7 23.3L140.7 22.8L140.9 22.4L141.5 22.5L141.8 23.2ZM30.6 29.1L30.2 29.7L29.2 29.3L28.9 28.8L29.8 28.2L30.3 28.4L30.6 29.1ZM8.9 7.4L8.6 7.7L8.2 7.5L7.9 7.2L8.4 7L9 6.8L8.9 7.4ZM116 30.3L115.2 30.8L114.7 30.6L114.6 30L114.9 29.3L115.8 29.5L116 30.3ZM44.2 9.5L43.8 10L42.9 9.8L42.7 9L43.3 8.5L44 8.7L44.2 9.5ZM85.8 28.7L85.5 29L85.1 28.9L84.9 28.5L85.4 28.2L85.8 28.5L85.8 28.7ZM105.5 27.3L105.2 27.6L104.9 27.4L104.8 27L105 26.9L105.5 26.9L105.5 27.3ZM152.7 29.4L152.1 29.8L151.7 29.6L151.6 29L152 28.7L152.6 28.8L152.7 29.4ZM131.2 30.6L130.7 31.2L130.3 30.9L130 30.4L130.3 29.9L130.9 30.1L131.2 30.6Z',
  marksL: 'M20.71 26.58L21.75 23.25M6.7 27.17L7.96 25.81M18.81 15.28L20.12 12.22M16.73 29.11L18.29 25.69M10.15 17.12L11.62 14.63M142.22 18.02L145.23 14.97M148.36 29.79L149.42 27.5M150.04 12.2L150.84 9.42M151.86 7.54L153.75 5.74',
  cracksL: 'M143.67 28.44L142.65 26.66L141.02 25.99L140.93 26.17L142.3 26.98L143.09 28.91L145.02 30.74L145.5 32.98L146.73 32.93L145.91 30.24L143.67 28.44ZM32.28 5.58L33.76 6.05L35.66 7.26L35.78 7.1L33.96 5.7L32.75 5.2L32.07 3.08L31.72 2.72L31.51 2.74L30.52 2.8L31.4 3.52L32.28 5.58ZM8.32 20.39L10.02 19.62L12.6 21.02L14.21 18.79L16.37 18.43L16.34 18.23L14 18.47L12.52 20.46L10.15 18.88L8 19.52L5.45 20.36L2.86 20.98L2.87 21.64L2.88 22.29L5.78 21.42L8.32 20.39Z',
  stoneR: 'M160.01 30.26L160.78 33.51L163.85 33.34L172.12 33.71L179.44 33.62L187.22 33.4L195.41 33.43L206.47 33.91L214.49 33.43L220.42 33.96L228.88 33.75L237.23 33.5L243.19 33.87L254.15 33.7L261.46 33.81L268.46 33.7L276.06 34.13L285.17 33.86L291.98 33.79L300.46 33.92L308.2 33.76L315.68 34.09L325 34.04L324.84 24.69L325.21 19.81L325.11 16.76L323.45 16.78L320.7 14.42L319.22 12.63L318.47 11.61L316.24 12.03L313.8 11.45L312.83 10.62L311.58 9.31L310.21 8.13L309.44 6.5L309.42 6.46L308.02 4.04L306.97 3.03L301.2 3.37L293.04 3.07L283.85 2.92L275.48 3.07L271.07 3.24L262.22 2.77L252.98 2.81L244.39 2.76L236.67 3.19L229.71 2.91L227.5 3.8L222.7 4.03L217 3.61L214.61 2.8L205.39 3.07L198.22 2.46L192.57 2.85L182.49 2.68L176.16 2.55L174.5 4.41L172.29 6.01L170.31 5.13L170.22 6.96L169.22 10.11L167.83 11.85L167.91 11.9L167.68 12.03L167.47 12.29L165.82 13.22L165.61 13.22L164.04 14.11L163.94 14.11L163.69 14.47L162.26 15.47L161.56 17.97L161.3 20.39L160.64 22.8L159.93 24.26L158.72 26.39L156.85 29.14L155.96 32.13L158.31 29.66L160.01 30.26ZM324.89 15.71L324.97 12.58L324.97 12.56L325.69 3.74L318.68 3.58L318.65 3.58L309.11 2.56L308.34 2.57L308.94 3.21L308.95 3.23L308.97 3.25L308.98 3.27L310.39 6.04L310.39 6.04L311.07 7.48L312.29 8.54L312.31 8.56L313.56 9.86L314.29 10.49L316.26 10.95L318.78 10.48L318.8 10.48L318.83 10.48L318.85 10.48L318.88 10.49L318.9 10.49L318.93 10.5L318.95 10.51L318.97 10.53L318.99 10.54L319.01 10.56L319.02 10.58L320.05 11.98L321.45 13.68L323.83 15.72L324.89 15.71Z',
  pitsR: 'M193.8 5.9L193.6 6.3L193 6.1L192.9 5.7L193 5.2L193.5 5.3L193.8 5.9ZM257.4 5.7L256.9 6.3L255.9 6.1L255.9 5.2L256.4 5.1L257.3 5L257.4 5.7ZM292.3 15L292 15.4L291.5 15.3L291.2 14.8L291.9 14.4L292.4 14.6L292.3 15ZM249.6 30L248.9 30.4L248.4 30.4L248.5 30L248.7 29.7L249.5 29.7L249.6 30ZM206.1 8.9L205.7 9.2L205.3 9.1L205.1 8.8L205.4 8.5L205.9 8.6L206.1 8.9ZM317.7 19.2L317.4 19.6L317.1 19.5L316.8 19.1L317.3 18.8L317.8 18.9L317.7 19.2ZM213.6 26.2L213.2 26.5L212.6 26.2L212.4 25.9L212.8 25.6L213.6 25.7L213.6 26.2ZM183.9 26L183.5 26.3L183.1 26.1L182.8 25.7L183.2 25.5L183.8 25.6L183.9 26ZM260.5 30.9L260.2 31.1L259.7 31.1L259.6 30.6L260 30.4L260.5 30.3L260.5 30.9ZM305 10.1L304.8 10.3L304.4 10.2L304.3 10L304.6 9.6L304.9 9.7L305 10.1ZM232.1 28.9L231.6 29.4L231.1 29.2L230.7 28.6L231.3 28.1L231.9 28.5L232.1 28.9ZM167.6 27.9L167.1 28.1L166.6 28L166.4 27.6L166.8 27.3L167.3 27.5L167.6 27.9ZM271.7 6.3L271.4 6.7L270.7 6.5L270.5 6.2L270.7 5.5L271.5 5.8L271.7 6.3ZM315.2 5.8L314.9 6L314.4 6L314.3 5.6L314.6 5.5L314.9 5.4L315.2 5.8Z',
  marksR: 'M196.73 14.06L197.89 12.64M190.41 11.96L192.32 10.1M191.48 25.09L192.74 23.44M176.29 19.63L178.72 16.54M165.88 26.36L168.74 23.02M168.96 17.15L170.06 14.85M310 21.56L311.98 18.85M308.33 31.17L309.82 29.46M298.83 31.37L301.41 28.14M318.5 18.37L319.84 16.88',
  cracksR: 'M174.36 14.17L177.95 14.97L180.55 16.75L183.65 16.63L186.07 16.25L186.05 16.05L183.62 16.2L180.77 16.12L178.32 14.15L174.58 13.06L171.54 12.56L168.01 11.62L167.98 11.65L167.83 11.85L167.91 11.9L167.68 12.03L167.58 12.15L167.47 12.29L166.49 12.84L166.49 12.86L171.28 13.9L174.36 14.17ZM182.68 18.91L183.46 19.81L184.6 20.61L184.69 20.49L183.68 19.59L183.02 18.57L181.6 17.31L180.99 16.22L180.32 16.65L181.14 17.75L182.68 18.91ZM308.27 12.91L307.35 15.51L306.86 17.14L307.05 17.21L307.77 15.67L308.87 13.26L310.61 11.28L311.65 9.38L311.58 9.31L310.73 8.58L309.81 10.77L308.27 12.91ZM265.51 30.45L266.97 29.72L268.78 28.32L268.66 28.16L266.76 29.37L265.11 30.01L262.93 32.56L262.66 33.79L263.56 33.78L263.63 32.93L265.51 30.45Z',
};

const S5 = { w: 328, h: 36 };
const rgb5 = (c) => [0, 1, 2].map((i) => (c[i] / 255).toFixed(4));
// one SVG filter from Figma-style effects: drops / inners as [r, g, b, a, dx, dy, blur] (blur = Figma's, sd = blur / 2)
export function fx5(id, drops = [], inners = []) {
  const HA = '<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="ha"/>';
  const col = (c) => { const [r, g, b] = rgb5(c); return `<feColorMatrix type="matrix" values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${c[3]} 0"/>`; };
  let s = `<filter id="${id}" x="-10%" y="-40%" width="120%" height="180%" color-interpolation-filters="sRGB"><feFlood flood-opacity="0" result="d0"/>`;
  drops.forEach((d, i) => { s += HA + `<feOffset dx="${d[4]}" dy="${d[5]}"/>` + (d[6] ? `<feGaussianBlur stdDeviation="${d[6] / 2}"/>` : '') + col(d) + `<feBlend in2="d${i}" result="d${i + 1}"/>`; });
  s += `<feBlend in="SourceGraphic" in2="d${drops.length}" result="s0"/>`;
  inners.forEach((d, i) => { s += HA + `<feOffset dx="${d[4]}" dy="${d[5]}"/>` + (d[6] ? `<feGaussianBlur stdDeviation="${d[6] / 2}"/>` : '') +
    `<feComposite in2="ha" operator="arithmetic" k2="-1" k3="1"/>` + col(d) + `<feBlend in2="s${i}" result="s${i + 1}"/>`; });
  return s + '</filter>';
}
// grain clipped to the shape it is drawn on: noise of about `size` px, `density` of it shown (fractal noise ~ N(.5, .15))
export const grain5 = (id, size, density, seed) => {
  const th = 0.5 + 0.15 * Math.sqrt(2) * erfinv5(1 - 2 * density), k = density > 0.4 ? 4 : 8;
  return `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
    `<feTurbulence type="fractalNoise" baseFrequency="${(1 / size).toFixed(3)}" numOctaves="2" seed="${seed}"/>` +
    `<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${k} 0 0 0 ${(-k * th).toFixed(3)}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`;
};
function erfinv5(x) { const a = 0.147, l = Math.log(1 - x * x), t = 2 / (Math.PI * a) + l / 2; return Math.sign(x) * Math.sqrt(Math.sqrt(t * t - l / a) - t); }
export const lg5 = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">` + stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('') + '</linearGradient>';
export const rg5 = (id, cx, cy, c, a) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".45" gradientTransform="translate(${cx} ${cy}) scale(1 2.2) translate(-${cx} -${cy})"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
export const K5 = [0, 0, 0], W5 = [255, 255, 255];
export const LOOKS5 = {
  raised: { grad: [[0, '#46443F'], [0.48, '#383634'], [1, '#2A2927']], mottle: [['#fff', 0.05, 0.22, 0.3], ['#000', 0.12, 0.74, 0.72], ['#fff', 0.035, 0.6, 0.18], ['#000', 0.1, 0.36, 0.85]],
    drops: [[...K5, 0.85, 0, 1.6, 1.8], [...K5, 0.55, 0, 0.5, 0.5]], inners: [[...W5, 0.24, 0.5, 1, 0.5], [...K5, 0.38, -0.75, -1.5, 1.6]], mark: 0.44, mlip: 0.13, crack: 0.88, clip: 0.16, pit: 0.5 },
  hover: { grad: [[0, '#2B2A28'], [0.5, '#242322'], [1, '#1D1D1C']], mottle: [['#fff', 0.03, 0.22, 0.3], ['#000', 0.08, 0.36, 0.85]],
    drops: [[...K5, 0.7, 0, 1.2, 1.5]], inners: [[...W5, 0.11, 0.5, 1, 0.5], [...K5, 0.3, -0.75, -1.5, 1.6]], mark: 0.4, mlip: 0.07, crack: 0.85, clip: 0.1, pit: 0.45 },
  press: { grad: [[0, '#141413'], [1, '#1B1B1A']], mottle: [],
    drops: [[...W5, 0.08, 0, 0.75, 0]], inners: [[...K5, 0.85, 0.75, 2, 2.5], [...K5, 0.5, 0, 0, 1.2], [...W5, 0.06, -0.5, -1, 0.5]], mark: 0.55, mlip: 0.04, crack: 0.9, clip: 0.07, pit: 0.55 },
};
function stoneArt(keys) {
  const defs = [
    lg5('g5-slot', [[0, '#090909'], [0.5, '#111110'], [1, '#171716']]),
    fx5('f5-slot', [[...W5, 0.11, 0, 1, 0]], [[...K5, 0.9, 0, 2.5, 3], [...K5, 0.5, 1.5, 0, 2.5], [...K5, 0.25, -1, 0, 2], [...W5, 0.05, 0, -1, 0]]),
    lg5('g5-crumb', [[0, '#45433F'], [1, '#2A2927']]), fx5('f5-crumb', [[...K5, 0.7, 0, 0.8, 1]], [[...W5, 0.2, 0.3, 0.5, 0]]),
    grain5('n5-slot-d', 2, 0.14, 7), grain5('n5-slot-l', 0.7, 0.6, 3), grain5('n5-slot-m', 1.1, 0.22, 11),
    grain5('n5-stone-l', 0.6, 0.7, 5), grain5('n5-stone-d', 1.8, 0.16, 9), grain5('n5-stone-c', 3.2, 0.08, 13),
  ];
  for (const [k, L] of Object.entries(LOOKS5)) {
    defs.push(lg5('g5-' + k, L.grad), fx5('f5-' + k, L.drops, L.inners));
    L.mottle.forEach(([c, a, cx, cy], i) => defs.push(rg5(`m5-${k}-${i}`, cx, cy, c, a)));
  }
  const P = (d, a) => `<path d="${d}" ${a}/>`;
  const lipFill = (d, op, dx, dy, a) => P(d, `transform="translate(${dx} ${dy})" fill="#fff" fill-opacity="${op}"`) + P(d, a);
  const marks = (d, L) => P(d, `transform="translate(.4 .6)" stroke="#fff" stroke-opacity="${L.mlip}" stroke-width=".7" stroke-linecap="round" fill="none"`) +
    P(d, `stroke="#000" stroke-opacity="${L.mark}" stroke-width=".7" stroke-linecap="round" fill="none"`);
  const block = (key, stone, pits, mk, cr) => `<g class="gn-b gn-b-${key}">` + Object.entries(LOOKS5).map(([k, L]) =>
    `<g class="gn-look gn-${k}">` + P(stone, `fill="url(#g5-${k})" filter="url(#f5-${k})"`) +
    L.mottle.map((m, i) => P(stone, `fill="url(#m5-${k}-${i})"`)).join('') +
    P(stone, 'fill="#fff" opacity=".09" filter="url(#n5-stone-l)"') + P(stone, 'fill="#000" opacity=".38" filter="url(#n5-stone-d)"') + P(stone, 'fill="#000" opacity=".24" filter="url(#n5-stone-c)"') +
    lipFill(pits, L.mlip, 0.2, 0.5, `fill="#000" fill-opacity="${L.pit}"`) + marks(mk, L) + lipFill(cr, L.clip, 0, 0.7, `fill="#000" fill-opacity="${L.crack}"`) + '</g>').join('') + '</g>';
  return `<svg class="gn-art" viewBox="0 0 ${S5.w} ${S5.h}" fill="none" overflow="visible" aria-hidden="true" focusable="false"><defs>${defs.join('')}</defs>` +
    // the fixed layers: the slot, its floor (specks, peck marks), the cracks running on into the wall, the crumbs
    P(STONE5.slot, 'fill="url(#g5-slot)" filter="url(#f5-slot)"') +
    P(STONE5.slot, 'fill="#000" opacity=".45" filter="url(#n5-slot-d)"') + P(STONE5.slot, 'fill="#fff" opacity=".07" filter="url(#n5-slot-l)"') + P(STONE5.slot, 'fill="#fff" opacity=".06" filter="url(#n5-slot-m)"') +
    P(STONE5.specks, 'fill="#fff" fill-opacity=".07"') +
    P(STONE5.pecks, 'transform="translate(-.3 -.5)" stroke="#000" stroke-opacity=".5" stroke-width=".6" stroke-linecap="round" fill="none"') +
    P(STONE5.pecks, 'stroke="#fff" stroke-opacity=".05" stroke-width=".6" stroke-linecap="round" fill="none"') +
    lipFill(STONE5.wallCracks, 0.1, 0, 0.7, 'fill="#000" fill-opacity=".82"') +
    P(STONE5.crumbs, 'fill="url(#g5-crumb)" filter="url(#f5-crumb)"') +
    block(keys[0], STONE5.stoneL, STONE5.pitsL, STONE5.marksL, STONE5.cracksL) +
    block(keys[1], STONE5.stoneR, STONE5.pitsR, STONE5.marksR, STONE5.cracksR) + '</svg>';
}
// the looks per state: the active tab raised; the other empty (rest), its stone dim on hover, pushed in when pressed
const lookCss = (k) => `
.gn[data-active="${k}"] .gn-b-${k} .gn-raised { opacity:1; }
@media (hover:hover) { .gn:has(.gn-tab-${k}[aria-selected="false"]:hover) .gn-b-${k} .gn-hover { opacity:1; } }
.gn:has(.gn-tab-${k}[aria-selected="false"]:focus-visible) .gn-b-${k} .gn-hover { opacity:1; }
.gn:has(.gn-tab-${k}[aria-selected="false"]:active) .gn-b-${k} .gn-hover { opacity:0; }
.gn:has(.gn-tab-${k}[aria-selected="false"]:active) .gn-b-${k} .gn-press { opacity:1; }`;
const STONE_CSS = `
@font-face { font-family:'GFS Neohellenic'; src:url('/intro/fonts/GFSNeohellenic-Regular.woff2') format('woff2'); font-weight:400; font-style:normal; font-display:swap; }
.gn { position:relative; width:min(328px, calc(100vw - 32px)); aspect-ratio:328/36; pointer-events:auto; }
.gn-art { position:absolute; inset:0; width:100%; height:100%; overflow:visible; pointer-events:none; }
.gn-look { opacity:0; transition:opacity .16s ease; }
${lookCss('selected')}${lookCss('recent')}
/* hit areas: the two cells (160 x 32 at x 2 / 166, y 2) */
.gn-tabs { position:absolute; inset:0; }
.gn .gn-tab { position:absolute; top:5.56%; height:88.89%; width:48.78%; display:flex; align-items:center; justify-content:center; text-decoration:none; cursor:pointer; -webkit-tap-highlight-color:transparent; appearance:none; -webkit-appearance:none; border:0; margin:0; padding:0; background:none; font:inherit; color:inherit; }
.gn .gn-tab-selected { left:.61%; }
.gn .gn-tab-recent { left:50.61%; }
.gn .gn-tab[aria-selected="true"] { cursor:default; }
.gn .gn-tab::before { content:''; position:absolute; top:-6px; bottom:-6px; }
.gn .gn-tab-selected::before { left:-6px; right:-2px; }
.gn .gn-tab-recent::before { left:-2px; right:-6px; }
.gn .gn-tab span { display:block; font:400 12px/1 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing:.6px; text-transform:uppercase; white-space:nowrap;
  color:#a8a39b; text-shadow:0 .75px 0 rgba(255,255,255,.06); transform:translate(var(--gn-dx, 0px), var(--gn-dy, 0px)); transition:color .16s ease, text-shadow .16s ease; }
.gn .gn-tab[aria-selected="true"] span { color:#ffffff; text-shadow:0 .75px 1px rgba(0,0,0,.75); }
@media (hover:hover) { .gn .gn-tab[aria-selected="false"]:hover span { color:#d9d5ce; text-shadow:0 .75px 1px rgba(0,0,0,.6); } }
.gn .gn-tab[aria-selected="false"]:focus-visible span { color:#d9d5ce; text-shadow:0 .75px 1px rgba(0,0,0,.6); }
.gn .gn-tab[aria-selected="false"]:active span { color:#c4c0b9; text-shadow:0 .75px 0 rgba(255,255,255,.06); }
.gn .gn-tab:focus-visible { outline:none; }
@media (prefers-reduced-motion: reduce) { .gn-look, .gn .gn-tab span { transition:none; } }
`;
const MOTION4_CSS = `
  /* under the burn: above the room and its cards (same z, later in the page), below the hero canvas (z 2), so the
     wall covers the nav and the hole uncovers it like the cards. (Nov 29, fahmi 11:08: 12 px from the top of the
     window, phones too) */
  .gn-wrap { position: fixed; top: 12px; left: 0; right: 0; z-index: 1; display: flex; justify-content: center; pointer-events: none; }
  @media (max-width: 699px) { .gn-wrap { top: 24px; } }   /* (Dec 3 10:56, fahmi: "the top too close with the top edge") */
  .gn-box { position: relative; }
  .gn-box.gn-rising { padding: ${PAD.top}px ${PAD.x}px ${PAD.bottom}px; margin: -${PAD.top}px -${PAD.x}px -${PAD.bottom}px;
    -webkit-mask-size: 100% 100%; mask-size: 100% 100%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; }
`;

// tabs: [[key, label, panel id], ...]; onSelect(key) is called on a click or an arrow key
export function createGameNav({ tabs, panelId, onSelect }) {
  const style = document.createElement('style');
  style.textContent = STONE_CSS + MOTION4_CSS;
  document.head.appendChild(style);
  const wrap = document.createElement('div');
  wrap.className = 'gn-wrap';
  const keys = tabs.map(([key]) => key);
  wrap.innerHTML = `<div class="gn-box"><nav class="gn" aria-label="Projects" data-active="${keys[0]}">${stoneArt(keys)}<div class="gn-tabs" role="tablist" aria-label="Projects">`
    + tabs.map(([key, label, id], i) => `<button type="button" class="gn-tab gn-tab-${key}" id="tab-${id}" role="tab" aria-controls="${panelId}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span>${label}</span></button>`).join('')
    + '</div></nav></div>';
  document.body.appendChild(wrap);
  const box = wrap.querySelector('.gn-box'), nav = wrap.querySelector('.gn'), svg = nav.querySelector('.gn-art');
  const offs = [...svg.querySelectorAll('#gn-bed feOffset')];                       // the shadow's two offsets (dy 8, 2)
  const OFF_DY = offs.map((o) => +o.getAttribute('dy'));
  const link = Object.fromEntries(keys.map((key) => [key, nav.querySelector('.gn-tab-' + key)]));
  for (const key of keys) link[key].addEventListener('click', (e) => { e.preventDefault(); onSelect(key); });
  nav.querySelector('[role="tablist"]').addEventListener('keydown', (e) => {
    const i = keys.indexOf(nav.dataset.active);
    const j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? keys.length - 1 : -1;
    if (j < 0 || j >= keys.length || e.key === 'Tab') return;
    e.preventDefault(); onSelect(keys[j]); link[keys[j]].focus();
  });
  centreLabels(nav);                     // laid out now (masked out of sight, not hidden); waits for the font itself

  // ---------------------------------------------------------------- the reveal: per-pixel start times, then a mask
  const mask = document.createElement('canvas'), mg = mask.getContext('2d', MASK2D);
  let starts = null, img = null, tEnd = 0;
  function prepare() {                  // the start time of every pixel of the box (CSS px; the mask is upscaled on HiDPI)
    box.classList.add('gn-rising');
    const b = box.getBoundingClientRect(), n = nav.getBoundingClientRect(), k = n.width / PW;
    const W = Math.max(1, Math.round(b.width)), H = Math.max(1, Math.round(b.height));
    mask.width = W; mask.height = H; img = mg.createImageData(W, H);
    const cx = n.left + GEM[0] * k, cy = n.top + GEM[1] * k, rx = HALF[0] * k, ry = HALF[1] * k;
    const s = Math.max(window.innerWidth, 2 * window.innerHeight) / 3840;    // the wall frame's px scale, as on home
    // (fahmi, Nov 24: the site's one text appear) the hero text's blotches, as every text block (core/blotch-reveal.js):
    // each point's start, rise and fragments, over NAV_T s
    starts = new Float32Array(W * H * 3); tEnd = NAV_T;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const f = blotchAt(x + 0.5, y + 0.5), i = (y * W + x) * 3;
      starts[i] = f[0]; starts[i + 1] = f[1]; starts[i + 2] = f[2];
    }
    for (let i = 0; i < W * H; i++) { img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = 255; }
  }
  function drawReveal(t) {              // t: seconds into the reveal; < 0: hidden; >= tEnd: as at rest (no mask)
    if (t >= tEnd && starts) {
      box.classList.remove('gn-rising'); box.style.webkitMaskImage = box.style.maskImage = '';
      offs.forEach((o, i) => o.setAttribute('dy', OFF_DY[i]));
      box.style.visibility = 'visible';
      return;
    }
    box.style.visibility = t <= 0 ? 'hidden' : 'visible';
    if (!starts || !box.classList.contains('gn-rising')) prepare();
    const d = img.data;
    const u = clamp01(t / tEnd);
    for (let i = 0, n = starts.length / 3; i < n; i++) d[i * 4 + 3] = Math.round(255 * blotchInk(starts[i * 3], starts[i * 3 + 1], starts[i * 3 + 2], u));
    mg.putImageData(img, 0, 0);
    const url = `url(${mask.toDataURL()})`;
    box.style.webkitMaskImage = box.style.maskImage = url;
    const g = 1 - Math.pow(1 - clamp01(t / tEnd), 3);                              // the shadow lengthens as it rises
    offs.forEach((o, i) => o.setAttribute('dy', (OFF_DY[i] * g).toFixed(3)));
  }

  // ---------------------------------------------------------------- one loop for everything that moves
  const st = {
    on: null, t: 0, t0: null,                         // reveal: seconds since it started (it only plays forward)
  };
  let raf = 0, last = 0;
  const now = () => performance.now() / 1000;
  const kick = () => { if (!raf) { last = now(); raf = requestAnimationFrame(tick); } };

  function tick() {
    const t = now(), dt = Math.min(0.05, Math.max(0.001, t - last)); last = t;
    let more = false;
    // ---- reveal
    if (st.t0 !== null && st.t < tEnd) {
      st.t = Math.min(tEnd, st.t + dt);
      drawReveal(st.t);
      if (st.t < tEnd) more = true;
    }
    raf = more ? requestAnimationFrame(tick) : 0;
  }

  window.addEventListener('resize', () => { starts = null; }, { passive: true });   // the start times follow the layout

  // show(true): the burn has cleared the window. The first time (or after a reset) the reveal plays; otherwise the
  // nav is already drawn and simply becomes active again. show(false): back under the closing wall, no animation,
  // just inert (it cannot be focused or clicked through the wall); a reveal under way plays on to its end. reset():
  // the wall covers the whole nav box, so it is put away silently and the next show plays the reveal fresh.
  function show(v) {
    if (v === st.on) return;
    st.on = v;
    nav.inert = !v;
    if (!v) return;
    if (st.t0 !== null) return;                                        // already revealed (or revealing)
    st.t0 = now(); st.t = 0; starts = null; prepare();
    if (RM()) { st.t = tEnd; drawReveal(tEnd); return; }
    drawReveal(0);
    kick();
  }
  function reset() {
    if (st.on || st.t0 === null) return;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    st.t = 0; st.t0 = null;
    box.style.visibility = 'hidden';
  }
  box.style.visibility = 'hidden';
  show(false);
  return {
    el: wrap,
    show,
    reset,
    setActive(key) {
      nav.dataset.active = key;
      for (const k of keys) { link[k].setAttribute('aria-selected', String(k === key)); link[k].tabIndex = k === key ? 0 : -1; }
      // (the looks cross-fade in CSS: .gn-look's 0.16 s opacity)
    },
  };
}

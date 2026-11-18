// Section part: the project nav for the dark room (scroll 11): the v3 tab plaque from fahmi's Figma ("Tab button ·
// plaque v3", set 149:6), 12 px labels. A dark smoky panel in a bevelled silver frame with gems, beads and an
// engraved inner border per tab; the selected tab is lit and engraved, the other is shaded. Everything is SVG and
// CSS (the art below is drawn by plaqueArt); labels are GFS Neohellenic 12 px, uppercased, their ink centred on
// each tab (centreLabels).
//
// It is a tablist: "Selected Project" and "Recent Work" are tabs (links to #selected-project / #recent-work,
// aria-selected, roving tabindex, arrow keys / Home / End). States, inactive tab only: hover (lighter, edge light
// drawing out from the tab's centre, brighter border, white label), pressed (darker, label 1 px down).
// Motion (below the plaque code): once the burn has cleared the window the nav rises out of the room's stone the
// way the home page's intro text rises out of the wall (a liquid front from the centre, each pixel rising behind
// it). It lives under the burn: scrolling back up, the wall closes over it; a cursor light glides along the silver
// near the pointer; switching tabs wipes the light across from the old tab to the new one. Each runs only while it
// moves; nothing moves at rest. Reduced motion: no wipe, an instant reveal.

// ---- v3 tab plaque (Figma "Tab button · plaque v3", set 149:6) ----
// SVG units: 740 x 110 viewBox drawn at 407 x 60.5 CSS px (1 unit = 0.55 px).
// Tab keys: index 0 = left tab, index 1 = right tab.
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
function plaqueArt(keys, starX) {
  const OUTER = 'M6 32L36 2L704 2L734 32L704 62L36 62Z';
  const BED = 'M2 32L36 -2L704 -2L738 32L704 66L36 66Z';
  const PANEL = 'M17 32L40 9L700 9L723 32L700 55L40 55Z';
  const T1 = 'M17 32L40 9L367 9L367 55L40 55Z';
  const IN1 = 'M30 32L46 16L356 16L362 22L362 42L356 48L46 48Z';
  const tab = (i, cls, inner) => `<g class="${cls} ${cls}-${keys[i]}">${inner}</g>`;
  // edge light rectangles, measured from Figma v3 (units, absolute): x 378.2-696.4 on the right tab
  const edgeX = i => (i === 1 ? 378.2 : PW - 696.4);
  const EW = 318.2;
  let panelLit = '', panelDim = '', edges = '', engrave = '', dimBorder = '';
  for (let i = 0; i < 2; i++) {
    const cx = PTC[i], sx = starX[i], ex = edgeX(i);
    panelLit += tab(i, 'gn-lit', pp(pB(pside(T1, i)), 'fill="url(#gn-lift)"'));
    panelDim += tab(i, 'gn-dim',
      pp(pB(pside(T1, i)), 'class="gn-shade" fill="#000"') +
      pp(pB(pside(T1, i)), 'class="gn-hov" fill="url(#gn-hlift)"') +
      pp(pB(pside(T1, i)), 'class="gn-prs" fill="url(#gn-press)"'));
    edges += tab(i, 'gn-dim',
      `<g class="gn-glow" filter="url(#gn-eblur)">` +
        `<rect x="${ex}" y="31.27" width="${EW}" height="4.55" fill="url(#gn-edge)"/>` +
        `<rect x="${ex}" y="76.91" width="${EW}" height="4.55" fill="url(#gn-edge)"/></g>` +
      `<g class="gn-line">` +
        `<rect x="${ex}" y="32.73" width="${EW}" height="1.82" fill="url(#gn-edge)"/>` +
        `<rect x="${ex}" y="77.45" width="${EW}" height="1.82" fill="url(#gn-edge)"/></g>`);
    dimBorder += tab(i, 'gn-dim', pp(pB(pside(IN1, i)), `class="gn-iborder" stroke="#d9dbde" stroke-width="${SW}" stroke-linejoin="round"`));
    engrave += tab(i, 'gn-lit',
      pp(pmap(pB(pside(IN1, i)), (x, y) => [x, y + .9]), `stroke="#000" stroke-opacity=".55" stroke-width="${SW}" stroke-linejoin="round"`) +
      pp(pB(pside(IN1, i)), `stroke="#d9dbde" stroke-opacity=".9" stroke-width="${SW}" stroke-linejoin="round"`) +
      pp(pB(pstar4(cx - sx, 32, 5.4, .85) + pstar4(cx + sx, 32, 5.4, .85)), 'class="gn-stars" fill="url(#gn-curl)"') +
      pp(pB(pside(pcircle(46, 16, 2.727), i)), `fill="url(#gn-bead)" stroke="${LEAD}" stroke-width=".909"`) +
      pp(pB(pside(pcircle(46, 48, 2.727), i)), `fill="url(#gn-bead)" stroke="${LEAD}" stroke-width=".909"`));
  }
  return `<svg class="gn-art" viewBox="0 0 ${PW} ${PH}" fill="none" aria-hidden="true" focusable="false"><defs>` +
    plg('gn-silver', [[0, '#f6f7f8'], [.35, '#bfc1c5'], [.6, '#74777b'], [.85, '#3b3d41'], [1, '#7e8186']]) +
    plg('gn-bead', [[0, '#ffffff'], [.45, '#a3a6aa'], [1, '#2c2d30']]) +
    plg('gn-smoke', [[0, '#606266'], [.55, '#3f4144'], [1, '#4b4d50']]) +
    plg('gn-curl', [[0, '#f3f4f5'], [1, '#a5a7aa']]) +
    plg('gn-shadetop', [[0, '#000', .38], [1, '#000', 0]]) +
    plg('gn-lift', [[0, '#fff', .16], [.5, '#fff', .05], [1, '#fff', .1]]) +
    plg('gn-hlift', [[0, '#fff', .14], [.5, '#fff', .04], [1, '#fff', .1]]) +
    plg('gn-press', [[0, '#000', .55], [.35, '#000', 0], [1, '#000', 0]]) +
    plg('gn-edge', [[0, '#fff', 0], [.18, '#fff', 1], [.82, '#fff', 1], [1, '#fff', 0]], true) +
    `<clipPath id="gn-panel"><path d="${pB(PANEL)}"/></clipPath>` +
    `<filter id="gn-bed" x="-15%" y="-150%" width="130%" height="400%">` +   // soft lift: a broad ambient shadow + a faint close contact one
      `<feGaussianBlur in="SourceAlpha" stdDeviation="16" result="b1"/><feOffset in="b1" dy="8" result="o1"/>` +
      `<feFlood flood-color="#000" flood-opacity=".30"/><feComposite in2="o1" operator="in" result="s1"/>` +
      `<feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b2"/><feOffset in="b2" dy="2" result="o2"/>` +
      `<feFlood flood-color="#000" flood-opacity=".25"/><feComposite in2="o2" operator="in" result="s2"/>` +
      `<feMerge><feMergeNode in="s1"/><feMergeNode in="s2"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` +
    `<filter id="gn-sheen" x="-5%" y="-200%" width="110%" height="500%"><feGaussianBlur stdDeviation="3"/></filter>` +
    `<filter id="gn-eblur" x="-5%" y="-100%" width="110%" height="300%"><feGaussianBlur stdDeviation="1.82"/></filter>` +
    '</defs>' +
    pp(pB(BED), `fill="${LEAD}" filter="url(#gn-bed)"`) +
    // frame
    pp(pB(OUTER + PANEL), 'fill="url(#gn-silver)" fill-rule="evenodd"') +
    pp(pB(pboth('M6 32L17 32L40 55L36 62Z')), 'fill="#000" fill-opacity=".28"') +
    pp(pB(pboth('M6 32L17 32L40 9L36 2Z')), 'fill="#fff" fill-opacity=".22"') +
    pp(pB('M6.8 32L36.3 2.7L703.7 2.7L733.2 32'), `stroke="#fff" stroke-opacity=".6" stroke-width="${SW}" stroke-linejoin="round"`) +
    pp(pB(OUTER + PANEL), `stroke="${LEAD}" stroke-width="${SW}" stroke-linejoin="round"`) +
    // panel
    `<g clip-path="url(#gn-panel)">` +
      pp(pB(PANEL), 'fill="url(#gn-smoke)"') + panelLit + panelDim +
      pp(pB(prr(17, 9, 706, 11)), 'fill="url(#gn-shadetop)"') +
      pp(pB('M48 12L692 12L684 19L56 19Z'), 'fill="#fff" fill-opacity=".09" filter="url(#gn-sheen)"') +
      pspeckles(37, 760, 17, 9, 706, 46) +
    '</g>' +
    edges +
    // divider
    pp(pB('M370 9L370 55'), 'stroke="#000" stroke-opacity=".55" stroke-width="1.4"') +
    pp(pB('M371.2 9L371.2 55'), `stroke="#fff" stroke-opacity=".12" stroke-width="${SW}"`) +
    pp(pB('M366.5 13L366.5 23M373.5 13L373.5 23M366.5 41L366.5 51M373.5 41L373.5 51'), `stroke="#d9dbde" stroke-opacity=".75" stroke-width="${SW}"`) +
    pgem(370, 32, 4.6, 6.6) +
    // engraving
    dimBorder + engrave +
    pgem(30, 32, 5, 5) + pgem(PW - 30, 32, 5, 5) +
    '</svg>';
}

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

// Figma v3 measured label widths (SELECTED PROJECT 111 px, RECENT WORK 85 px) -> star offsets in units.
const STAR_X = [111 / .55 / 2 + 17, 85 / .55 / 2 + 17];

const PLAQUE_CSS = `
@font-face { font-family:'GFS Neohellenic'; src:url('/intro/fonts/GFSNeohellenic-Regular.woff2') format('woff2'); font-weight:400; font-style:normal; font-display:swap; }
.gn { position:relative; width:min(407px, calc(100vw - 32px)); aspect-ratio:740/110; pointer-events:auto; }
.gn-art { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
.gn-lit, .gn-dim { display:none; }
.gn[data-active="selected"] .gn-lit-selected, .gn[data-active="selected"] .gn-dim-recent,
.gn[data-active="recent"] .gn-lit-recent, .gn[data-active="recent"] .gn-dim-selected { display:inline; }
.gn-shade { opacity:.26; }
.gn-hov, .gn-prs, .gn-glow, .gn-line { opacity:0; }
.gn-iborder { stroke-opacity:.18; }
/* hover: only the inactive tab reacts (its gn-dim layers are the only ones shown) */
.gn:has(.gn-tab-selected:hover) .gn-dim-selected .gn-shade, .gn:has(.gn-tab-recent:hover) .gn-dim-recent .gn-shade { opacity:.08; }
.gn:has(.gn-tab-selected:hover) .gn-dim-selected .gn-hov, .gn:has(.gn-tab-recent:hover) .gn-dim-recent .gn-hov { opacity:1; }
.gn:has(.gn-tab-selected:hover) .gn-dim-selected .gn-line, .gn:has(.gn-tab-recent:hover) .gn-dim-recent .gn-line { opacity:.85; }
.gn:has(.gn-tab-selected:hover) .gn-dim-selected .gn-glow, .gn:has(.gn-tab-recent:hover) .gn-dim-recent .gn-glow { opacity:.45; }
.gn:has(.gn-tab-selected:hover) .gn-dim-selected .gn-iborder, .gn:has(.gn-tab-recent:hover) .gn-dim-recent .gn-iborder { stroke-opacity:.65; }
/* pressed */
.gn:has(.gn-tab-selected:active) .gn-dim-selected .gn-shade, .gn:has(.gn-tab-recent:active) .gn-dim-recent .gn-shade { opacity:.40; }
.gn:has(.gn-tab-selected:active) .gn-dim-selected .gn-hov, .gn:has(.gn-tab-recent:active) .gn-dim-recent .gn-hov { opacity:0; }
.gn:has(.gn-tab-selected:active) .gn-dim-selected .gn-prs, .gn:has(.gn-tab-recent:active) .gn-dim-recent .gn-prs { opacity:1; }
.gn:has(.gn-tab-selected:active) .gn-dim-selected .gn-line, .gn:has(.gn-tab-recent:active) .gn-dim-recent .gn-line { opacity:.55; }
.gn:has(.gn-tab-selected:active) .gn-dim-selected .gn-glow, .gn:has(.gn-tab-recent:active) .gn-dim-recent .gn-glow { opacity:0; }
.gn:has(.gn-tab-selected:active) .gn-dim-selected .gn-iborder, .gn:has(.gn-tab-recent:active) .gn-dim-recent .gn-iborder { stroke-opacity:.45; }
/* labels: each hit area is centred on its tab centre (x 107.8 / 299.2 px of 407; y 15-46.5 of 60.5) */
.gn-tabs { position:absolute; inset:0; }
.gn .gn-tab { position:absolute; top:24.79%; height:52.07%; width:47.03%; display:flex; align-items:center; justify-content:center; text-decoration:none; cursor:pointer; -webkit-tap-highlight-color:transparent; appearance:none; -webkit-appearance:none; border:0; margin:0; padding:0; background:none; font:inherit; color:inherit; }
.gn .gn-tab-selected { left:2.97%; }
.gn .gn-tab-recent { left:50%; }
.gn .gn-tab[aria-selected="true"] { cursor:default; }
.gn .gn-tab span { display:block; font:400 12px/1 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing:.6px; text-transform:uppercase; white-space:nowrap;
  color:transparent; -webkit-background-clip:text; background-clip:text;
  background-image:linear-gradient(#a9abaf, #95979b 55%, #7f8185);
  filter:drop-shadow(0 .75px .5px rgba(0,0,0,.8));
  transform:translate(var(--gn-dx, 0px), var(--gn-dy, 0px)); }
.gn .gn-tab[aria-selected="true"] span { background-image:linear-gradient(#ffffff, #f1f1f1 55%, #c8c9cb); -webkit-text-stroke:.3px #141415; filter:drop-shadow(0 .75px .5px rgba(0,0,0,.9)); }
.gn .gn-tab[aria-selected="false"]:hover span { background-image:linear-gradient(#f4f5f6, #e4e5e7 55%, #bfc1c4); }
.gn .gn-tab[aria-selected="false"]:active span { background-image:linear-gradient(#dcdee1, #c6c8cb 55%, #9c9ea2); transform:translate(var(--gn-dx, 0px), calc(var(--gn-dy, 0px) + 1px)); }
.gn .gn-tab:focus-visible { outline:none; }
.gn .gn-tab:focus-visible span { filter:drop-shadow(0 0 2.5px rgba(236,238,241,.95)) drop-shadow(0 .75px .5px rgba(0,0,0,.9)); }
@media (max-width:439px) { .gn-stars { display:none; } }
`;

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
const SPREAD = 0.5, RAMP = 0.25;             // as the intro text: the front's crossing time and each pixel's rise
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

const MOTION_CSS = `
  /* under the burn: above the room and its cards (same z, later in the page), below the hero canvas (z 2), so the
     wall covers the nav and the hole uncovers it like the cards */
  .gn-wrap { position: fixed; top: 10px; left: 0; right: 0; z-index: 1; display: flex; justify-content: center; pointer-events: none; }
  @media (max-width: 699px) { .gn-wrap { top: 2px; } }
  .gn-box { position: relative; }
  /* while the reveal runs, the box the mask covers is the nav plus room for its shadow (the padding is cancelled by
     the margin); at rest it is the nav alone: Chrome draws the nav in a larger box up to 2/255 differently */
  .gn-box.gn-rising { padding: ${PAD.top}px ${PAD.x}px ${PAD.bottom}px; margin: -${PAD.top}px -${PAD.x}px -${PAD.bottom}px;
    -webkit-mask-size: 100% 100%; mask-size: 100% 100%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; }
  .gn-cursor { mix-blend-mode: screen; }
  /* the click areas: each tab from its outer tip to the divider, the plaque's full height plus 6 px */
  .gn .gn-tab::before { content: ''; position: absolute; top: calc(-2.22% - 6px); bottom: calc(-2.55% - 6px); }
  .gn .gn-tab-selected::before { left: -4.6%; right: 0; }
  .gn .gn-tab-recent::before { left: 0; right: -4.6%; }
  /* hover: the inactive tab's edge light draws out from the tab's centre */
  .gn-dim .gn-line, .gn-dim .gn-glow { transform: scaleX(0); transform-box: fill-box; transform-origin: center; transition: transform 0.12s ease-in, opacity 0.12s; }
  .gn:has(.gn-tab-selected:hover) .gn-dim-selected .gn-line, .gn:has(.gn-tab-selected:hover) .gn-dim-selected .gn-glow,
  .gn:has(.gn-tab-recent:hover) .gn-dim-recent .gn-line, .gn:has(.gn-tab-recent:hover) .gn-dim-recent .gn-glow { transform: scaleX(1); transition: transform 0.18s ease-out, opacity 0.18s; }
  /* the tab-switch wipe: both tabs' lit and dim layers show, each clipped to its side of the moving fronts */
  .gn.gn-wiping .gn-lit, .gn.gn-wiping .gn-dim { display: inline; }
  .gn-wipe-front { display: none; }
  .gn.gn-wiping .gn-wipe-front { display: inline; }
  /* the labels keep their old colours until the wipe's midpoint */
  .gn[data-lab="selected"] .gn-tab-selected span, .gn[data-lab="recent"] .gn-tab-recent span {
    background-image: linear-gradient(#ffffff, #f1f1f1 55%, #c8c9cb); -webkit-text-stroke: .3px #141415; filter: drop-shadow(0 .75px .5px rgba(0,0,0,.9)); }
  .gn[data-lab="selected"] .gn-tab-recent span, .gn[data-lab="recent"] .gn-tab-selected span {
    background-image: linear-gradient(#a9abaf, #95979b 55%, #7f8185); -webkit-text-stroke: 0; filter: drop-shadow(0 .75px .5px rgba(0,0,0,.8)); }
  @media (prefers-reduced-motion: reduce) { .gn-dim .gn-line, .gn-dim .gn-glow { transition: none; } }
`;

// extra SVG layers: the cursor light (masked to the silver frame band, the rim and the three gems), the wipe's soft
// light bars (clipped to the panel), and clip paths for the wipe
function motionLayers() {
  const band = pB('M6 32L36 2L704 2L734 32L704 62L36 62Z' + 'M17 32L40 9L700 9L723 32L700 55L40 55Z');
  const rim = pB('M6.8 32L36.3 2.7L703.7 2.7L733.2 32');
  const gems = pB(pdia(370, 32, 4.6, 6.6) + pdia(30, 32, 5, 5) + pdia(PW - 30, 32, 5, 5));
  const glint = (y) => `<path d="${pstar4(0, y, 4.2, 0.7)}" fill="#ffffff"/><circle cx="0" cy="${y}" r="2.2" fill="${SILVER}" opacity=".7" filter="url(#gn-wsoft)"/>`;
  const front = (id) => `<g class="gn-wipe-front" data-front="${id}"><g clip-path="url(#gn-panel)">
      <rect x="-3" y="30" width="6" height="52" fill="${SILVER}" opacity=".8" filter="url(#gn-wblur)"/>
      <rect x="-0.5" y="33" width="1" height="46" fill="#ffffff"/></g>${glint(33.6)}${glint(78.4)}</g>`;
  return `<defs>
      <mask id="gn-metal-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${PW}" height="${PH}">
        <path d="${band}" fill="#fff" fill-rule="evenodd"/><path d="${rim}" stroke="#fff" stroke-width="2"/><path d="${gems}" fill="#fff"/></mask>
      <radialGradient id="gn-spot"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <filter id="gn-wblur" x="-300%" y="-30%" width="700%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="gn-wsoft" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="1.5"/></filter>
      ${['lit-selected', 'dim-selected', 'lit-recent', 'dim-recent'].map((k) => `<clipPath id="gn-wc-${k}"><rect y="0" height="${PH}" x="0" width="${PW}"/></clipPath>`).join('')}
    </defs>
    <g class="gn-cursor" mask="url(#gn-metal-mask)"><circle class="gn-spot" cx="120" cy="40" r="64" fill="url(#gn-spot)"/></g>
    ${front('a')}${front('b')}`;
}

// tabs: [[key, label, panel id], ...]; onSelect(key) is called on a click or an arrow key
export function createGameNav({ tabs, panelId, onSelect }) {
  const style = document.createElement('style');
  style.textContent = PLAQUE_CSS + MOTION_CSS;
  document.head.appendChild(style);
  const wrap = document.createElement('div');
  wrap.className = 'gn-wrap';
  const keys = tabs.map(([key]) => key);
  wrap.innerHTML = `<div class="gn-box"><nav class="gn" aria-label="Projects" data-active="${keys[0]}">${plaqueArt(keys, STAR_X)}<div class="gn-tabs" role="tablist" aria-label="Projects">`
    + tabs.map(([key, label, id], i) => `<button type="button" class="gn-tab gn-tab-${key}" id="tab-${id}" role="tab" aria-controls="${panelId}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span>${label}</span></button>`).join('')
    + '</div></nav></div>';
  document.body.appendChild(wrap);
  const box = wrap.querySelector('.gn-box'), nav = wrap.querySelector('.gn'), svg = nav.querySelector('.gn-art');
  svg.insertAdjacentHTML('beforeend', motionLayers());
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

  // the wipe's clip rects, on every lit / dim group of each tab
  const wc = {};
  for (const k of keys) for (const layer of ['lit', 'dim']) {
    const id = layer + '-' + k; wc[id] = svg.querySelector('#gn-wc-' + id + ' rect');
    for (const g of svg.querySelectorAll('.gn-' + id)) g.setAttribute('clip-path', 'url(#gn-wc-' + id + ')');
  }
  const fronts = [...svg.querySelectorAll('.gn-wipe-front')];
  const spot = svg.querySelector('.gn-spot');

  // ---------------------------------------------------------------- the reveal: per-pixel start times, then a mask
  const mask = document.createElement('canvas'), mg = mask.getContext('2d');
  let starts = null, img = null, tEnd = 0;
  function prepare() {                  // the start time of every pixel of the box (CSS px; the mask is upscaled on HiDPI)
    box.classList.add('gn-rising');
    const b = box.getBoundingClientRect(), n = nav.getBoundingClientRect(), k = n.width / PW;
    const W = Math.max(1, Math.round(b.width)), H = Math.max(1, Math.round(b.height));
    mask.width = W; mask.height = H; img = mg.createImageData(W, H);
    const cx = n.left + GEM[0] * k, cy = n.top + GEM[1] * k, rx = HALF[0] * k, ry = HALF[1] * k;
    const s = Math.max(window.innerWidth, 2 * window.innerHeight) / 3840;    // the wall frame's px scale, as on home
    starts = new Float32Array(W * H); tEnd = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = riseStart(b.left + x + 0.5, b.top + y + 0.5, cx, cy, rx, ry, s);
      starts[y * W + x] = t; if (t > tEnd) tEnd = t;
    }
    tEnd += RAMP;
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
    for (let i = 0, n = starts.length; i < n; i++) {
      const u = clamp01((t - starts[i]) / RAMP);
      d[i * 4 + 3] = Math.round(255 * (1 - (1 - u) * (1 - u) * (1 - u)));
    }
    mg.putImageData(img, 0, 0);
    const url = `url(${mask.toDataURL()})`;
    box.style.webkitMaskImage = box.style.maskImage = url;
    const g = 1 - Math.pow(1 - clamp01(t / tEnd), 3);                              // the shadow lengthens as it rises
    offs.forEach((o, i) => o.setAttribute('dy', (OFF_DY[i] * g).toFixed(3)));
  }

  // ---------------------------------------------------------------- one loop for everything that moves
  const st = {
    on: null, t: 0, t0: null,                         // reveal: seconds since it started (it only plays forward)
    wipe: null,                                       // { from, to, t0 }
    lightX: 120, lightV: 0, lightTarget: 120, near: false,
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
    // ---- tab-switch wipe
    if (st.wipe) {
      const w = clamp01((t - st.wipe.t0) / WIPE), we = 1 - Math.pow(1 - w, 3);
      const { from, to } = st.wipe, fo = PANEL_X[from], fn = PANEL_X[to];
      const outerOld = from === 'selected' ? fo[0] : fo[1], outerNew = to === 'selected' ? fn[0] : fn[1];
      const xo = outerOld + (DIV - outerOld) * we;                     // the old tab's light recedes to the divider
      const xn = DIV + (outerNew - DIV) * we;                          // the new tab's light grows from it
      const span = (a, b) => [Math.min(a, b), Math.abs(b - a)];
      const setR = (id, [x, wd]) => { wc[id].setAttribute('x', x.toFixed(2)); wc[id].setAttribute('width', Math.max(wd, 0).toFixed(2)); };
      setR('lit-' + from, span(xo, DIV)); setR('dim-' + from, span(outerOld, xo));
      setR('lit-' + to, span(DIV, xn)); setR('dim-' + to, span(xn, outerNew));
      fronts[0].setAttribute('transform', `translate(${xo.toFixed(2)} 0)`); fronts[1].setAttribute('transform', `translate(${xn.toFixed(2)} 0)`);
      if (w >= 0.5 && nav.dataset.lab) delete nav.dataset.lab;          // the labels swap at the midpoint
      if (w >= 1) {
        nav.classList.remove('gn-wiping'); delete nav.dataset.lab;
        for (const id in wc) { wc[id].setAttribute('x', 0); wc[id].setAttribute('width', PW); }
        st.wipe = null;
      } else more = true;
    }
    // ---- cursor light: a critically damped follow (~0.12-0.2 s), or a ~0.4 s glide back to its rest spot
    if (st.lightX !== st.lightTarget || st.lightV !== 0) {
      const om = st.near ? 24 : 11;
      for (let i = 0, n = Math.ceil(dt / 0.004), h = dt / n; i < n; i++) {   // small steps keep the stiff spring stable
        st.lightV += (om * om * (st.lightTarget - st.lightX) - 2 * om * st.lightV) * h;
        st.lightX += st.lightV * h;
      }
      if (Math.abs(st.lightTarget - st.lightX) < 0.05 && Math.abs(st.lightV) < 0.5) { st.lightX = st.lightTarget; st.lightV = 0; }
      else more = true;
      spot.setAttribute('cx', st.lightX.toFixed(2));
    }
    raf = more ? requestAnimationFrame(tick) : 0;
  }

  // the cursor light follows the pointer near the plaque (within ~120 px)
  window.addEventListener('pointermove', (e) => {
    if (!st.on || RM()) return;
    const r = nav.getBoundingClientRect(), P = 120;
    const near = e.clientX > r.left - P && e.clientX < r.right + P && e.clientY > r.top - P && e.clientY < r.bottom + P;
    const tx = near ? Math.min(Math.max((e.clientX - r.left) / r.width * PW, 6), PW - 6) : 120;
    if (near !== st.near || tx !== st.lightTarget) { st.near = near; st.lightTarget = tx; kick(); }
  }, { passive: true });
  window.addEventListener('resize', () => { starts = null; }, { passive: true });   // the start times follow the layout

  // show(true): the burn has cleared the window. The first time (or after a reset) the reveal plays; otherwise the
  // nav is already drawn and simply becomes active again. show(false): back under the closing wall, no animation,
  // just inert (it cannot be focused or clicked through the wall); a reveal under way plays on to its end. reset():
  // the wall covers the whole nav box, so it is put away silently and the next show plays the reveal fresh.
  function show(v) {
    if (v === st.on) return;
    st.on = v;
    nav.inert = !v;
    if (!v) { st.near = false; st.lightTarget = 120; return; }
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
    st.lightX = st.lightTarget = 120; st.lightV = 0; spot.setAttribute('cx', 120);
    if (st.wipe) { nav.classList.remove('gn-wiping'); delete nav.dataset.lab; for (const id in wc) { wc[id].setAttribute('x', 0); wc[id].setAttribute('width', PW); } st.wipe = null; }
    box.style.visibility = 'hidden';
  }
  box.style.visibility = 'hidden';
  show(false);
  return {
    el: wrap,
    show,
    reset,
    setActive(key) {
      const from = nav.dataset.active;
      nav.dataset.active = key;
      for (const k of keys) { link[k].setAttribute('aria-selected', String(k === key)); link[k].tabIndex = k === key ? 0 : -1; }
      if (from === key || RM() || !st.on) return;
      nav.dataset.lab = from;                                          // old label colours until the midpoint
      nav.classList.add('gn-wiping');
      st.wipe = { from, to: key, t0: now() };
      kick();
    },
  };
}

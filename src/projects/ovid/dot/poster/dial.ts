import type { DialConfig, ResolvedValues } from 'dialkit';
import { POSTER_ID as POSTER_ID_KEY, withSavedPoster } from '../bird/tuning';
export { POSTER_ID } from '../bird/tuning';

/*
 * The "Poster" panel (persist: true, id dot-poster): the poster view's dials. The poster itself is built in code
 * from the Figma frame (Portfolio 2026, node 633:152, "Poster — St. John (recreated)" 633:970) at the design's own
 * size, 389.652 × 584.677, so every length in Poster.tsx and poster.css is a Figma px; Layout.scale and x/y move
 * the whole sheet. The animal sequence runs in the visual box; its own dials stay in the Dot Bird and Dot Sequence panels.
 */
const BASE_PANEL = {
  Layout: {
    scale: [1, .5, 2, .01],             // of the design size (389.652 × 584.677 in the 1040 × 780 frame)
    x: [0, -300, 300, 1],               // the sheet's offset from the frame's centre, px
    y: [0, -300, 300, 1],
  },
  Colours: {
    paper: '#ebe9ec',                   // the sheet
    ink: '#1c3059',                     // kicker, title, subtitle, drop cap, footer
    accent: '#2d4d90',                  // header dots, side rules
    body: '#2b3f7a',                    // the body text
  },
  Visual: {
    fill: '#e2dcd2',                    // the visual box's tint, under the animals
    fillOpacity: [0, 0, 100, 1],        // %; the design's placeholder had 20
    motion: [1.5, .3, 3, .01],          // the animals' size in the box: the sequence scaled about the box's centre (1.5 as tuned on screen)
    inset: [0, -60, 40, 1],             // px the box shrinks (negative grows) on every side from 298.109 × 183.483
    radius: [0, 0, 24, .5],             // the box's corners
    shade: false,                       // on, the sequence's own background (Dot Bird › Colors) fills the box; off, the dots sit on the paper and tint
    tracking: false,                    // the overlays inside the box: the Sky panel's grid, markers and text and the Tracking pins; their text is sized for the full frame
  },
  Text: {
    kicker: 'From One Dot',
    epigraph: 'From a single dot, a wing. From a wing, the whole sky.',
    title: 'TAKE FLIGHT',
    subtitle: 'FLY · FREE · GROW',
    footer: 'Anno Domini MMXXVI',
    titleSize: [38.607, 20, 60, .1],    // px
    capLines: [5, 2, 8, 1],             // the drop cap's height in body lines: its foot on this line's baseline
    capTop: { type: 'select', options: ['x-height', 'cap height'], default: 'x-height' },  // where its top sits on line 1
    capStretch: [1.2, .8, 1.6, .01],    // the E's width × this: wider and steadier than the face's narrow E
    capGap: [4.4, 0, 20, .1],           // px between the E and the text beside it (4.4 keeps the text where the design starts it, 36.62 in)
    subtitleTracking: [9.13, 0, 16, .1],  // px
  },
  Ornaments: {
    corners: true,                      // the four floral corners (the Figma raster, multiplied onto the paper)
    cornerOpacity: [100, 0, 100, 1],
    rules: true,                        // the dotted side rules, drawn in code
    ruleOpacity: [80, 0, 100, 1],
  },
  Paper: {                            // the sheet's texture: grain, a soft overall light, and folds that split the sheet into flat facets
    grain: [40, 0, 100, 1],             // fine fibre noise, overlay blend, %
    grainSize: [1, .5, 3, .05],         // px per grain at the design size
    mottle: [15, 0, 100, 1],            // soft large-scale cloudiness, %
    mottleSize: [80, 20, 200, 5],       // px per blotch
    light: [30, 0, 100, 1],             // one soft light across the whole sheet, %: darker at the angle's start, lighter at its end
    lightAngle: [40, 0, 360, 1],        // CSS gradient angle: 90 lights the right side, 0 the top
    fold1: [50, 0, 100, 1],             // a fold: the facet before the line (toward the angle's start) is shaded flat, the one past it lit flat
    fold1Angle: [55, 0, 360, 1],        //   the line runs across the angle; 180 more flips which side is lit
    fold1Pos: [60, 0, 100, 1],          //   where the line crosses, % along the angle
    fold2: [30, 0, 100, 1],
    fold2Angle: [90, 0, 360, 1],
    fold2Pos: [22, 0, 100, 1],
    fold3: [0, 0, 100, 1],              // a third fold, off by default
    fold3Angle: [125, 0, 360, 1],
    fold3Pos: [30, 0, 100, 1],
    edge: [.3, 0, 3, .05],              // the facets' edge, %: 0 is a knife edge, 3 a soft bend
    line: [60, 0, 100, 1],              // the crease itself: a hair of shadow then a hair of light along the fold
    vignette: [8, 0, 100, 1],           // darker edges, %
  },
  Background: {
    hall: true,                         // the watercolour hall behind the sheet
    offsetY: [-127, -400, 200, 1],      // the hall image's top, px (the design has it at -127.35)
    overlay: [38, 0, 100, 1],           // the white wash over the frame's gradient, %
  },
  Actions: {
    saveToFile: { type: 'action', label: 'Save to file' },
  },
} satisfies DialConfig;
/** Bump when the panel's defaults must replace what browsers kept from an earlier version (the browser's copy wins
 * otherwise): the stored panel is dropped once, before it registers. */
const POSTER_DEFAULTS = '2026-10-22a';
try {
  if (localStorage.getItem('dot-poster-defaults') !== POSTER_DEFAULTS) { localStorage.removeItem(`dialkit:${POSTER_ID_KEY}`); localStorage.setItem('dot-poster-defaults', POSTER_DEFAULTS); }
} catch { /* no storage */ }
/** Single stored values that must give way to new code defaults once (the browser's copy wins otherwise).
 * 2026-10-23a: the drop cap's gap, now 4.4 with the wider E. */
const POSTER_PATCH = { version: '2026-10-23a', drop: ['Text.capGap'] };
try {
  if (localStorage.getItem('dot-poster-patch') !== POSTER_PATCH.version) {
    const key = `dialkit:${POSTER_ID_KEY}`, stored = JSON.parse(localStorage.getItem(key) ?? 'null') as { values?: Record<string, unknown> } | null;
    if (stored?.values) { for (const path of POSTER_PATCH.drop) delete stored.values[path]; localStorage.setItem(key, JSON.stringify(stored)); }
    localStorage.setItem('dot-poster-patch', POSTER_PATCH.version);
  }
} catch { /* no storage */ }
export const POSTER_PANEL = withSavedPoster(BASE_PANEL);
export type PosterValues = ResolvedValues<typeof BASE_PANEL>;

import React from 'react';
import { useDialKitController } from 'dialkit';
import { DotSequence } from '../DotSequence';
import type { Animal } from '../sequence/phase';
import type { Tab } from '../sky/dial';
import type { SkyValues } from '../sky/dial';
import type { TrackingValues } from '../tracking/dial';
import { POSTER_ID, POSTER_PANEL, type PosterValues } from './dial';
import { RULE, RULE_MARKS } from './rule';
import './poster.css';
// (fahmi, Dec 8 "flatten it so it not follow google font") every word on the sheet as outlines (type.svg, made once from
// the fonts and this layout: tmp/tf-gen.mjs), so the poster needs no font files; its words for screen readers. An image, not inline SVG: inline, its ~1,800 glyphs
// made Chrome raster the whole scaled sheet (corners too) at a lower scale, softer
import TYPE_URL from './type.svg?url';
export const POSTER_TYPE = TYPE_URL;   // (TakeFlight.tsx decodes it with the hall before the poster shows)
const TYPE_LABEL = 'From One Dot From a single dot, a wing. From a wing, the whole sky. TAKE FLIGHT FLY · FREE · GROW Every wing that ever crossed the sky began as a single dot of ink, small and quiet upon the page, waiting for the wind to call its name. Watch it closely, dear reader, for it shall change three times before your eyes, and each change shall teach a lesson worth keeping. I. The Sky. First the dots gather as starlings gather at dusk, drawn together by a quiet longing, until a bird is born from their union. It stretches its wings against the open air, feels the pull of the wind beneath its feathers, and learns the oldest courage of all: the courage of the first lift. No map is given and no road is laid, yet the bird rises, for the sky belongs to whoever dares to leave the ground. Below it the fields grow small and the rivers become silver threads, and for a moment the whole world is quiet and wide. The bird does not ask where the wind will lead; it simply trusts the air. II. The Sea. Then the dots fall like rain upon the waves and sink into the blue, where they gather once more into the broad and gentle shape of a manta. Here the reader may wonder how a creature of the deep can fly, yet the manta does not swim; it glides through the water as the bird glides through the air, unhurried and unafraid. So it learns that freedom has no single home, and that one may fly in any element so long as the heart is light. The currents carry it past coral and shadow, through cold and warmth alike, and it bends with each of them without ever losing its way. III. The Garden. At last the dots rise from the sea and drift toward the land, settling among the flowers like seeds upon warm soil. There they open slowly into a butterfly, whose wings were once a quiet promise folded tight. It was never meant to stay the same, for to grow is to change, and to change is to take flight anew. The garden does not hurry it, and neither should we. Thus ends the tale of the single dot, though no true ending is ever final. The ink dries, the page turns, and somewhere a new dot appears. Begin small, rise often, move freely, and keep growing, for every ending is only the next first dot upon the page, waiting patiently for the wind. Anno Domini MMXXVI';

/*
 * The poster view: the Figma frame "-" (633:152), 1040 × 780, rebuilt in code. The watercolour hall sits over the
 * frame's gradient; in the middle the sheet "Poster — St. John (recreated)" (633:970) at its design size,
 * 389.652 × 584.677, every part placed where the layer data has it: four floral corners (one raster, flipped), the
 * header dots and kicker, the visual box (the animal sequence, in place of "Visual will here"), two dotted side
 * rules, the epigraph, title and subtitle, the two-column body with its drop cap, and the footer line, and over it all
 * the paper (grain, mottling, a soft light, folds into flat facets, a vignette). The Poster panel moves, recolours, rewords and
 * textures it; the body text lives below, in code, for the next tweak.
 */
export const POSTER_FRAME = { width: 1040, height: 780 };
/** The Instagram Story frame (9:16): the hall covers it, the sheet is 2.0× and sits a little high, so its top keeps
 * 317 px clear of the story's header and its footer 433 px clear of the reply bar. */
export const STORY_FRAME = { width: 1080, height: 1920 };
const STORY_SHEET = { scale: 2, y: -58 };
export type PosterFormat = 'landscape' | 'story';
export const SHEET = { width: 389.652, height: 584.677 };
const VISUAL = { left: 45.77, top: 83.18, width: 298.109, height: 183.483 };

/** The dotted side rule, from the layer data in rule.ts: the marks in order, one every RULE.step down the strip. */
function SideRule({ style }: { style?: React.CSSProperties }) {
  const x = RULE.width / 2;
  return (
    <svg className="poster__rule" style={style} viewBox={`0 0 ${RULE.width} ${RULE.height}`} width={RULE.width} height={RULE.height} aria-hidden="true">
      {Array.from(RULE_MARKS, (mark, i) => {
        const y = RULE.first + i * RULE.step;
        if (mark === 'D') return <path key={i} d={`M${x} ${y - 1.592}L${x + 1.194} ${y}L${x} ${y + 1.592}L${x - 1.194} ${y}Z`} />;
        return <circle key={i} cx={x} cy={y} r={mark === 'B' ? .557 : .398} />;
      })}
    </svg>
  );
}

/* The paper's noise: an SVG filter rasterised at the device's pixels, tiled; `size` is px per grain at the design
 * size. Fractal noise, desaturated, its contrast raised, alpha forced to 1 so only the grey shows (a mid grey on
 * average, so the overlay and soft-light blends leave the paper's tone alone). */
const noise = (tile: number, frequency: number, octaves: number, seed: number, contrast: number) => `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${tile}' height='${tile}'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${frequency}' numOctaves='${octaves}' seed='${seed}' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncR type='linear' slope='${contrast}' intercept='${(.5 - contrast / 2).toFixed(3)}'/><feFuncG type='linear' slope='${contrast}' intercept='${(.5 - contrast / 2).toFixed(3)}'/><feFuncB type='linear' slope='${contrast}' intercept='${(.5 - contrast / 2).toFixed(3)}'/><feFuncA type='discrete' tableValues='1'/></feComponentTransfer></filter><rect width='100%' height='100%' fill='#808080' filter='url(#n)'/></svg>`)}")`;
const GRAIN = noise(256, .9, 3, 7, 1.8), MOTTLE = noise(512, .012, 2, 3, 1.2);
const pct = (n: number) => `${n.toFixed(2)}%`;
const black = (a: number) => `rgba(0,0,0,${Math.max(0, a).toFixed(3)})`, white = (a: number) => `rgba(255,255,255,${Math.max(0, a).toFixed(3)})`;

/** The sheet's paper, from the Poster panel's Paper folder. Grain and mottling first. Then one soft light across
 * the sheet. Then the folds: each splits the sheet along a line into two flat facets, the one before the line
 * shaded (multiply, a few %) and the one past it lifted (soft light), meeting at a crisp edge; along the line a
 * hair of shadow and a hair of light, the crease itself. Facets of several folds multiply, so the sheet breaks into
 * planes of slightly different tone, as creased paper does. Then a vignette. Nothing animates. */
function Paper({ v }: { v: PosterValues['Paper'] }) {
  const e = v.edge, hair = .18, line = v.line / 100;
  const folds = [[v.fold1 / 100, v.fold1Angle, v.fold1Pos], [v.fold2 / 100, v.fold2Angle, v.fold2Pos], [v.fold3 / 100, v.fold3Angle, v.fold3Pos]].filter(([k]) => k > 0) as [number, number, number][];
  const facetShade = folds.map(([k, a, p]) => `linear-gradient(${a}deg, ${black(.09 * k)} 0%, ${black(.09 * k)} ${pct(p - e)}, ${black(0)} ${pct(p + e)})`);
  const facetLight = folds.map(([k, a, p]) => `linear-gradient(${a}deg, ${white(0)} ${pct(p - e)}, ${white(.45 * k)} ${pct(p + e)}, ${white(.45 * k)} 100%)`);
  const creaseShade = folds.map(([k, a, p]) => `linear-gradient(${a}deg, ${black(0)} ${pct(p - hair)}, ${black(.28 * k * line)} ${pct(p - hair / 2)}, ${black(.28 * k * line)} ${pct(p)}, ${black(0)} ${pct(p)})`);
  const creaseLight = folds.map(([k, a, p]) => `linear-gradient(${a}deg, ${white(0)} ${pct(p)}, ${white(.9 * k * line)} ${pct(p)}, ${white(.9 * k * line)} ${pct(p + hair / 2)}, ${white(0)} ${pct(p + hair)})`);
  const light = v.light / 100;
  const layers = (list: string[]) => (list.length ? list.join(', ') : 'none');
  return (
    <div className="poster__paper" aria-hidden="true">
      <div className="poster__grain" style={{ backgroundImage: GRAIN, backgroundSize: `${256 * v.grainSize}px ${256 * v.grainSize}px`, opacity: v.grain / 100 }} />
      <div className="poster__mottle" style={{ backgroundImage: MOTTLE, backgroundSize: `${512 * v.mottleSize / 60}px ${512 * v.mottleSize / 60}px`, opacity: v.mottle / 100 }} />
      <div className="poster__light" style={{ backgroundImage: `linear-gradient(${v.lightAngle}deg, ${black(.5 * light)} 0%, ${black(0)} 45%, ${white(0)} 55%, ${white(.7 * light)} 100%)` }} />
      <div className="poster__shade" style={{ backgroundImage: layers(facetShade) }} />
      <div className="poster__light" style={{ backgroundImage: layers(facetLight) }} />
      <div className="poster__shade" style={{ backgroundImage: layers(creaseShade) }} />
      <div className="poster__light" style={{ backgroundImage: layers(creaseLight) }} />
      <div className="poster__vignette" style={{ opacity: v.vignette / 100 }} />
    </div>
  );
}

const hex = (color: string, alpha: number) => {
  const n = parseInt(color.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};

export function PosterView({ sky, tab, tracking, animals, onAction, format = 'landscape' }: { sky: SkyValues; tab: Tab; tracking: TrackingValues; animals: Animal[] | null; onAction: (path: string) => void; format?: PosterFormat }) {
  const dial = useDialKitController('Poster', POSTER_PANEL, { id: POSTER_ID, persist: true, onAction });
  const v = dial.values;
  const inset = v.Visual.inset;
  // The overlays are drawn for the full frame; off (the default) the box shows the animals alone.
  // (DialKit types a toggle by its default, so the quiet copy is asserted.)
  const skyInBox = v.Visual.tracking ? sky : ({ ...sky, Grid: { ...sky.Grid, enabled: false, showLoopBox: false }, Text: { ...sky.Text, edge: '', name: false, data: false }, Markers: { ...sky.Markers, enabled: false } } as unknown as SkyValues);
  const sheetStyle = {
    '--paper': v.Colours.paper, '--ink': v.Colours.ink, '--accent': v.Colours.accent, '--body': v.Colours.body,
    transform: format === 'story'
      ? `translate(calc(-50% + ${v.Layout.x}px), calc(-50% + ${STORY_SHEET.y + v.Layout.y}px)) scale(${STORY_SHEET.scale * v.Layout.scale})`
      : `translate(calc(-50% + ${v.Layout.x}px), calc(-50% + ${v.Layout.y}px)) scale(${v.Layout.scale})`,
  } as React.CSSProperties;
  return (
    <div className={`poster-frame${format === 'story' ? ' poster-frame--story' : ''}`} style={{ '--overlay': v.Background.overlay / 100 } as React.CSSProperties}>
      {v.Background.hall && <img className="poster-frame__hall" src="/projects/recent-01/dot/hall.webp" alt="" draggable={false} style={format === 'story' ? undefined : { top: v.Background.offsetY }} />}
      <div className="poster" style={sheetStyle}>
        {v.Ornaments.corners && (['tl', 'tr', 'bl', 'br'] as const).map(corner => (
          <img key={corner} className={`poster__corner poster__corner--${corner}`} src="/projects/recent-01/dot/corner.webp" alt="" draggable={false} style={{ opacity: v.Ornaments.cornerOpacity / 100 }} />
        ))}
        <div
          className={`poster__visual${v.Visual.shade ? '' : ' poster__visual--bare'}`}
          style={{ left: VISUAL.left + inset, top: VISUAL.top + inset, width: VISUAL.width - inset * 2, height: VISUAL.height - inset * 2, borderRadius: v.Visual.radius, background: hex(v.Visual.fill, v.Visual.fillOpacity / 100) }}
        >
          <div className="poster__motion" style={{ transform: `scale(${v.Visual.motion})` }}>
            <DotSequence sky={skyInBox} tab={tab} tracking={v.Visual.tracking ? tracking : null} animals={animals} bare={!v.Visual.shade} />
          </div>
        </div>
        {v.Ornaments.rules && <>
          <SideRule style={{ left: 18.31, top: 153.63, opacity: v.Ornaments.ruleOpacity / 100 }} />
          <SideRule style={{ left: 367.36, top: 153.63, opacity: v.Ornaments.ruleOpacity / 100 }} />
        </>}
        <img className="poster__type" src={TYPE_URL} alt={TYPE_LABEL} draggable={false} />
        <Paper v={v.Paper} />
      </div>
    </div>
  );
}

// Draws one exported Figma layer tree (cards.json) as positioned DOM + inline SVG.
// Every layer keeps its Figma name in data-name, so motion code can target it later
// (for example `[data-name="Window (colour reveal)"]`).
import { Fragment, useId, type CSSProperties, type ReactNode } from 'react';
import portrait from '../assets/ovid-bust.webp';

type Paint = [string, number, string | 0];
type Stroke = { p: Paint; w: number; al: 'INSIDE' | 'OUTSIDE' | 'CENTER'; cap?: string; join?: string; dash?: number[] };
type PathEntry = [string, 'NONZERO' | 'EVENODD'] | { tpl: string; pts: string; r: 'NONZERO' | 'EVENODD' };
type Seg = [string, string, string, number, string, number, string | number, string | number, string | 0];
export type SceneNode = {
  t: 'FRAME' | 'GROUP' | 'VECTOR' | 'RECTANGLE' | 'ELLIPSE' | 'TEXT';
  n: string;
  x: number; y: number; w: number; h: number;
  m?: [number, number, number, number];
  o?: number;
  bl?: string;
  fx?: string;
  clip?: 1;
  mask?: string;
  r?: number;
  rr?: [number, number, number, number];
  f?: Paint[];
  s?: Stroke;
  d?: PathEntry[];
  tx?: { al: 'LEFT' | 'CENTER' | 'RIGHT'; va: string; ar: string; seg: Seg[] };
  k?: SceneNode[];
};

const BLEND: Record<string, CSSProperties['mixBlendMode']> = {
  MULTIPLY: 'multiply', SCREEN: 'screen', OVERLAY: 'overlay', DARKEN: 'darken', LIGHTEN: 'lighten',
  COLOR: 'color', LUMINOSITY: 'luminosity', HUE: 'hue', SATURATION: 'saturation',
  COLOR_BURN: 'color-burn', COLOR_DODGE: 'color-dodge', SOFT_LIGHT: 'soft-light', HARD_LIGHT: 'hard-light',
  DIFFERENCE: 'difference', EXCLUSION: 'exclusion',
};

/** Expands a compact dot cloud (one template path stamped at many points) into a full path. */
function expand(p: PathEntry): [string, string] {
  if (Array.isArray(p)) return [p[0], p[1]];
  const pts = p.pts.split(',').map((s) => s.trim().split(' ').map(Number));
  const out: string[] = [];
  for (const [px, py] of pts) {
    let i = 0;
    out.push(p.tpl.replace(/-?\d*\.?\d+(e-?\d+)?/g, (m) => String(Math.round((+m + (i++ % 2 ? py : px)) * 100) / 100)));
  }
  return [out.join(''), p.r];
}

const rule = (r: string) => (r === 'EVENODD' ? 'evenodd' : 'nonzero');
const cap = (c?: string): 'round' | 'square' | 'butt' => (c === 'ROUND' ? 'round' : c === 'SQUARE' ? 'square' : 'butt');
const join = (j?: string): 'round' | 'bevel' | 'miter' => (j === 'ROUND' ? 'round' : j === 'BEVEL' ? 'bevel' : 'miter');

/**
 * Layers whose pieces move on their own in the motion (bars, wedges, dots, marks). Each sub-path of
 * these is drawn as its own <path data-sub>, so animate.ts can transform it.
 */
export const SPLIT = new Set([
  'Estimates', 'Leaders', // van Langren
  'Advance hatch', 'Temp points', // Minard
  'Wheat', 'Wheat outline', // Playfair
  'Disease', 'Disease hatch', 'Disease outline', 'Other causes', 'Wounds', 'Wounds outline', // Nightingale
  'Deaths', // Snow
  'Families', // Galton
]);

/** The shape outline of a node, as SVG children (used for fills, strokes, clips and masks). */
function shapeEls(node: SceneNode, props: Record<string, unknown> = {}, inset = 0): ReactNode {
  if (node.t === 'VECTOR') {
    const split = SPLIT.has(node.n);
    return (node.d ?? []).map((p, i) => {
      const [d, r] = expand(p);
      if (split) return d.split(/(?=M)/).map((sub, j) => <path key={`${i}-${j}`} data-sub="" d={sub} fillRule={rule(r)} clipRule={rule(r)} {...props} />);
      return <path key={i} d={d} fillRule={rule(r)} clipRule={rule(r)} {...props} />;
    });
  }
  if (node.t === 'ELLIPSE') {
    if (node.d) return node.d.map((p, i) => { const [d, r] = expand(p); return <path key={i} d={d} fillRule={rule(r)} {...props} />; });
    return <ellipse cx={node.w / 2} cy={node.h / 2} rx={Math.max(0, node.w / 2 - inset)} ry={Math.max(0, node.h / 2 - inset)} {...props} />;
  }
  // RECTANGLE
  const r = Math.max(0, (node.r ?? 0) - inset);
  return <rect x={inset} y={inset} width={Math.max(0, node.w - inset * 2)} height={Math.max(0, node.h - inset * 2)} rx={r} {...props} />;
}

/** Figma effects used in this section, with their exact Figma values. */
function EffectDefs({ id, kind }: { id: string; kind: 'shadow' | 'noise' }) {
  if (kind === 'shadow') {
    // "Inner line — mask": drop shadow y 1.38 blur 2.76 #000 10%, and blur 1.38 #000 25% (std dev = blur / 2)
    return (
      <filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.38" />
        <feOffset dy="1.38" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.1 0" result="s1" />
        <feGaussianBlur in="SourceAlpha" stdDeviation="0.69" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.25 0" result="s2" />
        <feMerge result="sh"><feMergeNode in="s1" /><feMergeNode in="s2" /></feMerge>
        {/* "Show shadow behind node" is off in Figma: the shadow is cut away under the line itself */}
        <feComposite in="sh" in2="SourceAlpha" operator="out" result="cut" />
        <feMerge><feMergeNode in="cut" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    );
  }
  // "Paper": monotone noise, size 0.6, density 45 %, #253F75 at 8 %. The grain is finer than a
  // pixel, so Figma shows it as a faint, even tooth: about 1.5 levels darker on average.
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="7" stitchTiles="stitch" result="t" />
      <feColorMatrix in="t" values="0 0 0 0 0.145  0 0 0 0 0.247  0 0 0 0 0.459  0.05 0 0 0 -0.017" result="n" />
      <feComposite in="n" in2="SourceGraphic" operator="in" result="g" />
      <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="g" /></feMerge>
    </filter>
  );
}

function ShapeNode({ node }: { node: SceneNode }) {
  const uid = useId().replace(/:/g, '');
  const fills = node.f ?? [];
  const s = node.s;
  const shadow = node.fx?.includes('DROP_SHADOW');
  const noise = node.fx?.includes('NOISE');
  const isPath = node.t === 'VECTOR' || (node.t === 'ELLIPSE' && !!node.d);
  const defs: ReactNode[] = [];
  const body: ReactNode[] = [];

  fills.forEach((p, i) => {
    if (p[0] === 'img') {
      // Ovid portrait: image fill (FILL), black & white, +5 % exposure, +12 % contrast.
      defs.push(<clipPath key={`ic${i}`} id={`${uid}ic${i}`}>{shapeEls(node)}</clipPath>);
      body.push(
        <image key={`f${i}`} href={portrait} x={0} y={0} width={node.w} height={node.h} preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${uid}ic${i})`} style={{ filter: 'grayscale(1) brightness(1.05) contrast(1.12)' }} />,
      );
      return;
    }
    const [color, op] = p;
    body.push(<g key={`f${i}`} fill={color} fillOpacity={op}>{shapeEls(node)}</g>);
  });

  if (s) {
    const sp = { fill: 'none', stroke: s.p[0], strokeOpacity: s.p[1], strokeLinecap: cap(s.cap), strokeLinejoin: join(s.join), strokeDasharray: s.dash?.join(' ') };
    if (!isPath) {
      // Rectangles and ellipses: move the outline in or out by half the weight.
      const inset = s.al === 'INSIDE' ? s.w / 2 : s.al === 'OUTSIDE' ? -s.w / 2 : 0;
      body.push(<g key="s" {...sp} strokeWidth={s.w}>{shapeEls(node, {}, inset)}</g>);
    } else if (s.al === 'CENTER') {
      body.push(<g key="s" {...sp} strokeWidth={s.w}>{shapeEls(node)}</g>);
    } else {
      // INSIDE / OUTSIDE on a path: stroke twice the weight, then keep only the inner or outer half.
      // Each dark "— gold" line sits under a white "— mask" line that covers its edge half. Pulling
      // the dark line 0.6 px back from that shared edge stops its anti-aliased fringe from showing
      // as a grey hairline (Figma draws those edges clean).
      const erode = / — gold$/.test(node.n) ? 1.2 : 0;
      const pad = s.w * 2 + 4;
      const inside = s.al === 'INSIDE';
      defs.push(
        <mask key="sm" id={`${uid}sm`} maskUnits="userSpaceOnUse" x={-pad} y={-pad} width={node.w + pad * 2} height={node.h + pad * 2}>
          {!inside && <rect x={-pad} y={-pad} width={node.w + pad * 2} height={node.h + pad * 2} fill="#fff" />}
          <g fill={inside ? '#fff' : '#000'}>{shapeEls(node)}</g>
          {erode > 0 && <g fill="none" stroke="#000" strokeWidth={erode} strokeLinejoin="round">{shapeEls(node)}</g>}
        </mask>,
      );
      body.push(<g key="s" {...sp} strokeWidth={s.w * 2} mask={`url(#${uid}sm)`}>{shapeEls(node)}</g>);
    }
  }

  if (shadow) defs.push(<EffectDefs key="fx" id={`${uid}fx`} kind="shadow" />);
  if (noise) defs.push(<EffectDefs key="fx" id={`${uid}fx`} kind="noise" />);

  const blend = fills.length === 1 && fills[0][2] ? BLEND[fills[0][2] as string] : undefined;
  return (
    <svg
      data-name={node.n}
      className="lyr"
      width={node.w}
      height={node.h}
      viewBox={`0 0 ${node.w} ${node.h}`}
      style={{ ...boxStyle(node), overflow: 'visible', mixBlendMode: blend ?? boxStyle(node).mixBlendMode }}
    >
      {defs.length > 0 && <defs>{defs}</defs>}
      {shadow || noise ? <g filter={`url(#${uid}fx)`}>{body}</g> : body}
    </svg>
  );
}

const FONT: Record<string, string> = {
  'Libre Caslon Text': "'Libre Caslon Text', Georgia, serif",
  Inter: "'Inter Variable', Inter, -apple-system, sans-serif",
  'Iowan Old Style': "var(--serif)",
};

function TextNode({ node }: { node: SceneNode }) {
  const tx = node.tx!;
  const [chars, family, style, size, color, op, ls] = tx.seg[0];
  const weight = /Bold/.test(style) ? 700 : /Semi/.test(style) ? 600 : /Medium/.test(style) ? 500 : 400;
  const letterSpacing = typeof ls === 'string' ? `${parseFloat(ls) / 100}em` : `${ls}px`;
  const justify = tx.al === 'CENTER' ? 'center' : tx.al === 'RIGHT' ? 'flex-end' : 'flex-start';
  const rgba = op < 1 ? hexA(color, op) : color;
  return (
    <div
      data-name={node.n}
      className="lyr txt"
      style={{
        ...boxStyle(node),
        justifyContent: justify,
        fontFamily: FONT[family] ?? family,
        fontWeight: weight,
        fontStyle: /Italic/.test(style) ? 'italic' : 'normal',
        fontSize: size,
        lineHeight: `${node.h}px`,
        letterSpacing,
        color: rgba,
      }}
    >
      {/* Figma's text box ends at the last glyph; CSS adds letter spacing after it too, so take that back */}
      <span style={ls && parseFloat(String(ls)) !== 0 ? { marginRight: `calc(-1 * ${letterSpacing})` } : undefined}>{tx.seg.length === 1 ? chars : tx.seg.map((sg, i) => <Fragment key={i}>{sg[0]}</Fragment>)}</span>
    </div>
  );
}

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

// Layers are placed with the CSS `translate` property instead of left/top: Chrome rounds the
// left/top of an <svg> to whole pixels, which moves hairlines by up to half a pixel. `translate`
// keeps Figma's fractional positions, and it stacks with any `transform` that motion adds later.
function boxStyle(node: SceneNode): CSSProperties {
  const st: CSSProperties = { left: 0, top: 0, width: node.w, height: node.h, translate: `${node.x}px ${node.y}px` };
  if (node.m) st.transform = `matrix(${node.m.join(', ')}, 0, 0)`;
  if (node.o !== undefined) st.opacity = node.o;
  if (node.bl && BLEND[node.bl]) st.mixBlendMode = BLEND[node.bl];
  return st;
}

/** An alpha-mask layer clips every sibling above it, like Figma's "Use as mask". */
function maskStyle(mask: SceneNode, parent: SceneNode): CSSProperties {
  const paths = (mask.d ?? []).map((p) => {
    const [d, r] = expand(p);
    return `<path d='${d}' fill-rule='${rule(r)}'/>`;
  }).join('');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${parent.w}' height='${parent.h}' viewBox='0 0 ${parent.w} ${parent.h}'><g transform='translate(${mask.x} ${mask.y})'>${paths}</g></svg>`;
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  return {
    left: 0, top: 0, width: parent.w, height: parent.h,
    WebkitMaskImage: url, maskImage: url,
    WebkitMaskSize: '100% 100%', maskSize: '100% 100%',
    WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
  };
}

function Children({ node }: { node: SceneNode }) {
  const kids = node.k ?? [];
  const at = kids.findIndex((c) => c.mask);
  if (at < 0) return <>{kids.map((c, i) => <SceneLayer key={i} node={c} />)}</>;
  const mask = kids[at];
  return (
    <>
      {kids.slice(0, at).map((c, i) => <SceneLayer key={i} node={c} />)}
      <div className="lyr" data-name={`${mask.n} (mask)`} style={maskStyle(mask, node)}>
        {kids.slice(at + 1).map((c, i) => <SceneLayer key={i} node={c} />)}
      </div>
    </>
  );
}

export function SceneLayer({ node }: { node: SceneNode }) {
  if (node.t === 'TEXT') return <TextNode node={node} />;
  if (node.t === 'FRAME' || node.t === 'GROUP') {
    const fill = node.f?.find((p) => p[0] !== 'img');
    return (
      <div
        data-name={node.n}
        className="lyr"
        style={{ ...boxStyle(node), overflow: node.clip ? 'hidden' : undefined, background: fill ? hexA(fill[0], fill[1]) : undefined }}
      >
        <Children node={node} />
      </div>
    );
  }
  return <ShapeNode node={node} />;
}

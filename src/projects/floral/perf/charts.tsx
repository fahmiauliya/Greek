/*
 * The line chart (Figma 595:2086), the segmented bar (595:2211) and the gauge (595:2540), drawn in SVG from their
 * data so they can animate. Every coordinate is in the card's own units, as Figma has them; the data arrays map
 * onto Figma's paths exactly (the 10 points 47.237 apart, 1.8446 units per conversation). Every hover position
 * comes from the same x-scale as the points, `xAt`, never from a label's box. Both points carry a white ring;
 * the Resolved one a soft dark radial halo as well.
 */
export const INVOLVED = [42, 48, 48, 55, 50, 50, 56, 52, 58, 52];
export const RESOLVED = [20, 22, 22, 26, 24, 21, 24, 26, 28, 25];
export const DAYS = ['Sep 4', 'Sep 7', 'Sep 10', 'Sep 13', 'Sep 16', 'Sep 19', 'Sep 22', 'Sep 25', 'Sep 28', 'Oct 1'];
export const DATES = ['Thu, Sep 4, 2025', 'Sun, Sep 7, 2025', 'Wed, Sep 10, 2025', 'Sat, Sep 13, 2025', 'Tue, Sep 16, 2025', 'Fri, Sep 19, 2025', 'Mon, Sep 22, 2025', 'Thu, Sep 25, 2025', 'Sun, Sep 28, 2025', 'Wed, Oct 1, 2025'];
export const HOVER_DAY = 6;                         // Sep 22, the design's hover
export const CHART = { width: 467.89, height: 208.79, x0: 25.16, plotWidth: 425.129, yTop: 35.01, yBottom: 182.58, max: 80 };
export const GRID_Y = [35.2, 72.3, 109.41, 146.51, 183.62];          // the 80, 60, 40, 20 and 0 gridlines' tops
export const GRID_X = [72.39, 119.61, 166.84, 214.07, 261.37, 308.6, 355.83, 403.05];
export const TOOLTIP = { dx: 9.0, top: 72.87, width: 94.333 };      // 9 units off the guide, as Figma places it
export const INDICATOR_WIDTH = 25.156;

const fmt = (v: number) => Number(v.toFixed(3));
export const xAt = (u: number) => CHART.x0 + u * CHART.plotWidth / 9;
export const yOf = (v: number) => CHART.yBottom - v / CHART.max * (CHART.yBottom - CHART.yTop);
/** A series' height at a fractional day, along its straight segments. */
export function yAt(series: number[], u: number) {
  const i = Math.max(0, Math.min(8, Math.floor(u))), f = u - i;
  return yOf(series[i]) + (yOf(series[i + 1]) - yOf(series[i])) * f;
}
export const linePath = (series: number[]) => series.map((v, i) => `${i ? 'L' : 'M'} ${fmt(xAt(i))} ${fmt(yOf(v))}`).join(' ');
export const areaPath = (series: number[]) => `${linePath(series)} L ${fmt(xAt(9))} ${fmt(CHART.yBottom)} L ${fmt(xAt(0))} ${fmt(CHART.yBottom)} Z`;

/** The x reached when a fraction of a line's length has been drawn, so the area can follow the stroke. */
export function drawnX(series: number[], p: number) {
  const lengths = series.slice(1).map((v, i) => Math.hypot(xAt(i + 1) - xAt(i), yOf(v) - yOf(series[i])));
  const total = lengths.reduce((a, b) => a + b, 0);
  let left = Math.max(0, Math.min(1, p)) * total;
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]) return xAt(i) + (xAt(i + 1) - xAt(i)) * (left / lengths[i]);
    left -= lengths[i];
  }
  return xAt(9);
}
/** The change from the day before, as the tooltip shows it (12.0% for 56 after 50). */
export const trendOf = (series: number[], day: number) => day === 0 ? 0 : (series[day] - series[day - 1]) / series[day - 1] * 100;

/** The tooltip's left edge for a hover at x: 9 units right of the guide on the days where that fits inside the
 * plot (Sep 4 … Sep 22), 9 units left of it (by its width) on the rest (Sep 25 … Oct 1). The swap happens during
 * the glide between the last fitting day and the first that does not, as a smooth blend, so every day rests with
 * the tooltip fully on one side and nothing jumps. */
export const FLIP_DAY = Array.from({ length: 10 }, (_, i) => i).find(i => xAt(i) + TOOLTIP.dx + TOOLTIP.width > CHART.x0 + CHART.plotWidth) ?? 10;
export function tooltipLeft(x: number, flipDay = FLIP_DAY) {
  const right = x + TOOLTIP.dx, left = x - TOOLTIP.dx - TOOLTIP.width;
  if (flipDay >= 10 || flipDay === 0) return flipDay === 0 ? left : right;
  const from = xAt(flipDay - 1) + 4, to = xAt(flipDay) - 4;
  const s = Math.max(0, Math.min(1, (x - from) / (to - from))), ease = s * s * (3 - 2 * s);
  return right + (left - right) * ease;
}

/** A soft ease-out (cubic-bezier(.22, 1, .36, 1)) as a function of time 0 → 1. */
export function easeOut(t: number) {
  if (t <= 0) return 0; if (t >= 1) return 1;
  const [x1, y1, x2, y2] = [.22, 1, .36, 1];
  const bx = (s: number) => 3 * x1 * s * (1 - s) ** 2 + 3 * x2 * s * s * (1 - s) + s ** 3;
  const by = (s: number) => 3 * y1 * s * (1 - s) ** 2 + 3 * y2 * s * s * (1 - s) + s ** 3;
  let lo = 0, hi = 1, s = t;
  for (let k = 0; k < 24; k++) { s = (lo + hi) / 2; if (bx(s) < t) lo = s; else hi = s; }
  return by(s);
}
/** A sine ease-in-out, 0 → 1. */
export const easeInOut = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : .5 - .5 * Math.cos(Math.PI * t);

const INDICATOR = 'M 22.64 0 C 23.335 0 23.898 0.563 23.898 1.258 C 23.898 1.952 24.461 2.516 25.156 2.516 L 0 2.516 C 0.695 2.516 1.258 1.952 1.258 1.258 C 1.258 0.563 1.821 0 2.516 0 L 22.64 0 Z';

/** The chart's SVG: gridlines, the two lines and the area, and the hover's moving parts (guide, points, indicator).
 * The driver moves the hover group by `translate` and draws the lines by stroke-dashoffset; the line paths have
 * pathLength 1 so the offset is a fraction. */
export function LineChartSvg() {
  const hx = xAt(HOVER_DAY);
  return <svg className="pfd-chart" width={CHART.width} height={CHART.height} viewBox={`0 0 ${CHART.width} ${CHART.height}`} aria-hidden="true">
    <defs>
      <linearGradient id="pfd-area-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fa500f" stopOpacity=".14" /><stop offset="1" stopColor="#fa500f" stopOpacity="0" /></linearGradient>
      <radialGradient id="pfd-halo" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#44403b" /><stop offset="1" stopColor="#44403b" stopOpacity="0" /></radialGradient>
    </defs>
    {GRID_Y.map((y, i) => <rect key={`h${i}`} x={CHART.x0} y={y} width={CHART.plotWidth} height=".629" fill="#fafafa" />)}
    {GRID_X.map((x, i) => <rect key={`v${i}`} x={x} y="35.22" width=".629" height="148.418" fill="#fafafa" />)}
    <path className="pfd-area" d={areaPath(INVOLVED)} fill="url(#pfd-area-fill)" />
    <path className="pfd-line pfd-line-res" d={linePath(RESOLVED)} fill="none" stroke="#44403b" strokeWidth=".629" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
    <path className="pfd-line pfd-line-inv" d={linePath(INVOLVED)} fill="none" stroke="#fa500f" strokeWidth=".629" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
    <g className="pfd-guide" style={{ translate: `${fmt(hx)}px 0` }}>
      <line x1="0" x2="0" y1={CHART.yTop} y2={CHART.yBottom} stroke="#a8a29e" strokeWidth=".629" strokeDasharray="2.516 2.516" />
    </g>
    <g className="pfd-pt pfd-pt-res" style={{ translate: `${fmt(hx)}px ${fmt(yOf(RESOLVED[HOVER_DAY]))}px` }}>
      <circle r="6.289" fill="url(#pfd-halo)" opacity=".16" /><circle r="3.773" fill="#fff" /><circle r="3.145" fill="#44403b" /><circle r="2.515" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="1.26" />
    </g>
    <g className="pfd-pt pfd-pt-inv" style={{ translate: `${fmt(hx)}px ${fmt(yOf(INVOLVED[HOVER_DAY]))}px` }}>
      <circle r="3.773" fill="#fff" /><circle r="3.145" fill="#fa500f" /><circle r="2.515" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="1.26" />
    </g>
    <g className="pfd-indicator" style={{ translate: `${fmt(hx - INDICATOR_WIDTH / 2)}px 206.28px` }}><path d={INDICATOR} fill="#fa500f" /></g>
  </svg>;
}

/** The "Not involved" bar's three segments: 297, 189 and 107 of 593 across 201.245 units (2.516 apart). The driver
 * sets each one's width by scaleX from its left edge and slides the following ones along, so the bar's length
 * never changes. */
export const BAR = { inner: 201.245, gap: 2.516 };
export const SEGMENTS = [{ name: 'Routed', color: '#fa500f' }, { name: 'Paused', color: '#fdba8c' }, { name: 'Language', color: '#a8a29e' }];
export const segmentWidths = (values: number[]) => { const total = values.reduce((a, b) => a + b, 0); return values.map(v => v / total * BAR.inner); };
export function SegmentedBar({ values }: { values: number[] }) {
  const widths = segmentWidths(values);
  return <div className="pfd-bar" aria-label={`Not involved: Routed ${values[0]}, Paused ${values[1]}, Language ${values[2]}`} role="img">
    {SEGMENTS.map((s, i) => <i key={s.name} className="pfd-seg" style={{ width: fmt(widths[i]), background: s.color }} />)}
  </div>;
}

/** The gauge arc (Figma 595:2541): a 170.521 × 87.017 semicircle stroked 6.289 with round caps, the #f0eeec
 * track under the #fa500f arc. The arc is the same semicircle with pathLength 1; the driver sets its dashoffset
 * to 1 − the involvement rate, which at 68.4% ends where Figma's orange path ends. */
export const GAUGE = { x: 17.877, y: 14.386, width: 170.521, height: 87.017 };
const ARC = 'M 0 87.017 C 0 63.938 8.983 41.805 24.972 25.487 C 40.962 9.168 62.648 0 85.261 0 C 107.873 0 129.559 9.168 145.549 25.487 C 161.538 41.805 170.521 63.938 170.521 87.017';
export function GaugeSvg() {
  return <svg className="pfd-gauge-svg" width="206.276" height="117.894" viewBox="0 0 206.276 117.894" aria-hidden="true">
    <g transform={`translate(${GAUGE.x} ${GAUGE.y})`}>
      <path d={ARC} fill="none" stroke="#f0eeec" strokeWidth="6.289" strokeLinecap="round" />
      <path className="pfd-gauge-fill" d={ARC} fill="none" stroke="#fa500f" strokeWidth="6.289" strokeLinecap="round" pathLength={1} strokeDasharray="1" />
    </g>
  </svg>;
}

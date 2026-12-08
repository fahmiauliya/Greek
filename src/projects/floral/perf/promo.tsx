import { Flower } from './flower/Flower';

/*
 * The sidebar's "New: AI Insights" card illustration, Figma 595:1672 (105.653 × 67): a warm panel under an orange
 * gradient, four blurred light rays, twelve blurred sparkle dots, a blurred orange glow and the glossy app icon
 * (595:1692) holding the flower. Every layer is Figma's, as code. The driver twinkles the dots by scale, floats
 * the icon, breathes the glow, drifts each of the four rays sideways and in width at its own slow pace so the light
 * never sits still, and sweeps one soft diagonal band across the card with a glossy highlight crossing the tile in step.
 */
const RAYS = [
  { d: 'M 0 82.777 L 31.444 0 L 46.538 0 L 15.093 82.777 Z', x: -6.407, y: -8.986, a: .16 },
  { d: 'M 0 82.777 L 31.444 0 L 47.796 0 L 16.351 82.777 Z', x: 58.368, y: -8.986, a: .12 },
  { d: 'M 0 83.013 L 31.308 0 L 41.507 0 L 10.198 83.013 Z', x: -3.892, y: -9.222, a: .16 },
  { d: 'M 0 82.777 L 31.444 0 L 35.218 0 L 3.773 82.777 Z', x: 62.771, y: -8.986, a: .12 },
];
// Each dot's box (x, y, width, height) and whether Figma blurs it (0.629).
const DOTS: [number, number, number, number, boolean][] = [
  [7.931, 10.145, 1.509, 2.207, true], [18.246, 27.068, 1.006, 1.472, true], [29.439, 8.489, 1.258, 1.839, true], [13.151, 52.729, 1.132, 1.656, true],
  [82.203, 12.077, 1.384, 2.023, true], [93.712, 32.587, 1.006, 1.472, true], [73.462, 54.477, 1.258, 1.839, true], [97.548, 56.592, .88, 1.288, true],
  [39.753, 19.895, .755, 1.104, false], [64.846, 23.481, .88, 1.288, false], [24.66, 41.969, .755, 1.104, true], [87.549, 45.648, .755, 1.104, true],
];
export const PROMO = { width: 105.653, height: 67, icon: { x: 37.396, y: 19.934, size: 30.624, flower: 25.593 }, band: 47.544 };  // the band: 45% of the card's width

export function PromoArt() {
  const { icon } = PROMO;
  return <div className="pfd-promo-art" aria-hidden="true">
    <svg className="pfd-promo-svg" width="105.653" height="67" viewBox="0 0 105.653 67">
      <defs>
        <linearGradient id="pfd-promo-wash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fb8b3c" /><stop offset=".55" stopColor="#fdba8c" stopOpacity=".75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <filter id="pfd-blur-ray" x="-20%" y="-10%" width="140%" height="120%"><feGaussianBlur stdDeviation="1.258" /></filter>
        <filter id="pfd-blur-dot" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation=".3145" /></filter>
        <filter id="pfd-blur-glow" x="-60%" y="-100%" width="220%" height="300%"><feGaussianBlur stdDeviation="6.89" /></filter>
      </defs>
      <rect x="-.118" y=".212" width="105.653" height="73.58" fill="#fff7f0" />
      <rect x=".118" y="-.009" width="107" height="74" fill="#fff" />
      <rect x=".118" y="-.009" width="107" height="74" fill="url(#pfd-promo-wash)" />
      {RAYS.map((ray, i) => <g key={i} className="pfd-promo-ray" transform={`translate(${ray.x} ${ray.y})`}><path d={ray.d} fill="#fff" fillOpacity={ray.a} filter="url(#pfd-blur-ray)" /></g>)}
      {DOTS.map(([x, y, w, h, blur], i) => <ellipse key={i} className="pfd-promo-dot" cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} fill="#fff" fillOpacity=".85" filter={blur ? 'url(#pfd-blur-dot)' : undefined} />)}
      <ellipse className="pfd-promo-glow" cx={25.912 + 53.592 / 2} cy={24.528 + 30.624 / 2} rx="26.796" ry="15.312" fill="#ff731a" fillOpacity=".55" filter="url(#pfd-blur-glow)" />
    </svg>
    <i className="pfd-shine" />
    <div className="pfd-app-icon" style={{ left: icon.x, top: icon.y, width: icon.size, height: icon.size }}>
      <i className="pfd-app-gloss" />
      <div className="pfd-app-flower" style={{ left: (icon.size - icon.flower) / 2, top: (icon.size - icon.flower) / 2, width: icon.flower, height: icon.flower }}>
        <div className="flower-icon" style={{ '--icon-scale': icon.flower / 442.986 } as React.CSSProperties}><Flower label="AI Insights" /></div>
      </div>
      <i className="pfd-tile-shine" />
      <i className="pfd-app-highlight" />
    </div>
  </div>;
}

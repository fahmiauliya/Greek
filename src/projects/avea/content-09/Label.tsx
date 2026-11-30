import type { CSSProperties } from 'react';
import { ease, useOn } from '../kit';
import { Fill } from '../site/AveaSite';
import v516 from './1e8f8.svg';
import v25 from './f16dc.svg';
import v517 from './c24bc.svg';
import v515 from './468a0.svg';
import v17 from './71006.svg';
import v27 from './e9855.svg';
import v444 from './efa7a.svg';
import v430 from './da5b9.svg';
import v431 from './3d98e.svg';
import v432 from './04b18.svg';
import v436 from './d6dc2.svg';
import v31 from './e2f83.svg';
import v372 from './07520.svg';
import v28 from './e994c.svg';
import v30 from './8a79d.svg';
import r651 from './75064.svg';
import r650 from './dd438.svg';
import r649 from './fc6cb.svg';
import barBg from './fc9b1.svg';
import bA from './27f08.svg';
import bB from './b860d.svg';
import bC from './12e06.svg';
import logo from './417a6.svg';

// A label for every robot (fahmi's story frame 404:21263, 425 x 530): Avea's asset label, "The AI brain your robots
// run on every site, every shift.", with its barcode, laid on the faint circuit lines of the brand's board. Once on
// screen the lines come in, the label settles onto them and its barcode prints; then it rests.
type Ln = { src: string; l: number; t: number; w: number; h: number; tf?: string; inset: string; outer?: [number, number] };
const LINES: Ln[] = [
  { src: v516, l: 284.95, t: 235.27, w: 83.164, h: 106.879, tf: 'scaleX(-1)', inset: '0 0 -0.18% -0.23%' },
  { src: v25, l: 138.02, t: -32.7, w: 165.972, h: 204.764, tf: 'scaleX(-1)', inset: '0 -0.23% 0 0' },
  { src: v517, l: 285.25, t: 394.93, w: 165.972, h: 204.764, tf: 'rotate(-90deg)', inset: '0 -0.23% 0 0', outer: [204.764, 165.972] },
  { src: v515, l: -35.84, t: 52.47, w: 165.971, h: 204.764, tf: 'scaleX(-1)', inset: '0 -0.23% 0 0' },
  { src: v17, l: 265.37, t: -30.56, w: 923.812, h: 306.688, tf: 'scaleX(-1)', inset: '0 0 -0.13% 0' },
  { src: v27, l: 267.74, t: 107.45, w: 201.837, h: 68.769, tf: 'scaleX(-1)', inset: '-0.28% 0' },
  { src: v444, l: -64.33, t: 257.23, w: 221.976, h: 0, inset: '-0.39px 0' },
  { src: v430, l: -64.33, t: 63.45, w: 304.179, h: 622.144, tf: 'scaleY(-1)', inset: '0 -0.13%' },
  { src: v431, l: 35.63, t: 318.96, w: 226.468, h: 228.625, tf: 'scaleY(-1)', inset: '0' },
  { src: v432, l: 201.22, t: 331.42, w: 118.491, h: 356.31, tf: 'scaleY(-1)', inset: '0 -0.33% 0 0' },
  { src: v436, l: 112.74, t: 485.89, w: 51.411, h: 106.879, tf: 'scaleY(-1)', inset: '0 -0.2% -0.15% -0.38%' },
  { src: v31, l: 341.06, t: 62.26, w: 51.411, h: 106.879, tf: 'scaleX(-1)', inset: '0 -0.2% -0.15% -0.38%' },
  { src: v372, l: 303.99, t: 23.28, w: 61.41, h: 38.871, tf: 'scaleX(-1)', inset: '-1% 0 0 -0.63%' },
  { src: v28, l: 341.06, t: 109.94, w: 129.07, h: 0, tf: 'scaleX(-1)', inset: '-0.19px 0' },
  { src: v28, l: 341.06, t: 112.8, w: 129.07, h: 0, tf: 'scaleX(-1)', inset: '-0.19px 0' },
  { src: v30, l: 341.04, t: 115.65, w: 128.538, h: 0, tf: 'scaleX(-1)', inset: '-0.19px 0' },
];
// the barcode's bars: [its picture, left %, right %] in the 71.6 x 56.3 code box (top 7.14%, bottom 21.43%)
const BARS: [string, number, number][] = [
  [bA, 5.62, 92.13], [bB, 8.99, 89.89], [bC, 12.36, 84.27], [bB, 17.98, 80.9], [bA, 20.23, 77.53], [bC, 24.72, 71.91], [bA, 30.34, 67.41],
  [bA, 34.83, 62.92], [bA, 39.33, 58.43], [bA, 42.7, 55.06], [bB, 46.07, 52.81], [bB, 50.56, 48.32], [bB, 55.06, 43.82], [bC, 59.55, 37.08],
  [bA, 64.05, 33.71], [bB, 67.42, 31.46], [bA, 70.79, 26.96], [bC, 75.28, 21.35], [bA, 79.78, 17.98], [bC, 85.4, 11.23], [bB, 89.89, 8.99], [bA, 92.13, 5.62],
];
const PLUS = [[135.09, 310.65], [152.3, 327.27], [289.4, 328.45], [134.5, 174.73], [289.4, 174.73]];
const small: CSSProperties = { position: 'absolute', top: 233.49, font: '400 5.935px/1.4 var(--av-sans)', letterSpacing: 0.1187, opacity: 0.6, color: 'var(--av-ink)' };

export default function Label() {
  const on = useOn(120);
  return (
    <div className="av" style={{ position: 'relative', width: 425, height: 530, overflow: 'hidden', background: '#f1f1f1' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: on ? 1 : 0, transition: ease(['opacity'], 1400, 0) }}>
        {LINES.map((x, i) => {
          const [ow, oh] = x.outer || [x.w, x.h];
          return (
            <div key={i} style={{ position: 'absolute', left: x.l, top: x.t, width: ow, height: oh, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ position: 'relative', flex: 'none', width: x.w, height: x.h, transform: x.tf }}>
                <Fill src={x.src} inset={x.inset} />
              </div>
            </div>
          );
        })}
      </div>

      {/* the label */}
      <div style={{ position: 'absolute', inset: 0, opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(12px)', transition: ease(['opacity', 'transform'], 1100, 300) }}>
        <img alt="" src={r651} style={{ position: 'absolute', left: 122.63, top: 163.16, width: 181.304, height: 181.602 }} />
        <img alt="" src={r650} style={{ position: 'absolute', left: 122.91, top: 163.14, width: 180.448, height: 180.448 }} />
        <img alt="" src={r649} style={{ position: 'absolute', left: 130.12, top: 170.36, width: 166.022, height: 166.022 }} />
        <img alt="" src={logo} style={{ position: 'absolute', left: 139.83, top: 181.56, width: 60.635, height: 36.634 }} />
        <p style={{ position: 'absolute', left: 210.46, top: 179.48, width: 75.377, font: '400 7.193px/1.4 var(--av-sans)', letterSpacing: 0.1439, opacity: 0.6, color: 'var(--av-ink)' }}>
          The AI brain<br />your robots run on every site, every shift.</p>
        <p style={{ ...small, left: 139.84 }}>12</p>
        <p style={{ ...small, left: 170.11 }}>20</p>
        <p style={{ ...small, left: 200.37 }}>40</p>
        {PLUS.map(([x, y], i) => (
          <span key={i}>
            <i style={{ position: 'absolute', left: x + 1.02, top: y, width: 0.339, height: 2.374, background: '#000' }} />
            <i style={{ position: 'absolute', left: x, top: y + 1.0175, width: 2.374, height: 0.339, background: '#000' }} />
          </span>
        ))}
        {/* the barcode */}
        <div style={{ position: 'absolute', left: 214.03, top: 269.82, width: 71.61, height: 56.39, overflow: 'hidden' }}>
          <img alt="" src={barBg} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
          {BARS.map(([src, l, r], i) => (
            <Fill key={i} src={src} inset={`7.14% ${r}% 21.43% ${l}%`} style={{ transformOrigin: '50% 0', transform: on ? 'none' : 'scaleY(0)', transition: ease(['transform'], 500, 900 + i * 35) }} />
          ))}
          <p style={{ position: 'absolute', left: '33.71%', right: '32.79%', top: '84.28%', bottom: '5.07%', font: '400 4.829px/normal Inter, var(--av-sans)', color: 'var(--av-ink)', textAlign: 'center', whiteSpace: 'nowrap' }}>12023947</p>
        </div>
      </div>
    </div>
  );
}

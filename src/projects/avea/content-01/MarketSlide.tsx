import type { CSSProperties } from 'react';
import { ease, reducedMotion, useCountUp, useOn } from '../kit';
import peekL from './peek-left.webp';
import peekR from './peek-right.webp';

// Sizing the market (fahmi's "Avea · story v2" 404:17967, 973 x 622): the pitch deck's slides on Avea's blue band, the
// market slide ("Our path through the market", deck slide 27) whole in the middle, its neighbours' edges at the sides.
// Once on screen: the three rings open out, each line runs from its market to its ring and the three sizes count up;
// then it rests.
const W = 817.778, H = 460, X = 77.3, Y = 81;        // the slide, and where it sits in the band
const T = '0.851852';                                // the deck's hairline

// a ring (dashed circle) and a connector: a line from its market's diamond, curving up into its ring's marker
const RINGS = [
  { cx: 445.94, cy: 229.57, r: 86.46, o: 1, dash: '3.4 3.4' },
  { cx: 513.45, cy: 229.78, r: 153.97, o: 0.3, dash: '3.45 3.45' },
  { cx: 581.38, cy: 230, r: 221.9, o: 0.1, dash: '3 3.4' },
];
const LINES = [
  { x0: 144.81, yb: 268.13, xa: 348.2, ytop: 228.94 },
  { x0: 145.03, yb: 336.48, xa: 444.03, ytop: 228.08 },
  { x0: 145.03, yb: 406.54, xa: 513.24, ytop: 234.47 },
];
const MARKS = [381.62, 546.89, 679.78];
const text: CSSProperties = { position: 'absolute', whiteSpace: 'nowrap', textBoxTrim: 'trim-both', textBoxEdge: 'cap alphabetic' } as CSSProperties;

export default function MarketSlide() {
  const on = useOn(120);
  const rm = reducedMotion();
  const a = useCountUp(35, { on, delay: 900, ms: 1400 });
  const b = useCountUp(15, { on, delay: 1050, ms: 1400 });
  const c = useCountUp(37, { on, delay: 1200, ms: 1400 });
  return (
    <div className="av" style={{ position: 'relative', width: 973, height: 622, overflow: 'hidden', background: 'var(--av-band)' }}>
      {/* the neighbouring slides' edges (deck slides 25 and 26) */}
      <img alt="" src={peekL} style={{ position: 'absolute', left: 0, top: Y, width: 27.5, height: H }} />
      <img alt="" src={peekR} style={{ position: 'absolute', left: 945, top: Y, width: 28, height: H }} />

      <div style={{ position: 'absolute', left: X, top: Y, width: W, height: H, background: '#fff', overflow: 'hidden' }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }} aria-hidden="true">
          {/* the dashed lead-in from the left edge */}
          <line x1="0" y1="230" x2="359.48" y2="230" stroke="#000" strokeWidth={T} strokeDasharray="3.39 3.39" strokeDashoffset="-1.7" />
          {RINGS.map((g, i) => (
            <circle key={i} cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#000" strokeOpacity={g.o} strokeWidth={T} strokeDasharray={g.dash}
              style={{ transformOrigin: `${g.cx}px ${g.cy}px`, transform: on ? 'none' : 'scale(.82)', opacity: on ? 1 : 0, transition: ease(['transform', 'opacity'], 1300, 150 + i * 160) }} />
          ))}
          {LINES.map((l, i) => {
            const r = l.yb - l.ytop, xe = l.xa + r, len = (l.xa - l.x0) + (Math.PI * r) / 2;
            return (
              <g key={i}>
                <path d={`M${l.x0} ${l.yb}H${l.xa}A${r} ${r} 0 0 0 ${xe} ${l.ytop}`} fill="none" stroke="#000" strokeWidth={T}
                  strokeDasharray={len} strokeDashoffset={on ? 0 : len} style={{ transition: rm ? 'none' : `stroke-dashoffset 1300ms cubic-bezier(.45,0,.2,1) ${500 + i * 160}ms` }} />
                <path d={`M${l.x0 - 2.459} ${l.yb}l2.459 -2.459l2.459 2.459l-2.459 2.459z`} fill="#000" />
              </g>
            );
          })}
        </svg>

        {/* the markets' markers on the rings */}
        {MARKS.map((x, i) => (
          <div key={i} style={{ position: 'absolute', left: x, top: 222.76, padding: 3.407, background: '#fff', border: `${T}px solid #000`, display: 'flex',
            opacity: on ? 1 : 0, transition: ease(['opacity'], 500, 1500 + i * 160) }}>
            <div style={{ width: 4.259, height: 4.259, background: '#000' }} />
          </div>
        ))}
        <p className="av-d" style={{ ...text, left: 400.37, top: 218.5, fontSize: 23.852, color: '#000' }}>${Math.round(a)} million</p>
        <p className="av-d" style={{ ...text, left: 606.63, top: 218.5, fontSize: 23.852, color: '#000', transform: 'translateX(-50%)' }}>${Math.round(b)} Billion</p>
        <p className="av-d" style={{ ...text, left: 741.52, top: 218.5, fontSize: 23.852, color: '#000', transform: 'translateX(-50%)' }}>${Math.round(c)} billion</p>

        {/* the three markets */}
        <div style={{ position: 'absolute', left: 42.17, top: 253.43, width: 95.833, height: 165.685, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          font: '500 8.519px/1.4 var(--av-sans)', color: 'var(--av-ink)' }}>
          <p style={{ width: 88.167 }}>Early-stage robotics data collection market</p>
          <p style={{ width: 79.222 }}>Industrial robotics manufacturers</p>
          <p style={{ width: 88.167 }}>Vertical robotics systems integrators</p>
        </div>

        {/* its title */}
        <div style={{ position: 'absolute', left: 40.89, top: 40.89, display: 'flex', gap: 3.833, alignItems: 'center' }}>
          <i style={{ width: 2.556, height: 2.556, background: '#000' }} />
          <p style={{ font: '500 6.815px/1.4 var(--av-sans)', letterSpacing: 0.1363, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>Build Demand, Capture Value</p>
        </div>
        <p className="av-d" style={{ position: 'absolute', left: 40.89, top: 56.22, width: 186.13, fontSize: 27.259 }}>Our Path<br />Through <span className="av-b">the Market</span></p>
      </div>
    </div>
  );
}

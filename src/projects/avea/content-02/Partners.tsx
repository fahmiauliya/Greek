import type { CSSProperties } from 'react';
import { ease, useCountUp, useOn } from '../kit';
import stack from './stack.webp';

// Building with design partners (the deck's slide 26, fahmi's Figma 401:181102, 919 x 517): "Partnering on the build",
// the platform as a stack of plates with Solo Tech's mark on top (his drawing, exported at 3x), the partners listed at the left (the first one led
// to the stack), and what they bring at the right. Once on screen: the stack comes up into place, the line runs out
// to them and the two amounts count up; then it rests.
const HAIR = '0.479px solid #e5e5e5';
const amount: CSSProperties = { font: '600 44.035px/1.1 var(--av-display)', textTransform: 'uppercase', whiteSpace: 'nowrap', textBoxTrim: 'trim-both', textBoxEdge: 'cap alphabetic' } as CSSProperties;
const label: CSSProperties = { font: '500 9.573px/1.4 var(--av-sans)', letterSpacing: 0.1915, opacity: 0.5, textTransform: 'uppercase' };

export default function Partners() {
  const on = useOn(120);
  const acv = useCountUp(5, { on, delay: 900, ms: 1100 });
  const loi = useCountUp(40, { on, delay: 1050, ms: 1400 });
  return (
    <div className="av" style={{ position: 'relative', width: 919, height: 517, overflow: 'hidden', background: '#fff' }}>
      <img alt="" src={stack} style={{ position: 'absolute', left: 332, top: 176, width: 255, height: 192,
        transform: on ? 'none' : 'translateY(14px)', opacity: on ? 1 : 0, transition: ease(['transform', 'opacity'], 1200, 100) }} />

      {/* the partners; the first one's line runs to the stack */}
      <i style={{ position: 'absolute', left: 45.95, top: 241.25, width: 3.829, height: 3.829, background: '#000' }} />
      <p style={{ position: 'absolute', left: 55.52, top: 236.46, width: 118.226, font: '500 9.573px/1.4 var(--av-sans)' }}>Solo Tech</p>
      <i style={{ position: 'absolute', left: 109.13, top: 242.83, width: 217.305, height: 0.67, background: '#000', transformOrigin: '0 50%',
        transform: on ? 'none' : 'scaleX(0)', transition: ease(['transform'], 1000, 700) }} />
      <p style={{ position: 'absolute', left: 45.95, top: 286.71, width: 118.226, font: '500 9.573px/1.4 var(--av-sans)', opacity: 0.3 }}>3PL Company</p>
      <p style={{ position: 'absolute', left: 45.95, top: 336.97, width: 118.226, font: '500 9.573px/1.4 var(--av-sans)', opacity: 0.3 }}>Toyota Manufacturing Plant</p>

      {/* the amounts */}
      <div style={{ position: 'absolute', left: 695.95, top: 45.96, width: 177.099, height: 425.038, display: 'flex', flexDirection: 'column' }}>
        {[['[ACV]', `$${Math.round(acv)}k `], ['[LOI]', `$${Math.round(loi)}k `]].map(([l, v], i) => (
          <div key={i} style={{ flex: '1 0 0', minHeight: 1, border: HAIR, padding: 9.573, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <p style={label}>{l}</p>
            <p style={amount}><span className="av-b">{v}</span><span style={{ color: '#000' }}>MRR</span></p>
          </div>
        ))}
      </div>
      <i style={{ position: 'absolute', left: 0, top: 470.81, width: 919, height: 0.479, background: '#e5e5e5' }} />
      <i style={{ position: 'absolute', left: 872.81, top: 0, width: 0.479, height: 517, background: '#e5e5e5' }} />

      {/* its title */}
      <div style={{ position: 'absolute', left: 45.95, top: 45.95, display: 'flex', gap: 4.308, alignItems: 'center' }}>
        <i style={{ width: 2.872, height: 2.872, background: '#000' }} />
        <p style={{ font: '500 7.658px/1.4 var(--av-sans)', letterSpacing: 0.1532, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>Design Partner</p>
      </div>
      <p className="av-d" style={{ position: 'absolute', left: 45.95, top: 63.18, fontSize: 30.633, whiteSpace: 'nowrap' }}><span className="av-b">Partnering </span><span style={{ color: '#000' }}>on the Build</span></p>
      <p style={{ position: 'absolute', left: 45.95, top: 423.19, width: 206.775, font: '300 11.488px/1.4 var(--av-sans)', letterSpacing: 0.2298, color: 'var(--av-grey)' }}>Infrastructure for Robotics &amp; AI gyms across the globe</p>
    </div>
  );
}

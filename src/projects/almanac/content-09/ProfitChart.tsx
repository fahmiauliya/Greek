import { useEffect, useState } from 'react';
import { reducedMotion, useCountUp } from '../kit';
import './profit.css';
import avatar from './avatar.webp';
import profit from './profit.svg';
import volume from './volume.svg';
import chest from './chest.svg';

// Profit over time (fahmi's Portfolio v1.0 373:90435, 425 x 529.7): a trader's profile header (Blissful Design, with
// profit / volume / predictions) over Almanac's Profit/Loss chart: $120.83, the Day / Week / Month / All time tabs and
// the green area chart on its hairline grid. The line draws in left to right once and the value counts up; then still.

// the area's outline (Figma's Vector, in its own 586.69 x 117 box)
const PTS = '0,19.7534 31.0866,62.7549 79.1296,48.3318 128.586,0 176.346,0.986267 225.237,33.2816 273.28,47.0776 321.888,13.5281 371.061,74.3562 419.67,67.1446 467.713,29.8326 516.603,71.5342 564.929,8.82493 586.69,21.9942';
const AREA = `M0 116.999L${PTS.split(' ').join('L')}V116.999`;
const LINE = `M${PTS.split(' ').join('L')}`;
const DATES = [12.96, 61.42, 109.88, 158.33, 206.79, 255.25, 303.71, 352.17];

// the small L marks at a box's corners (a 0.5 px stroke)
const Ls = ({ c, s, o }: { c: string; s: number; o: number }) => (<>
  {(['tl', 'tr', 'bl', 'br'] as const).map((k) => <i key={k} className={`pc-l ${k}`} style={{ width: s, height: s, borderColor: c, [k[0] === 't' ? 'top' : 'bottom']: o, [k[1] === 'l' ? 'left' : 'right']: o }} />)}
</>);

function Stat({ icon, v, label }: { icon: string; v: string; label: string }) {
  return (
    <div className="pc-stat">
      <div>
        <span className="pc-stat-v"><img alt="" src={icon} width={9} height={9} />{v}</span>
        <span className="pc-stat-l">{label}</span>
      </div>
    </div>
  );
}

export default function ProfitChart() {
  const [on, setOn] = useState(reducedMotion());
  useEffect(() => {
    if (reducedMotion()) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true)));
    return () => cancelAnimationFrame(id);
  }, []);
  const v = useCountUp(120.83, { delay: 300, ms: 1800 });
  return (
    <div className="alm pc">
      {/* the frame's hairline grid */}
      <i className="pc-box" style={{ left: 0.4, top: 0, width: 425, height: 117, boxShadow: 'inset 0 .57px #1b1b1b, inset 0 -.565px #1b1b1b' }} />
      <i className="pc-box" style={{ left: 19, top: 0, width: 388, height: 117 }} />
      <i className="pc-box" style={{ left: 19, top: 450, width: 388, height: 117 }} />

      {/* the profile header */}
      <div className="pc-card-out">
        <div className="pc-card">
          <div className="pc-who">
            <span className="pc-av"><img alt="" src={avatar} /><Ls c="#457030" s={2.917} o={-0.25} /></span>
            <div className="pc-name"><b>Blissful Design</b><span>eng@blissful.design</span></div>
            <span className="pc-joined">joined aug,2025</span>
          </div>
          <div className="pc-stats">
            <Stat icon={profit} v="$325.82K" label="PROFIT" />
            <Stat icon={volume} v="8.49M" label="Volume" />
            <Stat icon={chest} v="190,200" label="Predictions" />
          </div>
          <Ls c="#767660" s={2.5} o={-0.25} />
        </div>
      </div>

      {/* Profit/Loss */}
      <div className="pc-sec">
        <div className="pc-sec-in">
          <p className="pc-title">Profit/Loss</p>
          <div className="pc-body">
            <div className="pc-row">
              <div className="pc-val">
                <span className="pc-usd">${v.toFixed(2)}</span>
                <span className="pc-pct">
                  <svg width="7.913" height="7.913" viewBox="0 0 7.91296 7.91296" fill="none" stroke="#17D36F" strokeWidth="0.565212" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M7.17097 1.73069L4.20361 4.69805L2.96721 3.46165L0.741687 5.68717M7.17095 3.70893V1.73069H5.19271" /></svg>
                  120%
                </span>
              </div>
              <div className="pc-tabs">
                <span>Day</span><span>Week</span><span className="on">Month</span><span>all time</span>
              </div>
            </div>
            <div className="pc-chart">
              <svg className="pc-grid" width="573.125" height="141.303" viewBox="0 0 573.125 141.303" aria-hidden="true">
                {[0, 28.2606, 56.5212, 84.7817, 113.042, 141.303].map((y) => <path key={y} d={`M0 ${y}H573.125`} stroke="#fff" strokeWidth="0.565212" opacity="0.1" />)}
              </svg>
              <svg className={`pc-plot${on ? ' on' : ''}`} width="586.69" height="117" viewBox="0 0 586.69 116.999" overflow="visible" aria-hidden="true">
                <defs>
                  <linearGradient id="pc-fill" x1="293.228" y1="1.96637" x2="293.228" y2="120.932" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#639E46" /><stop offset="0.90441" stopColor="#7AB95B" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="pc-stroke" x1="293.345" y1="0" x2="293.345" y2="117" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#639E46" /><stop offset="1" stopColor="#7AB95B" />
                  </linearGradient>
                  <pattern id="pc-dots" patternUnits="userSpaceOnUse" width="2.71302" height="2.71302">
                    <rect x="1.13" y="1.13" width="0.452" height="0.452" fill="#fff" />
                  </pattern>
                  <clipPath id="pc-reveal"><rect className="pc-reveal" x="0" y="-2" width="586.69" height="121" /></clipPath>
                </defs>
                <g clipPath="url(#pc-reveal)">
                  <path d={AREA} fill="url(#pc-fill)" fillOpacity="0.2" />
                  <path d={AREA} fill="url(#pc-dots)" fillOpacity="0.1" />
                </g>
                <path className="pc-line" d={LINE} pathLength={1} fill="none" stroke="url(#pc-stroke)" strokeWidth="0.565212" />
              </svg>
              <div className="pc-dates">{DATES.map((x, i) => <span key={x} style={{ left: x }}>Nov {13 + i}</span>)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

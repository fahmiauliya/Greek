import type { CSSProperties } from 'react';
import { Flash, useCountUp, useOdds } from '../kit';
import { Banner, NavBar, TabsPill, PAGE } from '../chrome';
import './profile.css';
import art from '../content-01/art.png';
import crown from './crown.svg';
import gift from './gift.svg';
import coin from './coin.svg';
import chart from './chart.svg';
import chest from './chest.svg';
import info from './info.svg';
import virtual from './virtual.webp';
import solana from './solana.webp';
import currency from './currency.webp';
import blockchain from './blockchain.webp';
import market from './market.webp';
import cardano from './cardano.webp';

// A trader's profile (fahmi's Portfolio v1.0 372:1164, 656.4 x 523.5): Almanac's profile page (ALPHA_TRADER, #1 global
// rank, the four stats, Active Positions) at 0.4153x (its 1440 px page drawn 598 px wide) over the dithered artwork at
// half strength. Built at the product's 1x and scaled (a transform, not zoom). The stats count up once; then the
// positions' values tick a little now and then. Reduced motion: the final figures, still.
const K = 598 / PAGE;

type L = { c: string; l: number; t: number; o: number };
const Ls = ({ c, l, t, o }: L) => (<>
  {(['tl', 'tr', 'bl', 'br'] as const).map((k) => <i key={k} className={`pf-l ${k}`} style={{ '--c': c, '--l': `${l}px`, '--t': `${t}px`, '--o': `${o}px` } as CSSProperties} />)}
</>);
const GOLD = '#e9c949', GREEN = '#496e36';

const num = (v: number, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
function Stats() {
  const r = useCountUp(1000, { ms: 1400, delay: 300 });
  const p = useCountUp(325.82, { ms: 1400, delay: 400 });
  const v = useCountUp(8.49, { ms: 1400, delay: 500 });
  const n = useCountUp(190200, { ms: 1400, delay: 600 });
  const S: [string, string, string, boolean][] = [
    [gift, '$' + num(r), 'Est. Rewards', true],
    [coin, '$' + num(p, 2) + 'K', 'Profit', false],
    [chart, num(v, 2) + 'M', 'Volume', false],
    [chest, num(n), 'Predictions', false],
  ];
  return (
    <div className="pf-box s">
      {S.map(([icon, val, label, gold]) => (
        <div className="pf-stat" key={label}>
          <span className="pf-ic"><img alt="" src={icon} /><Ls c={gold ? GOLD : GREEN} l={3.7} t={0.727} o={0} /></span>
          <span className="pf-sv">
            <b style={gold ? { color: GOLD } : undefined}>{val}</b>
            <span className="pf-mono">{label}{gold && <img alt="" src={info} />}</span>
          </span>
          <Ls c={gold ? GOLD : GREEN} l={3.5} t={1} o={0.5} />
        </div>
      ))}
    </div>
  );
}

// market, icon, avg, current, value, its gain
const POS: [string, string, string, string, number, string][] = [
  ['Virtual Coin Climb or Decline', virtual, '$0.70', '$0.75', 500000, '$32,000.00 (6.86%)'],
  ['Solana Market Review', solana, '$150', '$155', 600000, '$12,000.00 (2.00%)'],
  ['Currency Trend Up or Down', currency, '$3,200', '$3,250', 72345.67, '$8,350.50 (3.51%)'],
  ['Blockchain Price Up or Down', blockchain, '$35', '$36', 500000, '$10,000.00 (2.00%)'],
  ['Crypto Market Rise or Fall', market, '$90', '$99', 143843.94, '$13,156.81 (10.07%)'],
  ['Cardano Insight', cardano, '$2.10', '$2.15', 250000, '$15,000.00 (6.38%)'],
  ['Virtual Coin Climb or Decline', virtual, '$0.70', '$0.75', 500000, '$32,000.00 (6.86%)'],
];
const ZERO = POS.map(() => 0);

function Positions() {
  // each value drifts a few cents-worth steps round its own, now and then
  const d = useOdds(ZERO, { every: 2800, seed: 12 });
  return (
    <div className="pf-tbl">
      <div className="pf-tr h"><div>Market</div><div>AVG</div><div>CURRENT</div><div>VALUE</div></div>
      {POS.map(([m, icon, avg, cur, val, gain], i) => {
        const v = val + d[i] * 12.37;
        return (
          <div className="pf-tr r" key={i}>
            <div><span className="pf-mk"><img alt="" src={icon} /></span><span className="pf-mt">{m}</span></div>
            <div><span className="pf-v"><b>{avg}</b></span></div>
            <div><span className="pf-v"><b>{cur}</b></span></div>
            <div><span className="pf-v"><Flash value={v} style={{ font: '500 14px/19.26px var(--alm-mono)', letterSpacing: 0.42, color: '#fff', fontVariantNumeric: 'tabular-nums' }}>${num(v, 2)}</Flash><span>{gain}</span></span></div>
          </div>
        );
      })}
    </div>
  );
}

export default function Profile() {
  return (
    <div className="alm pf">
      <img className="pf-art" alt="" src={art} />
      <div className="pf-win">
        <div className="pf-page" style={{ transform: `scale(${K})` }}>
          <Banner />
          <NavBar style={{ height: 69.265 }} />
          <TabsPill active="" px={52} style={{ height: 43.264 }} />
          <div className="pf-main">
            <div className="pf-sec a">
              <div className="pf-box h">
                <div className="pf-card">
                  <div className="pf-who">
                    <span className="pf-avw"><span className="pf-av"><i /><i /></span><Ls c={GREEN} l={8} t={2.667} o={0} /></span>
                    <span className="pf-name pf-mono"><b>ALPHA_TRADER</b><span>Joined August 2023</span></span>
                  </div>
                  <div className="pf-rank">
                    <div><img alt="" src={crown} width={16.875} height={12.94} /><b>#1</b></div>
                    <span className="pf-mono">GLOBAL RANK</span>
                  </div>
                  <Ls c="#777761" l={5.5} t={1} o={-0.5} />
                </div>
              </div>
              <Stats />
            </div>
            <div className="pf-sec"><div className="pf-ttl">Active Positions</div></div>
            <div className="pf-sec c"><Positions /></div>
          </div>
        </div>
      </div>
    </div>
  );
}

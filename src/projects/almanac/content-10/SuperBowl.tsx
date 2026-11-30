import type { CSSProperties } from 'react';
import { Flash, useOdds } from '../kit';
import { NavBar } from '../chrome';
import './superbowl.css';
import sb from './sb.webp';
import lar from './lar.webp';
import phi from './phi.webp';
import sea from './sea.webp';
import ne from './ne.webp';
import buf from './buf.webp';
import den from './den.webp';
import gb from './gb.webp';
import bal from './bal.webp';
import kc from './kc.webp';
import det from './det.webp';

// One market, every outcome (fahmi's Portfolio v1.0 373:89476, 887.8 x 529.7): Almanac's Super Bowl Champion 2026
// futures page at the frame's own scale (0.525x the product): the nav and category tabs, the market header with its
// countdown, the outcome table (team, volume, chance, Yes / No) and the buy panel at the right. The chances tick gently.

const K = 0.525;
type Row = [string, string, string, number, number, string, string]; // logo, team, volume, chance, delta (+ up, - down, 0 none), yes, no
const ROWS: Row[] = [
  [lar, 'Los Angeles R', '$2,264,584 VOL.', 16, -1, 'Yes-15.9¢', 'No-84.9¢'],
  [phi, 'Philadelphia', '$2,004,626 VOL.', 11, 1, 'Yes-11¢', 'No-90¢'],
  [sea, 'Seattle', '$3,084,192 VOL.', 9, 2, 'Yes-9.4¢', 'No-90.7¢'],
  [ne, 'New England', '$7,242,129 Vol.', 9, 2, 'Yes-8.9¢', 'No-91.2¢'],
  [buf, 'Buffalo', '$2,107,063 VOL', 9, 2, 'Yes-9¢', 'No-92¢'],
  [den, 'Denver', '$2,316,566 VOL.', 7, 0, 'Yes-7.3¢', 'No-93.1¢'],
  [gb, 'Green Bay', '$2,019,724 VOL.', 7, 1, 'Yes-6.9¢', 'No-93.4¢'],
  [bal, 'Baltimore', '$2,016,581 VOL.', 6, 0, 'Yes-5.8¢', 'No-94.3¢'],
  [kc, 'Kansas City', '$2,810,468 VOL.', 5, -1, 'Yes-5.0¢', 'No-96.0¢'],
  [det, 'Detroit', '$2,035,607 VOL.', 4, 1, 'Yes-4.3¢', 'No-96.0¢'],
];

// small L marks at a box's four corners (`t` px strokes, `s` px long, inset `o`)
const Ls = ({ c, s, t = 0.525, o = 0 }: { c: string; s: number; t?: number; o?: number }) => (<>
  {(['tl', 'tr', 'bl', 'br'] as const).map((k) => {
    const st: CSSProperties = { width: s, height: s, borderColor: c, [k[0] === 't' ? 'top' : 'bottom']: o, [k[1] === 'l' ? 'left' : 'right']: o };
    st[k[0] === 't' ? 'borderTopWidth' : 'borderBottomWidth'] = t; st[k[1] === 'l' ? 'borderLeftWidth' : 'borderRightWidth'] = t;
    return <i key={k} className="sb-l" style={st} />;
  })}
</>);

const Tri = ({ down }: { down: boolean }) => (
  <svg width="7.35" height="7.35" viewBox="0 0 7.35 7.35" aria-hidden="true" style={down ? { transform: 'scaleY(-1)' } : undefined}>
    <path fill={down ? '#ef4943' : '#17d36f'} d="M6.134 4.432L3.838 2.135a.231.231 0 0 0-.326 0L1.216 4.432a.23.23 0 0 0 .162.392h4.594a.23.23 0 0 0 .162-.392z" />
  </svg>
);

const Digits = ({ a, b, l }: { a: string; b: string; l: string }) => (
  <div className="sb-cd"><div className="sb-cd-box"><span>{a}</span><span>{b}</span></div><span className="sb-cd-l">{l}</span></div>
);

export default function SuperBowl() {
  const odds = useOdds(ROWS.map((r) => r[3]), { every: 3000, seed: 10 });
  return (
    <div className="alm sb">
      <div className="sb-page">
        <div className="sb-nav"><NavBar style={{ transform: `scale(${K})`, transformOrigin: '0 0' }} /></div>
        <div className="sb-tabs">
          <span className="o"><TrendIconSm />Trending</span><span className="o">News</span><i className="vr" />
          <span className="o">Politics</span><span className="on">Sport</span><span className="o">Finance</span><span className="o">Geopolitics</span><span className="o">Earnings</span>
        </div>

        <div className="sb-left">
          {/* the market header */}
          <div className="sb-head">
            <div className="sb-frame"><div className="sb-in"><div className="sb-head-b">
              <div className="sb-head-l">
                <span className="sb-logo"><span><img alt="" src={sb} /></span><Ls c="#457030" s={4.852} t={0.9545} /></span>
                <div className="sb-head-t">
                  <p>Super Bowl Champion 2026</p>
                  <div className="sb-head-m">
                    <span>$602,264,535 Vol.</span><i className="vr" />
                    <span className="w">
                      <svg width="8.4" height="8.4" viewBox="0 0 8.4 8.4" fill="none" aria-hidden="true"><path d="M6.3 7.35L4.2 6.037 2.1 7.35V1.575a.263.263 0 0 1 .263-.263h3.675a.263.263 0 0 1 .262.263V7.35z" stroke="#fff" strokeWidth="0.525" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      Add to watchlist
                    </span>
                  </div>
                </div>
              </div>
              <div className="sb-cds"><Digits a="6" b="8" l="Day" /><Digits a="0" b="8" l="Hrs" /><Digits a="3" b="0" l="Min" /></div>
              <Ls c="#767660" s={2.625} t={0.525} o={0.2} />
            </div></div></div>
          </div>

          {/* the outcome table */}
          <div className="sb-tbl">
            <div className="sb-frame">
              <div className="sb-tr h"><div className="c1">Outcome</div><div className="c2">Chance</div><div className="c3">Contract</div></div>
              {ROWS.map(([logo, team, vol, , d, yes, no], i) => (
                <div className="sb-tr" key={team}>
                  <div className="c1"><img alt="" src={logo} /><div><span>{team}</span><span className="v">{vol}</span></div></div>
                  <div className="c2">
                    <Flash value={odds[i]} style={{ color: '#fff' }}>{Math.max(odds[i], 1)}%</Flash>
                    {d !== 0 && <span className="d" style={{ color: d < 0 ? '#ef4943' : '#17d36f' }}><Tri down={d < 0} />{Math.abs(d)}%</span>}
                  </div>
                  <div className="c3">
                    <span className={`sb-btn${i === 0 ? ' on' : ''}`}><b>{yes}</b><Ls c="#457030" s={1.575} o={0.26} /></span>
                    <span className="sb-btn"><b>{no}</b><Ls c="#a33e3b" s={1.575} o={0.26} /></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* the buy panel */}
        <div className="sb-panel">
          <div className="sb-frame" style={{ width: 199.5 }}><div className="sb-in">
            <div className="sb-p-top">
              <div className="sb-p-team"><span className="sb-p-logo"><span><img alt="" src={lar} /></span><Ls c="#457030" s={2.426} t={0.477} /></span>Los Angeles R</div>
              <div className="sb-p-row">
                <div className="sb-p-bs"><span className="on">Buy</span><span>Sell</span></div>
                <span className="sb-p-mk">MARKET
                  <svg width="7.35" height="7.35" viewBox="0 0 7.35 7.35" fill="none" aria-hidden="true" style={{ opacity: 0.3 }}><path d="M5.972 2.756L3.675 5.053 1.378 2.756" stroke="#fff" strokeWidth="0.459" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              </div>
              <i className="sb-p-ul" />
            </div>
            <div className="sb-p-body">
              <div className="sb-p-yn">
                <div className="sb-p-opt"><span className="sb-green"><b>Yes-15.3¢</b></span><Ls c="#457030" s={1.575} o={0} /></div>
                <div className="sb-p-opt"><span className="sb-dark"><b>No-85¢</b></span><Ls c="#a33e3b" s={1.575} o={0} /></div>
              </div>
              <div className="sb-p-amt"><span>Amount</span><b>$<i>0</i></b></div>
              <div className="sb-p-opt full"><span className="sb-green" style={{ opacity: 0.5 }}><b>Buy</b></span><Ls c="#457030" s={1.575} o={0} /></div>
              <p className="sb-p-terms">By Trading, you agree to the <u>Terms of Use.</u></p>
            </div>
            <Ls c="#767660" s={2.625} t={0.525} o={-0.26} />
          </div></div>
        </div>
      </div>
    </div>
  );
}

// the Trending arrow at the tabs' size (7.35 px)
const TrendIconSm = () => (
  <svg width="7.35" height="7.35" viewBox="0 0 7.35 7.35" fill="none" stroke="#fff" strokeWidth="0.525" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6.661 1.608L3.905 4.364 2.756 3.216.689 5.283M6.661 3.445V1.608H4.823" /></svg>
);

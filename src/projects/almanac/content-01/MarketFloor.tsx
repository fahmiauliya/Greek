import type { ReactNode } from 'react';
import { Flash, useOdds } from '../kit';
import { Banner, NavBar, TabsLine, LCorners, GridBar, SideMark, PAGE } from '../chrome';
import './market-floor.css';
import art from './art.png';
import btc from './btc.webp';
import ltc from './ltc.webp';
import xrp from './xrp.webp';
import xlm from './xlm.webp';
import ada from './ada.webp';
import dot from './dot.webp';
import sol from './sol.webp';
import link from './link.webp';
import doge from './doge.webp';

// Visual 01 (Portfolio v1.0 372:1121, 973 × 776): "the market floor". The Almanac homepage ("Less Busy", Trending)
// inset at 0.6194x (its 1440 px page drawn 892 px wide) on the dark panel with the dithered artwork at half strength.
// The chrome and grid are built at the product's 1x size and scaled (a transform, not zoom: zoom rounds
// the hairlines up to whole pixels and drifts the layout). Only the odds move (a gentle tick).
const K = 892 / PAGE;

type Img = [src: string, w: number, h: number, left: number, top: number];
const STD = (src: string): Img => [src, 64, 43, -11, -1];
type Card = { path: string; title: ReactNode; img: Img; rows: [string, number][]; chip: string; down?: boolean; meta: [string, string] };
const CARDS: Card[] = [
  { path: 'Token > Etherium', title: 'Bitcoin Up or Down - November 17, 7PM ET', img: STD(btc), rows: [['100,000', 61], ['80,000', 34]], chip: '52% UP', meta: ['$13M Vol', 'End: 4H 30M'] },
  { path: 'Asset > Litecoin', title: 'Digital Currency Surge or Drop - November 17, 7PM ET', img: STD(ltc), rows: [['123,456', 75], ['90,000', 28]], chip: '41% down', down: true, meta: ['$22M Vol', 'End: 6H 15M'] },
  { path: 'Coin > Ripple', title: 'Crypto Rise or Fall - November 17, 7PM ET', img: STD(xrp), rows: [['150,000', 82], ['70,000', 45]], chip: '45% UP', meta: ['$27M Vol', 'End: 5H 45M'] },
  { path: 'Digital > Stellar', title: <>Virtual Coin Climb or Decline - <br />November 17, 7PM ET</>, img: [xlm, 84, 56, -21, -5], rows: [['200,000', 90], ['60,000', 50]], chip: '64% UP', meta: ['$25M Vol', 'End: 6H 50M'] },
  { path: 'Currency > Cardano', title: 'Blockchain Boom or Bust - November 17, 7PM ET', img: STD(ada), rows: [['110,000', 67], ['95,000', 39]], chip: '37% UP', meta: ['$19M Vol', 'End: 4H 30M'] },
  { path: 'Unit > Polkadot', title: 'Token Value Up or Down - November 17, 7PM ET', img: [dot, 76, 51, -16.67, -1], rows: [['300,000', 77], ['85,000', 36]], chip: '41% down', down: true, meta: ['$30M Vol', 'End: 4H 30M'] },
  { path: 'Crypto > Solana', title: 'Altcoin Shift or Stability - November 17, 7PM ET', img: [sol, 96, 64, -27, -7], rows: [['400,000', 88], ['75,000', 42]], chip: '59% UP', meta: ['$17M Vol', 'End: 6H 25M'] },
  { path: 'Token > Chainlink', title: 'Crypto Market Rise or Fall - November 17, 7PM ET', img: STD(link), rows: [['250,000', 66], ['65,000', 38]], chip: '48% down', down: true, meta: ['$21M Vol', 'End: 5H 35M'] },
  { path: 'Coin > Dogecoin', title: 'Digital Asset Increase or Decrease - November 17, 7PM ET', img: STD(doge), rows: [['150,000', 72], ['95,000', 29]], chip: '57% UP', meta: ['$15M Vol.', 'End: 5H 50M'] },
];

const Mark = () => (
  <svg width="16" height="16" viewBox="0 0 9.911 9.911" fill="none" stroke="#fff" strokeWidth="0.6194" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7.433 8.672L4.956 7.124 2.478 8.672V1.858a.31.31 0 0 1 .31-.31h4.336a.31.31 0 0 1 .31.31v6.814z" /></svg>
);
function TradeCard({ c, seed }: { c: Card; seed: number }) {
  const odds = useOdds(c.rows.map((r) => r[1]), { seed, every: 3000 });
  const [src, w, h, left, top] = c.img;
  return (
    <div className="mf-card">
      <div className="mf-head">
        <div className="mf-path"><span>{c.path}</span><i><Mark /></i></div>
        <div className="mf-title">
          <span className="mf-icon"><img alt="" src={src} style={{ width: w, height: h, left, top }} /></span>
          <p>{c.title}</p>
        </div>
      </div>
      <div className="mf-odds">
        {c.rows.map(([v], i) => (
          <div className="mf-line" key={i}>
            <span className="v">{v}</span>
            <span className="r">
              <Flash value={odds[i]} style={{ font: '400 14px/1.4 var(--alm-mono)', letterSpacing: 0.42, color: '#fff' }}>{odds[i]}%</Flash>
              <span className="mf-yn">
                <span><b className="y">Yes<LCorners c="#7ab95b" /></b></span>
                <span><b className="n">No<LCorners c="#ff5751" /></b></span>
              </span>
            </span>
          </div>
        ))}
      </div>
      <div className="mf-foot">
        <span className="mf-chip" style={{ color: c.down ? '#ff5852' : '#74b056' }}>{c.chip}</span>
        <span className="mf-meta"><span>{c.meta[0]}</span><span>•</span><span>{c.meta[1]}</span></span>
      </div>
      <LCorners c="#767660" s={5} />
    </div>
  );
}

export function MarketGrid() {
  return (
    <div className="mf-grid">
      <div className="mf-col">
        <GridBar />
        <div className="mf-rows">
          {[0, 1, 2].map((r) => (
            <div className="mf-row" key={r}>
              {CARDS.slice(r * 3, r * 3 + 3).map((c, i) => <div className="mf-cell" key={i}><TradeCard c={c} seed={r * 3 + i + 1} /></div>)}
            </div>
          ))}
        </div>
      </div>
      <SideMark />
    </div>
  );
}

export default function MarketFloor() {
  return (
    <div className="alm" style={{ position: 'relative', width: 973, height: 776, overflow: 'hidden', background: '#080808' }}>
      <img alt="" src={art} style={{ position: 'absolute', left: -0.6, top: -261, width: 974, height: 1298, opacity: 0.5, objectFit: 'cover' }} />
      <div style={{ position: 'absolute', left: 40.4, top: 109.25, width: 892, height: 557.5, overflow: 'hidden' }}>
        <div style={{ width: PAGE, transform: `scale(${K})`, transformOrigin: '0 0' }}>
          <Banner /><NavBar /><TabsLine active="Trending" /><MarketGrid />
        </div>
      </div>
    </div>
  );
}

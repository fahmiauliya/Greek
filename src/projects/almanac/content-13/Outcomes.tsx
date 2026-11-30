import { useEffect, useState, type CSSProperties } from 'react';
import { Flash, reducedMotion, useOdds } from '../kit';
import './outcomes.css';
import btc from './btc.webp';

// Bitcoin Up or Down - November 17, 7PM ET (fahmi's Portfolio v1.0 373:92949, 965 x 769.6): Almanac's market detail at
// the frame's own scale (0.8584x the product): the market header with its countdown, then the outcomes table (outcome,
// chance, the YES / NO contract prices). The countdown runs each second (its colons beat, the minutes turn over) and
// the chances drift a point now and then; with reduced motion it all holds still.

// outcome, volume, chance, yes, no, the arrow's way
const ROWS: [string, string, number, string, string, 'up' | 'down'][] = [
  ['80,000', '$1.2m vol', 85, 'Yes-61.0¢', 'No-97.0¢', 'down'],
  ['70,000', '$4.1m vol', 37, 'Yes-37.0¢', 'No-64.0¢', 'down'],
  ['100,000', '$253.0k vol', 35, 'Yes-36.0¢', 'No-65.0¢', 'up'],
  ['110,000', '$168.7k vol', 13, 'Yes-14.0¢', 'No-86.0¢', 'up'],
  ['120,000', '$989.2k vol', 9, 'Yes-14.0¢', 'No-91.0¢', 'up'],
  ['50,000', '$2.8m vol', 7, 'Yes-10.0¢', 'No-91.0¢', 'down'],
  ['130,000', '$7.4m vol', 6, 'Yes-7.0¢', 'No-93.0¢', 'up'],
  ['150,000', '$10.0m vol', 3, 'Yes-6.0¢', 'No-95.0¢', 'down'],
  ['250,000', '$1.2m vol', 1, 'Yes-2.0¢', 'No-98.0¢', 'up'],
];
const BASE = ROWS.map((r) => r[2]);

const L = ({ c, l }: { c: string; l: number }) => (<>
  {(['tl', 'tr', 'bl', 'br'] as const).map((k) => <i key={k} className={`oc-l ${k}`} style={{ '--c': c, '--l': `${l}px` } as CSSProperties} />)}
</>);
const Arrow = () => (
  <svg width="12.017" height="12.017" viewBox="0 0 12.0172 12.0172" fill="none" stroke="#fff" strokeWidth="0.751" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6.009 1.878v8.262M2.629 6.76l3.38 3.38 3.38-3.38" /></svg>
);
const Mark = () => (
  <svg width="13.734" height="13.734" viewBox="0 0 13.7339 13.7339" fill="none" stroke="#fff" strokeWidth="0.858" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10.3 12.017L6.867 9.871 3.433 12.017V2.575a.429.429 0 0 1 .43-.429h6.008a.429.429 0 0 1 .43.429v9.442z" /></svg>
);

// 01 day 11 hrs 24 min, run down by the second; the colons beat with it
function useCountdown() {
  const start = ((1 * 24 + 11) * 60 + 24) * 60 + 59;
  const [t, setT] = useState(start);
  useEffect(() => {
    if (reducedMotion()) return;
    const id = window.setInterval(() => setT((v) => (v > 0 ? v - 1 : start)), 1000);
    return () => clearInterval(id);
  }, [start]);
  const p = (v: number) => String(v).padStart(2, '0');
  const m = Math.floor(t / 60);
  return { d: p(Math.floor(m / 1440)), h: p(Math.floor(m / 60) % 24), m: p(m % 60), beat: t % 2 === 0 };
}

const Unit = ({ v, l }: { v: string; l: string }) => (
  <span className="oc-cd-u">
    <span className="oc-cd-b"><span><b>{v[0]}</b></span><span><b>{v[1]}</b></span></span>
    <span className="oc-cd-l">{l}</span>
  </span>
);

export default function Outcomes() {
  const { d, h, m, beat } = useCountdown();
  const odds = useOdds(BASE, { every: 2400, seed: 13 }).map((v) => Math.max(v, 1));
  const colon = { '--o': beat ? 0.3 : 0.12 } as CSSProperties;
  return (
    <div className="alm oc">
      <div className="oc-col">
        <div className="oc-top" />
        <div className="oc-hsec">
          <div className="oc-box">
            <div className="oc-hfr">
              <div className="oc-card">
                <div className="oc-hl">
                  <div className="oc-img"><span><img alt="" src={btc} /></span><L c="#457030" l={4.721} /></div>
                  <div className="oc-ht">
                    <p className="oc-title">Bitcoin Up or Down - November 17, 7PM ET</p>
                    <div className="oc-meta">
                      <div className="oc-meta-v"><span>$13 Vol.</span><span>•</span><span>$62,104 Liq.</span><span>•</span><span>End: 7H 20M</span></div>
                      <i className="oc-vr" />
                      <div className="oc-watch"><Mark />Add to watchlist</div>
                    </div>
                  </div>
                </div>
                <div className="oc-cd">
                  <Unit v={d} l="Day" /><span className="oc-cd-c" style={colon} />
                  <Unit v={h} l="Hrs" /><span className="oc-cd-c" style={colon} />
                  <Unit v={m} l="Min" />
                </div>
                <L c="#767660" l={4.721} />
              </div>
            </div>
          </div>
        </div>
        <div className="oc-tsec">
          <div className="oc-box">
            <div className="oc-tbl">
              <div className="oc-tr h">
                <div className="c1"><span>Outcome</span></div><div className="c2"><span>Chance</span></div><div className="c3"><span>Contract</span></div>
              </div>
              {ROWS.map(([o, v, , y, n, dir], i) => (
                <div className="oc-tr r" key={o}>
                  <div className="c1"><span className={`oc-ar ${dir}`}><Arrow /></span><span className="oc-ov"><span>{o}</span><span>{v}</span></span></div>
                  <div className="c2"><Flash value={odds[i]} style={{ color: '#fff' }}><span className="oc-ch">{odds[i]}%</span></Flash></div>
                  <div className="c3">
                    <span className={`oc-btn${i === 0 ? ' on' : ''}`}>{y}<L c="#457030" l={3.004} /></span>
                    <span className="oc-btn">{n}<L c="#a33e3b" l={3.004} /></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

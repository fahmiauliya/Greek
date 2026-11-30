import { useEffect, useState, type CSSProperties } from 'react';
import { Corners, reducedMotion, useCountUp } from '../kit';
import './leaderboard.css';
import art from './art.webp';
import billA from './bill-a.webp';
import billB from './bill-b.webp';
import billC from './bill-c.webp';
import grain from './grain.png';
import search from './search.svg';
import down from './down.svg';
import cap from './cap.svg';
import capGreen from './cap-green.svg';
import outline1 from './outline-1.svg';
import outline2 from './outline-2.svg';
import outline3 from './outline-3.svg';
import crown1 from './crown-1.svg';
import crown2 from './crown-2.svg';
import crown3 from './crown-3.svg';
import cursor from './cursor.svg';
import tip from './tip.svg';

// Weekly Leaderboard Rewards (fahmi's Portfolio v1.0 373:63329, 656 x 524): Almanac's leaderboard at the frame's own
// scale (0.4556x the product): the header with the money artwork and the countdown, the Users / Miners tabs, the top-3
// podium with its tooltip, and ranks 4-20. The podium rises once and its numbers count up; then all holds still but the
// countdown, which ticks each second.

const money = (v: number, sign = '') => sign + '$' + Math.round(v).toLocaleString('en-US');

// the avatar pattern (Avatar / Pattern-18): white, a left half and a bottom half in two colours
const Av = ({ a, b, s }: { a: string; b: string; s: number }) => (
  <span className="lb-av" style={{ width: s, height: s }}><i style={{ background: a }} /><i style={{ background: b }} /></span>
);

// the money bills over the header (each in its rotated box; positions in the header's frame)
const BILLS: [string, number, number, number, number, number, number, number, number][] = [
  // src, left, top, box w, box h, img w, img h, rotation, blur
  [billA, 498.41, 45.96, 70.735, 75.584, 62.009, 54.568, -107.56, 0],
  [billA, 458.29, 69.78, 47.417, 46.283, 35.87, 31.565, 34.27, 1.731],
  [billB, 537.64, 16.87, 52.879, 50.423, 52.056, 49.557, 179.04, 0],
  [billB, 570.83, -16.03, 48.944, 49.564, 36.836, 35.068, 59.37, 2.309],
  [billC, 476.18, -1.97, 63.191, 66.377, 66.377, 63.191, -90, 0],
];

// (the ranks the frame shows; #16 and the unranked YOU row sit below its edge)
const RANKS: [string, string, string, string, string, string, string][] = [
  ['#4', 'ORION9', '+$15,680', '$95,200', '$15,100', '#44a3f0', '#1cbb75'],
  ['#5', 'MANGO992', '+$14,050', '$120,450', '$13,900', '#a69ea6', '#341141'],
  ['#6', 'ZENMASTER', '+$12,430', '$88,670', '$12,900', '#05614c', '#ad92c7'],
  ['#7', 'DELTA_WAVE', '+$10,980', '$140,320', '$11,300', '#2d8393', '#495003'],
  ['#8', 'SCOUT128', '+$9,540', '$76,110', '$9,950', '#659807', '#db35c0'],
  ['#9', 'LYNX445', '+$8,210', '$102,800', '$8,600', '#03206d', '#a681ff'],
  ['#10', 'GAMMA196', '+$6,480', '$69,900', '$7,020', '#8be3c0', '#c5809f'],
  ['#11', 'DELTA203', '+$5,200', '$75,100', '$7,550', '#3f4033', '#bf355e'],
  ['#12', 'EPSILON204', '+$4,500', '$80,600', '$8,000', '#d40043', '#a8161e'],
  ['#13', 'ZETA305', '+$4,000', '$88,000', '$8,200', '#7969cf', '#f138be'],
  ['#14', 'ETA306', '+$3,300', '$93,200', '$8,500', '#dab7e1', '#0668e5'],
  ['#15', 'THETA407', '+$2,600', '$100,800', '$8,800', '#829eca', '#906bc1'],
];

// the countdown: 12 : 45 : 20, its last unit ticking down each second (held still with reduced motion)
function useCountdown() {
  const start = (12 * 60 + 45) * 60 + 20;
  const [t, setT] = useState(start);
  useEffect(() => {
    if (reducedMotion()) return;
    const id = window.setInterval(() => setT((v) => (v > 0 ? v - 1 : start)), 1000);
    return () => clearInterval(id);
  }, [start]);
  const p = (v: number) => String(v).padStart(2, '0');
  return [p(Math.floor(t / 3600)), p(Math.floor(t / 60) % 60), p(t % 60)];
}

const corner = (s: CSSProperties): CSSProperties => s;

function Podium() {
  const [up, setUp] = useState(reducedMotion());
  useEffect(() => {
    if (reducedMotion()) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setUp(true)));
    return () => cancelAnimationFrame(id);
  }, []);
  const p1 = useCountUp(24380, { delay: 500, ms: 1500 });
  const p2 = useCountUp(19740, { delay: 620, ms: 1500 });
  const p3 = useCountUp(17220, { delay: 740, ms: 1500 });
  const tp = useCountUp(19740, { delay: 1500, ms: 1100 });
  const tv = useCountUp(148900, { delay: 1500, ms: 1100 });
  const te = useCountUp(19900, { delay: 1500, ms: 1100 });
  const g = (i: number): CSSProperties => ({ transitionDelay: `${i * 0.12}s` });
  return (
    <div className="lb-pod">
      <span className="lb-top3">Top 3 This Week</span>
      {/* [2] */}
      <div className={`lb-colg${up ? '' : ' down'}`} style={g(1)}>
        <img alt="" src={cap} style={{ left: 99.77, top: 152.61, width: 73.117, height: 7.744 }} />
        <i style={{ left: 99.77, top: 160.356, width: 73.344, height: 160.356, background: 'linear-gradient(to bottom, rgba(27,27,27,.5), rgba(27,27,27,0))' }} />
        <img alt="" src={outline2} style={{ left: 99.311 - 0.228, top: 152.611 - 0.228, width: 74.256, height: 168.556 }} />
        <div className="lb-pl" style={{ left: 99.311, top: 164.4 }}><span>Profit/Loss</span><span className="g">{money(p2, '+ ')}</span></div>
        <div className="lb-who" style={{ left: 109.789, top: 111.611, width: 52.844 }}>
          <div><Av a="#c8d7ef" b="#52ad95" s={21.867} /><span className="lb-crown" style={{ left: 14.12, top: -7.74 }}><img alt="" src={crown2} /></span></div>
          <p>[2] VEGA_TRADER</p>
        </div>
      </div>
      {/* [3] */}
      <div className={`lb-colg${up ? '' : ' down'}`} style={g(2)}>
        <i style={{ left: 187.689, top: 218.666, width: 73.8, height: 102.044, background: 'linear-gradient(to bottom, rgba(27,27,27,.5), rgba(27,27,27,0))' }} />
        <img alt="" src={cap} style={{ left: 187.689, top: 210.922, width: 73.117, height: 7.744 }} />
        <img alt="" src={outline3} style={{ left: 187.689 - 0.228, top: 210.922 - 0.228, width: 74.256, height: 110.244 }} />
        <div className="lb-pl" style={{ left: 187.689, top: 224.533 }}><span>Profit/Loss</span><span className="g">{money(p3, '+ ')}</span></div>
        <div className="lb-who" style={{ left: 194.522, top: 169.922, width: 60.589 }}>
          <div><Av a="#33da97" b="#d1a94b" s={21.867} /><span className="lb-crown" style={{ left: 13.89, top: -9.11 }}><img alt="" src={crown3} /></span></div>
          <p>[3] FALCON777</p>
        </div>
      </div>
      {/* [1] */}
      <div className={`lb-colg${up ? '' : ' down'}`} style={g(0)}>
        <i style={{ left: 10.933, top: 124.822, width: 73.8, height: 194.978,
          background: 'linear-gradient(180deg, rgba(106,160,79,.3), rgba(106,160,79,0)), linear-gradient(180deg, rgba(27,27,27,.5), rgba(27,27,27,0))' }} />
        <div className="lb-pl" style={{ left: 10.933, top: 130.689, paddingTop: 4.556, paddingBottom: 4.556 }}><span>Profit/Loss</span><span className="g">{money(p1, '+ ')}</span></div>
        <img alt="" src={capGreen} style={{ left: 11.161, top: 116.622, width: 73.117, height: 7.972 }} />
        <img alt="" src={outline1} style={{ left: 10.933 - 0.228, top: 116.622 - 0.228, width: 74.256, height: 204.544 }} />
        <div className="lb-who" style={{ left: 19.589, top: 75.622, width: 56.489 }}>
          <div><Av a="#c8d7ef" b="#52ad95" s={21.867} /><span className="lb-crown" style={{ left: 15.03, top: -9.11 }}><img alt="" src={crown1} /></span></div>
          <p>[1] ALPHA_TRADER</p>
        </div>
      </div>
      <img className="lb-cursor lb-late" alt="" src={cursor} />
      <div className="lb-tip lb-late">
        <img alt="" src={tip} />
        <div><span>Profit/Loss</span><span className="g">{money(tp, '+ ')}</span></div>
        <div><span>Volume</span><span>{money(tv)}</span></div>
        <div><span>Earnings</span><span>{money(te)}</span></div>
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const [d, h, m] = useCountdown();
  const br = (s: CSSProperties) => <i className="lb-br" style={corner(s)} />;
  return (
    <div className="alm lb" style={{ ['--lb-grain' as string]: `url(${grain})` } as CSSProperties}>
      <i className="ln" style={{ left: 112.978, top: 23.29, width: 41.456, height: 0.911, background: '#7bb95c' }} />

      <div className="lb-head">
        <img className="lb-art" alt="" src={art} />
        {BILLS.map(([src, l, t, bw, bh, w, hh, r, bl], i) => (
          <div key={i} className="lb-bill" style={{ left: l, top: t, width: bw, height: bh }}>
            <img alt="" src={src} style={{ width: w, height: hh, transform: `rotate(${r}deg)`, filter: bl ? `blur(${bl}px)` : undefined }} />
          </div>
        ))}
        <div className="lb-head-in">
          <div className="lb-title"><span style={{ color: '#7bb95c' }}>Weekly</span><span>Leaderboard Rewards</span></div>
          <div className="lb-sub">Top 3 share $2,000. Ranks 4–20 receive smaller weekly rewards.</div>
          <div className="lb-cta">
            <div className="lb-btn">
              <span><b>VIEW REWARDS</b></span>
              {br({ left: -0.23, top: -0.23, borderTopWidth: 0.456, borderLeftWidth: 0.456 })}
              {br({ right: -0.47, top: -0.23, borderTopWidth: 0.456, borderRightWidth: 0.456 })}
              {br({ left: -0.23, bottom: -0.12, borderBottomWidth: 0.456, borderLeftWidth: 0.456 })}
              {br({ right: -0.47, bottom: -0.12, borderBottomWidth: 0.456, borderRightWidth: 0.456 })}
            </div>
            <div className="lb-ends">
              <p>Reward period ends in</p>
              <div className="lb-cd">
                <span className="lb-cd-u"><span className="lb-cd-n">{d}</span><span className="lb-cd-l">Day</span></span>
                <span className="lb-cd-c" />
                <span className="lb-cd-u"><span className="lb-cd-n">{h}</span><span className="lb-cd-l">Hrs</span></span>
                <span className="lb-cd-c" />
                <span className="lb-cd-u"><span className="lb-cd-n">{m}</span><span className="lb-cd-l">Hrs</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lb-sec">
        <div className="lb-tabs">
          <div className="lb-tabs-l"><span className="lb-tab on">Users</span><span className="lb-tab">MineRS</span></div>
          <div className="lb-tabs-r">
            <span className="lb-search"><img alt="" src={search} width={5.467} height={5.467} />Search</span>
            <span className="lb-dd">Weekly<img alt="" src={down} width={6.378} height={6.378} /><Corners size={0.911} /></span>
            <span className="lb-dd">Default<img alt="" src={down} width={6.378} height={6.378} /><Corners size={0.911} /></span>
          </div>
        </div>
        <Podium />
        <div className="lb-tbl">
          <div className="lb-tbl-t">Showing ranks 4–20</div>
          <div className="lb-tr h"><div>Rank</div><div>User</div><div>Profit/Loss</div><div>VOLUME</div><div>Earnings</div></div>
          {RANKS.map(([r, u, pl, v, e, a, b]) => (
            <div className="lb-tr" key={r}><div>{r}</div><div><Av a={a} b={b} s={8.2} />{u}</div><div>{pl}</div><div>{v}</div><div>{e}</div></div>
          ))}
        </div>
      </div>

      {/* the hairline grid: the side rules, the band edges above and below, the short rule at the right */}
      <i className="ln" style={{ left: 0, top: 56.544, width: 656, height: 0.456 }} />
      <i className="ln" style={{ left: 0, top: 439.09, width: 656, height: 0.456 }} />
      <i className="ln" style={{ left: 627, top: 465, width: 29, height: 0.456 }} />
      <i className="ln" style={{ left: 29.156, top: 0, width: 0.456, height: 524 }} />
      <i className="ln" style={{ left: 626.389, top: 0, width: 0.456, height: 524 }} />
    </div>
  );
}

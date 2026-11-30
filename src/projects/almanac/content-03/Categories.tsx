import type { CSSProperties, ReactNode } from 'react';
import { Bookmark, Corners, Flash, UpTri, YesNo, useOdds } from '../kit';
import { Banner, NavBar, TabsLine, TabsPill, LCorners, TABS, TABS_CRYPTO } from '../chrome';
import './categories.css';
import nyg from './nyg.webp';
import nvda from './nvda.webp';
import nflx from './nflx.webp';
import tsla from './tsla.webp';
import meta from './meta.webp';
import rklb from './rklb.webp';
import pltr from './pltr.webp';
import aapl from './aapl.webp';
import amzn from './amzn.webp';
import live from './icons/live.svg';
import futures from './icons/futures.svg';
import nfl from './icons/nfl.svg';
import cfb from './icons/cfb.svg';
import nba from './icons/nba.svg';
import nhl from './icons/nhl.svg';
import cs2 from './icons/cs2.svg';
import dota from './icons/dota.svg';
import valorant from './icons/valorant.svg';
import football from './icons/football.svg';
import cricket from './icons/cricket.svg';
import down from './icons/down.svg';
import downSm from './icons/down-sm.svg';
import all from './icons/all.svg';
import daily from './icons/daily.svg';
import weekly from './icons/weekly.svg';
import monthly from './icons/monthly.svg';
import arrow from './icons/arrow.svg';
import caret from './icons/caret.svg';
import chevron from './icons/chevron.svg';

// Visual 03 (Portfolio v1.0 373:110468, 1320 × 530): three Almanac screens side by side, each its 1440 × 900 page
// drawn 624 px wide (0.4333x) in a strip that runs past both edges: the Sports page cut to its right side (the
// games' prices and the Giants vs Patriots trade panel), the Sports Futures page whole (the championship odds as
// bars, the award odds as lists) and the Finance page cut to its left side (its menu and the stock cards). Built at
// 1x and scaled; only the percentages move (a gentle tick).
const Img = ({ src, s = 16, style }: { src: string; s?: number; style?: CSSProperties }) => <img alt="" src={src} width={s} height={s} style={style} />;
const Chrome = ({ tabs }: { tabs: ReactNode }) => (<><Banner /><NavBar style={{ height: 68.46 }} />{tabs}</>);

const Item = ({ icon, label, n, on, more }: { icon?: string; label: string; n?: string; on?: boolean; more?: boolean }) => (
  <div className={`ct-item${on ? ' on' : ''}`}>
    {icon && <Img src={icon} />}<span>{label}</span>{n !== undefined && <b style={on ? { color: '#8d8da5' } : undefined}>{n}</b>}{more && <Img src={down} />}
    {on && <Corners />}
  </div>
);

// --- the Sports page (373:110889): only its right side shows ---
const PRICES: [string, string][][] = [[['NYG', '25¢'], ['NYG +7.5', '55¢'], ['0 46.5', '51¢']], [['NE', '76¢'], ['NE -7.5', '47¢'], ['U 46.5', '52¢']]];
function SportsGames() {
  const top = (pill: string, bg: string, vol: string) => (
    <div style={{ display: 'flex', gap: 16 }}>
      <div style={{ width: 387, display: 'flex', alignItems: 'center', gap: 8, font: '400 12px/normal var(--alm-sans)', letterSpacing: -0.12, color: '#fff' }}>
        <span style={{ background: bg, padding: '2px 4px' }}>{pill}</span><span style={{ opacity: 0.5, lineHeight: 1.4 }}>{vol}</span>
      </div>
      <div className="ct-gtop" style={{ flex: 1 }}>Game View<Img src={caret} s={12} /></div>
    </div>
  );
  const final = (vol: string) => (
    <div className="ct-game ct-line"><div className="ct-line">{top('FINAL', '#2a4f17', vol)}<div style={{ height: 72 }} /></div></div>
  );
  return (
    <div className="ct-line" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 8px' }}>
        <span className="ct-mono" style={{ font: '400 18px/normal var(--alm-mono)' }}>NFL</span>
        <span className="ct-drop">Price<Img src={chevron} /></span>
      </div>
      <div className="ct-gtabs">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span className="ct-mono" style={{ position: 'relative', font: '500 14px/1.4 var(--alm-mono)', letterSpacing: 0.42 }}>Games
            <i style={{ position: 'absolute', left: 0, bottom: -12.2, width: 42, height: 2, background: '#7ab95b' }} /></span>
          <span className="ct-mono" style={{ font: '400 14px/1.4 var(--alm-mono)', letterSpacing: 0.42, opacity: 0.8 }}>Props</span>
        </div>
        <span className="ct-drop">Week 12<Img src={chevron} /></span>
        <i style={{ position: 'absolute', right: 0, top: 0, width: 21, height: 44, background: 'linear-gradient(to right, rgba(13,13,13,0), #0d0d0d)' }} />
      </div>
      <div className="ct-day ct-line">Monday, December 1</div>
      <div className="ct-game ct-line"><div className="ct-line">
        {top('8:15 AM', '#525252', '$334.87k Vol.')}
        <div className="ct-cols"><span style={{ width: 129 }}>MONEYLINE</span><span style={{ width: 133 }}>SPREAD</span><span style={{ width: 129 }}>TOTAL</span></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {PRICES.map((r, i) => (
            <div className="ct-px" key={i}>
              {r.map(([l, p], j) => (
                <span key={j}><b style={j === 0 ? { background: i === 0 ? 'linear-gradient(to bottom, #1241a6, #103485)' : 'linear-gradient(to bottom, #004171, #033961)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.2)', justifyContent: 'center', padding: '4px 12px' } : undefined}>
                  <i style={j === 0 ? { flex: 'none' } : undefined}>{l}</i>{p}</b></span>
              ))}
            </div>
          ))}
        </div>
      </div></div>
      <div className="ct-day ct-line">Sunday, November 30</div>
      {final('$6.77m Vol.')}{final('$1.26m Vol.')}{final('$5.27m Vol.')}
    </div>
  );
}
function TradePanel() {
  return (
    <div style={{ paddingRight: 64, boxShadow: 'inset 1px 1px #1b1b1b, inset 0 -1px #1b1b1b', alignSelf: 'flex-start' }}>
      <div className="ct-trade ct-line"><div className="ct-line">
        <div className="row"><img alt="" src={nyg} className="ct-team" /><div className="tt"><span style={{ color: '#fff' }}>GiANTS VS PATRIOTS</span><span style={{ color: '#305fc4' }}>GIANTS</span></div></div>
        <div className="row bs">
          <span>Buy</span><span style={{ fontWeight: 400, opacity: 0.8 }}>Sell</span>
          <i style={{ position: 'absolute', left: 12, bottom: -1, width: 49, height: 2, background: '#7ab95b' }} />
          <span className="ct-market">Market<Img src={chevron} s={14} style={{ opacity: 0.3 }} /></span>
        </div>
        <div className="ct-tbody">
          <div className="ct-pick">
            <span><b style={{ background: 'linear-gradient(to bottom, #1241a6, #103485)' }}><i>NYG</i>25¢</b><LCorners c="#1241a6" /></span>
            <span style={{ opacity: 0.5 }}><b style={{ background: 'linear-gradient(to bottom, #1c1c1c, #121111)', '--e': '#121111' } as CSSProperties}><i>NE</i>76¢</b></span>
          </div>
          <div className="ct-amount"><span>Amount</span><b>$<span style={{ opacity: 0.3 }}>0</span></b></div>
          <div className="ct-buy"><b style={{ background: 'linear-gradient(to bottom, #639e46, #7ab95b)', '--e': '#87c469', color: '#fff', textShadow: '0 0.5px 0.5px rgba(255,255,255,0.25)' } as CSSProperties}>Buy</b><LCorners c="#7ab95b" /></div>
          <div className="ct-terms">By Trading, you agree to the <u>Terms of Use.</u></div>
        </div>
      </div></div>
    </div>
  );
}
function SportsScreen() {
  return (
    <div className="ct-page">
      <Chrome tabs={<TabsLine tabs={TABS} active="Sport" style={{ height: 42.46 }} />} />
      <div style={{ display: 'flex', paddingLeft: 64, height: 745 }}>
        <div className="ct-line" style={{ width: 198, flex: 'none' }} />
        <SportsGames />
        <TradePanel />
      </div>
    </div>
  );
}

// --- the Futures page (373:111307), whole ---
type Bar = [team: string, w: number, color: string, pct: number];
const BARS: [string, Bar[]][] = [
  ['Super BOWL WINNEr', [['Los Angeles', 511, '#006361', 13], ['Philadelphia', 420, '#11687f', 12], ['Seattle', 223, '#1d4e9b', 7], ['Greenbay', 223, '#2f6456', 7], ['Buffalo', 223, '#1e58cd', 7]]],
  ['AFC CHAMPION', [['Los Angeles', 511, '#1361b1', 31], ['Philadelphia', 420, '#11687f', 21], ['Seattle', 223, '#1d4e9b', 14], ['Greenbay', 223, '#306457', 13], ['Buffalo', 120, '#1e58cd', 3]]],
  ['AFC CHAMPION', [['Denver', 506, '#f05211', 16], ['New England', 420, '#154182', 15], ['Indianapolis', 223, '#0e56a4', 14], ['Buffalo', 223, '#1e58cd', 14], ['Balitimore', 183, '#5440bb', 12]]],
];
const AWARDS: [string, [string, number][]][] = [
  ['Offensive Rookie of the Year', [['Tetairora Mcmillan', 33], ['Emeka Egbuka', 33], ['Jaxson Dart', 21], ['Tyler Warren', 15], ['Quinshon Judkins', 3]]],
  ['DEfensive Rookie of the Year', [['Jalon Walker', 10], ['James Pearce JR.', 8], ['Abdul Carter', 6], ['Mike Green', 6], ['Jihaad Campbell', 5]]],
  ['COACH of the year', [['Mike Vrabel', 41], ['Kyle Shanahan', 38], ['Andy Reid', 24], ['Ben Johnson', 17], ['Mike Macdonald', 16]]],
];
function BarGroup({ title, rows, seed, first }: { title: string; rows: Bar[]; seed: number; first?: boolean }) {
  const p = useOdds(rows.map((r) => r[3]), { seed, every: 3400 });
  return (
    <div className="ct-box ct-line" style={{ width: 736 }}><div className="ct-line">
      <h4>{title}</h4>
      <div className="ct-bars">
        {rows.map(([t, w, c], i) => (
          <div className="ct-bar" key={i}><i /><span>{t}</span><em style={{ width: w, backgroundColor: c }} />
            <Flash value={p[i]} style={{ font: '500 14px/1.4 var(--alm-mono)', letterSpacing: 0.42, color: '#8f8f8f', width: first ? 'auto' : 32, flex: 'none', textAlign: 'right' }}>{Math.max(p[i], 1)}%</Flash></div>
        ))}
      </div>
    </div></div>
  );
}
function AwardBox({ title, rows, seed }: { title: string; rows: [string, number][]; seed: number }) {
  const p = useOdds(rows.map((r) => r[1]), { seed, every: 3400 });
  return (
    <div className="ct-box ct-line" style={{ width: 380 }}><div className="ct-line">
      <h4>{title}</h4>
      <div className="ct-awards">{rows.map(([n], i) => <div key={i}><span>{n}</span><Flash value={p[i]}>{Math.max(p[i], 1)}%</Flash></div>)}</div>
    </div></div>
  );
}
const SPORTS_MENU: [string, string, string?][] = [['NFL', nfl, '129'], ['CFB', cfb, '45'], ['NBA', nba, '10'], ['NHL', nhl, '5'], ['CS2', cs2, '1'], ['DOTA 2', dota, '15'], ['VALORANT', valorant, '0'], ['FOOTBALL', football], ['CRICKET', cricket]];
function FuturesScreen() {
  return (
    <div className="ct-page">
      <Chrome tabs={<TabsLine tabs={TABS} active="Sport" style={{ height: 42.46 }} />} />
      <div style={{ display: 'flex', paddingRight: 64, height: 745, overflow: 'hidden' }}>
        <div style={{ paddingLeft: 64, boxShadow: 'inset 0 -1px #1b1b1b', alignSelf: 'flex-start' }}>
          <div className="ct-side ct-line">
            <div className="grp"><Item icon={live} label="Live" /><Item icon={futures} label="Futures" on /></div>
            <div className="grp"><div className="ct-label">Popular</div>{SPORTS_MENU.map(([l, ic, n]) => <Item key={l} icon={ic} label={l} n={n} more={!n} />)}</div>
            <div className="grp"><div className="ct-label">Discover</div><Item icon={nfl} label="NFL" more /><Item icon={cfb} label="CFB" more /></div>
          </div>
        </div>
        <div className="ct-line" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <div className="ct-fhead"><h3>Futures</h3><span className="ct-price">Price<Img src={downSm} s={14} /><Corners /></span></div>
          <div className="ct-sub"><span className="on">NFL</span><span>NBA</span><span>EPL</span></div>
          <div style={{ display: 'flex' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div className="ct-sect ct-line">Team Championship Predictions</div>
              {BARS.map(([t, r], i) => <BarGroup key={i} title={t} rows={r} seed={i + 4} first={i === 0} />)}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="ct-sect ct-line">Individual Awards Predictions</div>
              {AWARDS.map(([t, r], i) => <AwardBox key={i} title={t} rows={r} seed={i + 8} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- the Finance page (373:111515): only its left side shows ---
type Stock = { title: string; icon: string; rows: [string, string][]; chip: string; meta: [string, string] };
const STOCKS: Stock[][] = [
  [{ title: 'What will NVIDIA (NVDA) hit in November 2025?', icon: nvda, rows: [['$312', '1%'], ['$198', '<1%']], chip: '45% up', meta: ['$2.5M Volume', 'End: 02H 15M'] },
    { title: 'What will Netflix (NFLX) hit in November 2025?', icon: nflx, rows: [['$265', '1%'], ['$249', '<1%']], chip: '78% up', meta: ['$1M Vol', 'End: 01H 45M'] }],
  [{ title: 'What will Tesla (TSLA) hit in November 2025? ', icon: tsla, rows: [['$307', '1%'], ['$237', '<1%']], chip: '56% up', meta: ['$1.2M Volume', 'End: 04H 00M'] },
    { title: 'What will Meta (META) hit in November 2025? ', icon: meta, rows: [['$299', '1%'], ['$210', '<1%']], chip: '90% up', meta: ['$900K Volume', 'End: 05H 10M'] }],
  [{ title: 'What will Rocket Lab (RKLB) hit in November 2025? ', icon: rklb, rows: [['$289', '1%'], ['$223', '<1%']], chip: '67% up', meta: ['$1.5M Volume', 'End: 07H 05M'] },
    { title: 'What will Palantir (PLTR) hit in November 2025?November 2025?', icon: pltr, rows: [['$301', '1%'], ['$223', '<1%']], chip: '23% up', meta: ['$2M Volume', 'End: 08H 15M'] }],
  [{ title: 'What will Apple (AAPL) hit in November 2025? ', icon: aapl, rows: [], chip: '', meta: ['', ''] },
    { title: 'What will Amazon (AMZN) hit in November 2025? ', icon: amzn, rows: [], chip: '', meta: ['', ''] }],
];
function StockCard({ s }: { s: Stock }) {
  return (
    <div className="alm-card">
      <div className="ct-chead">
        <div className="alm-card-title"><div className="alm-card-icon"><img alt="" src={s.icon} /></div><p>{s.title}</p></div>
        <div className="alm-card-mark"><Bookmark /></div>
      </div>
      {s.rows.length > 0 && <>
        <div className="alm-card-rows">
          {s.rows.map(([v, p], i) => (
            <div className="alm-card-row" key={i}>
              <span className="v ct-up"><img alt="" src={arrow} />{v}</span>
              <span className="p">{p}</span>
              <span className="yn"><YesNo kind="yes" /><YesNo kind="no" /></span>
            </div>
          ))}
        </div>
        <div className="alm-card-foot">
          <span className="alm-chip"><UpTri />{s.chip}</span>
          <span className="alm-card-meta"><span>{s.meta[0]}</span><span>• {s.meta[1]}</span></span>
        </div>
      </>}
      <Corners />
    </div>
  );
}
const FIN_MENU: [string, string][] = [['Stoks', '129'], ['Earning', '45'], ['Indices', '10'], ['commodities', '5'], ['Forex', '1'], ['Acquisitions', '15'], ['Earning calls', '0'], ['IPO', '15'], ['Fed rates', '31'], ['prediction', '11'], ['Treasuries', '3']];
function FinanceScreen() {
  return (
    <div className="ct-page">
      <Chrome tabs={<TabsPill tabs={TABS_CRYPTO} active="Finance" px={52} width={998} style={{ height: 42.46 }} />} />
      <div style={{ display: 'flex', padding: '0 64px', height: 742 }}>
        <div className="ct-side ct-line" style={{ alignSelf: 'flex-start' }}>
          <div className="grp">
            <Item icon={all} label="All" n="272" on /><Item icon={daily} label="Daily" n="19" /><Item icon={weekly} label="Weekly" n="27" /><Item icon={monthly} label="Monthly" n="51" />
            <i style={{ height: 1, background: '#1b1b1b' }} />
            {FIN_MENU.map(([l, n]) => <Item key={l} label={l} n={n} />)}
          </div>
        </div>
        <div className="ct-cells">
          {STOCKS.map((r, i) => (
            <div className="ct-crow" key={i}>
              {r.map((s, j) => <div className="ct-cell ct-line" key={j}><StockCard s={s} /></div>)}
              <div className="ct-cell ct-line" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Categories() {
  return (
    <div className="alm" style={{ position: 'relative', width: 1320, height: 530, overflow: 'hidden', background: '#161616' }}>   {/* (fahmi: a little greyer than the screens, so they read as framed) */}
      <div className="ct-screen" style={{ left: -313.7 }}><SportsScreen /></div>
      <div className="ct-screen" style={{ left: 348 }}><FuturesScreen /></div>
      <div className="ct-screen" style={{ left: 1009.7 }}><FinanceScreen /></div>
    </div>
  );
}

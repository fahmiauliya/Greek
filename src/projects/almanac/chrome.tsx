import type { CSSProperties } from 'react';
import './chrome.css';
import bannerDots from './content-01/banner-dots.png';
import avatar from './content-01/avatar.webp';

// Almanac's top chrome as the story visuals show it (fahmi's Portfolio v1.0, the product's own header): the green
// announcement banner, the nav bar (ALMANAC / MARKET / LEADERBOARD, search, Portfolio / Cash, DEPOSIT, bell, avatar)
// and the category tabs, in its two kinds. Everything at the product's 1x size (a 1440 px page); a scene scales it
// (transform: scale, origin 0 0) to the size Figma drew it. Icons are the file's own strokes, drawn here at 1x.

export const PAGE = 1440;

// the L marks at a box's four corners
export const LCorners = ({ c = '#457030', s = 3 }: { c?: string; s?: number }) => (
  <>{(['tl', 'tr', 'bl', 'br'] as const).map((k) => <i key={k} className={`almc-lc ${k}`} style={{ '--c': c, '--s': `${s}px` } as CSSProperties} />)}</>
);

const Coin = () => (
  <svg width="12" height="12" viewBox="0 0 7.433 7.433" fill="none" stroke="#fff" strokeWidth="0.4646" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6.736 3.02c0 .77-1.352 1.394-3.02 1.394S.697 3.79.697 3.02 2.049 1.626 3.717 1.626s3.02.624 3.02 1.394z" />
    <path d="M3.717 4.414v1.393M.697 3.02v1.394c0 .697 1.161 1.393 3.02 1.393s3.02-.696 3.02-1.393V3.02M5.575 4.126V5.52M1.858 4.126V5.52" />
  </svg>
);
const Close = () => (
  <svg width="16" height="16" viewBox="0 0 9.911 9.911" fill="none" stroke="#fff" strokeWidth="0.6194" strokeLinecap="round" opacity="0.8" aria-hidden="true">
    <path d="M7.743 2.168L2.168 7.743M7.743 7.743L2.168 2.168" />
  </svg>
);
export const SearchIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 8.672 8.672" aria-hidden="true">
    <path fill="#fff" d="M3.794.813a2.981 2.981 0 0 1 2.289 4.889L7.78 7.398a.271.271 0 0 1-.383.383L5.7 6.085A2.981 2.981 0 1 1 3.794.813zm0 .543a2.438 2.438 0 1 0 0 4.878 2.438 2.438 0 0 0 0-4.878z" />
  </svg>
);
const Bell = () => (
  <svg width="18.67" height="18.67" viewBox="0 0 11.563 11.563" fill="none" stroke="#fff" strokeWidth="0.7227" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4.336 8.673a1.445 1.445 0 0 0 2.891 0" />
    <path d="M2.528 4.698a3.252 3.252 0 1 1 6.504 0c0 1.618.375 2.918.673 3.433a.361.361 0 0 1-.312.542H2.167a.361.361 0 0 1-.311-.542c.298-.515.672-1.815.672-3.433z" />
  </svg>
);
export const TrendIcon = ({ color = '#fff' }: { color?: string }) => (
  <svg width="14" height="14" viewBox="0 0 8.672 8.672" fill="none" stroke={color} strokeWidth="0.6194" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7.859 1.897L4.607 5.149 3.252 3.794.813 6.233M7.859 4.065V1.897H5.691" />
  </svg>
);

export function Banner({ width = PAGE, style }: { width?: number; style?: CSSProperties }) {
  return (
    <div className="almc-banner" style={{ width, ...style }}>
      <img alt="" src={bannerDots} className="dots" style={{ left: -171, transform: 'translateY(-50%) scaleX(-1)' }} />
      <img alt="" src={bannerDots} className="dots" style={{ right: -140, transform: 'translateY(-50%)' }} />
      <span className="coin-wrap"><span className="coin"><Coin /></span><LCorners s={2.3} /></span>
      <p>Earn up to $100,000 each week, start trading today for a chance to climb the leaderboard and claim weekly rewards.</p>
      <span className="x"><Close /></span>
    </div>
  );
}

export function NavBar({ width = PAGE, style }: { width?: number; style?: CSSProperties }) {
  return (
    <div className="almc-nav" style={{ width, ...style }}>
      <div className="l">
        <div className="logo"><span style={{ transform: 'translate(-0.9px, -1.2px)' }}>Almanac</span></div>
        <i className="vr" />
        <div className="menu"><span>Market</span><span>Leaderboard</span></div>
      </div>
      <div className="r">
        <div className="almc-search">
          <span className="b"><SearchIcon /><LCorners c="#8d8da5" s={1.4} /></span>
          <span>Find your market</span>
        </div>
        <i className="vr" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="almc-money">
            <div><i>Portfolio</i><b>$0.00</b></div>
            <div><i>Cash</i><b>$0.00</b></div>
          </div>
          <div className="almc-deposit"><span>DEPOSIT</span></div>
        </div>
        <i className="vr" />
        <span className="almc-bell"><Bell /></span>
        <span className="almc-avatar"><img alt="" src={avatar} /></span>
      </div>
    </div>
  );
}

export const TABS = ['Trending', 'News', '|', 'Politics', 'Sport', 'Finance', 'Geopolitics', 'Earnings'];
export const TABS_CRYPTO = ['Trending', 'News', '|', 'Politics', 'Crypto', 'Sport', 'Finance', 'Geopolitics', 'Earnings'];

// the line kind: Trending with its arrow, a hairline after News, the active tab in medium white over a green line
export function TabsLine({ tabs = TABS, active = 'Trending', width = PAGE, style }: { tabs?: string[]; active?: string; width?: number; style?: CSSProperties }) {
  return (
    <div className="almc-tabs" style={{ width, ...style }}>
      {tabs.map((t, i) => t === '|' ? <i key={i} className="vr" /> : (
        <span key={i} className={t === active ? 'on' : undefined}>{t === 'Trending' && <TrendIcon />}{t}</span>
      ))}
    </div>
  );
}

// the component kind: grey items 12 px padded, the active one white over a grey hairline
export function TabsPill({ tabs = TABS_CRYPTO, active, width = PAGE, px = 48, style }: { tabs?: string[]; active: string; width?: number; px?: number; style?: CSSProperties }) {
  return (
    <div className="almc-ptabs" style={{ width, padding: `0 ${px}px`, ...style }}>
      <div>
        {tabs.map((t, i) => t === '|' ? <i key={i} className="vr" /> : (
          <span key={i} className={t === active ? 'on' : undefined}>{t === 'Trending' && <TrendIcon color="#8f8f8f" />}{t}</span>
        ))}
      </div>
    </div>
  );
}

// the grid's toolbar (search, filter, sort) and the bookmark tab at the page's right edge (the homepage grids)
const Glass = () => (
  <svg width="12" height="12" viewBox="0 0 7.433 7.433" fill="none" stroke="#fff" strokeWidth="0.4646" strokeLinecap="round" opacity="0.3" aria-hidden="true">
    <circle cx="3.252" cy="3.252" r="2.323" /><path d="M4.895 4.895l1.61 1.61" /></svg>
);
const Sliders = () => (
  <svg width="16" height="16" viewBox="0 0 9.911 9.911" fill="none" stroke="#fff" strokeWidth="0.6194" strokeLinecap="round" aria-hidden="true">
    <circle cx="4.026" cy="3.097" r="0.929" /><circle cx="6.504" cy="6.814" r="0.929" /><path d="M4.956 3.097h3.407M1.549 3.097h1.548M7.433 6.814h.93M1.549 6.814h4.026" /></svg>
);
const Chevron = () => (
  <svg width="16" height="16" viewBox="0 0 9.911 9.911" fill="none" stroke="#fff" strokeWidth="0.6194" strokeLinecap="round" strokeLinejoin="round" opacity="0.3" aria-hidden="true">
    <path d="M8.053 3.717L4.956 6.814 1.858 3.717" /></svg>
);
const Book = () => (
  <svg width="16" height="16" viewBox="0 0 9.911 9.911" fill="none" stroke="#666" strokeWidth="0.6194" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6.814 1.239v3.717l-1.24-.93-1.238.93V1.239M1.858 8.363a.929.929 0 0 1 .93-.93h5.265V1.24H2.787a.929.929 0 0 0-.929.929v6.195zM1.858 8.363v.309h5.575" /></svg>
);

export const GridBar = () => (
  <div className="almc-bar">
    <div className="l">
      <span className="almc-field" style={{ width: 200, color: '#6e706d' }}><Glass />Search<LCorners /></span>
      <span className="almc-filter"><span style={{ opacity: 0.5, display: 'grid', placeItems: 'center', width: 24, height: 24 }}><Sliders /></span><LCorners s={2.5} /></span>
    </div>
    <span className="almc-field" style={{ padding: '4px 6px 4px 10px', color: '#fff' }}>Default<Chevron /></span>
  </div>
);
export const SideMark = () => <span className="almc-side"><Book /></span>;

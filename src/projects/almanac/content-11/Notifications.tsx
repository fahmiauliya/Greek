import { Corners, MarketCard, reducedMotion } from '../kit';
import { NavBar, TabsPill, GridBar, SideMark, PAGE } from '../chrome';
import './notifications.css';
import ltc from '../content-01/ltc.webp';
import xrp from '../content-01/xrp.webp';
import ada from '../content-01/ada.webp';
import dot from '../content-01/dot.webp';

// Notifications, empty (fahmi's Portfolio v1.0 372:1160, 656.4 x 523.5): the Almanac homepage at 0.8941x (its 1440 px
// page drawn 1287.6 px wide, its right half in the frame), dimmed, with the bell lit and its dropdown open: "You have
// no notifications". The page is the product's chrome and Home Cards at 1x, scaled (a transform, not zoom). The
// dropdown fades in once, then all holds still (at once with reduced motion).
const K = 1287.559326 / PAGE;

const Ic = ({ src }: { src: string }) => <img alt="" src={src} />;
type C = { path: string; title: string; icon: string; rows: [string, number][] };
const ROWS: (C | null)[][] = [
  [null,
    { path: 'Asset > Litecoin', title: 'Digital Currency Surge or Drop - November 17, 7PM ET', icon: ltc, rows: [['123,456', 75], ['90,000', 28]] },
    { path: 'Coin > Ripple', title: 'Crypto Rise or Fall - November 17, 7PM ET', icon: xrp, rows: [['150,000', 75], ['90,000', 28]] }],
  [null,
    { path: 'Currency > Cardano', title: 'Blockchain Boom or Bust - November 17, 7PM ET', icon: ada, rows: [['110,000', 67], ['95,000', 39]] },
    { path: 'Unit > Polkadot', title: 'Token Value Up or Down - November 17, 7PM ET', icon: dot, rows: [['300,000', 77], ['85,000', 36]] }],
];

// the grey banner's dot field (7 rows of 9; three dots lit)
const LIT = new Set(['1-5', '3-6', '4-7']);
const Dots = () => (
  <div className="nt-dots" aria-hidden="true">
    {Array.from({ length: 7 }, (_, r) => <div key={r}>{Array.from({ length: 9 }, (_, c) => <i key={c} className={LIT.has(`${r}-${c}`) ? 'b' : undefined} />)}</div>)}
    <span className="glow" />
  </div>
);
const Close = () => (
  <svg className="x" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#d6d6d6" strokeLinecap="round" aria-hidden="true"><path d="M12.5 3.5l-9 9M12.5 12.5l-9-9" /></svg>
);
const Bell = () => (
  <svg width="16.691" height="16.691" viewBox="0 0 16.6906 16.6906" fill="none" stroke="#fff" strokeWidth="1.043" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6.259 12.519a2.086 2.086 0 0 0 4.173 0" />
    <path d="M3.649 6.781a4.694 4.694 0 1 1 9.389 0c0 2.335.541 4.212.971 4.955a.522.522 0 0 1-.45.782H3.128a.522.522 0 0 1-.449-.782c.43-.743.97-2.62.97-4.955z" /></svg>
);
const BellSlash = () => (
  <svg width="21.459" height="21.459" viewBox="0 0 21.4593 21.4593" aria-hidden="true">
    <defs><linearGradient id="nt-bs" x1="0" y1="2.011" x2="0" y2="19.453" gradientUnits="userSpaceOnUse"><stop stopColor="#fff" /><stop offset="1" stopColor="#ececec" /></linearGradient></defs>
    <path fill="url(#nt-bs)" style={{ filter: 'drop-shadow(0 .352px .176px rgba(0,0,0,.15))' }} d="M18.596 16.094C18.584 16.116 18.566 16.134 18.546 16.147C18.525 16.16 18.501 16.168 18.476 16.171C18.452 16.173 18.427 16.169 18.404 16.16C18.381 16.151 18.361 16.136 18.345 16.118L6.98 3.62C6.948 3.584 6.925 3.542 6.911 3.496C6.897 3.45 6.893 3.401 6.899 3.353C6.905 3.306 6.922 3.26 6.947 3.219C6.973 3.178 7.007 3.144 7.047 3.117C8.168 2.376 9.485 1.991 10.828 2.012C14.502 2.067 17.419 5.121 17.436 8.795C17.448 11.719 18.133 13.953 18.594 14.746C18.715 14.95 18.778 15.183 18.778 15.42C18.779 15.657 18.716 15.89 18.596 16.094ZM17.932 17.655C18.052 17.787 18.114 17.961 18.106 18.138C18.097 18.316 18.018 18.483 17.887 18.603C17.755 18.722 17.581 18.785 17.403 18.776C17.226 18.767 17.058 18.689 16.939 18.557L15.309 16.765H14.012C13.859 17.523 13.448 18.205 12.849 18.695C12.25 19.185 11.5 19.453 10.726 19.453C9.952 19.453 9.202 19.185 8.603 18.695C8.004 18.205 7.593 17.523 7.44 16.765H4.016C3.788 16.766 3.562 16.708 3.363 16.597C3.163 16.485 2.996 16.324 2.877 16.129C2.751 15.917 2.684 15.676 2.683 15.431C2.681 15.185 2.746 14.943 2.87 14.73C3.335 13.915 4.018 11.659 4.018 8.718C4.017 7.535 4.331 6.373 4.928 5.352L3.521 3.804C3.46 3.739 3.413 3.662 3.383 3.579C3.352 3.496 3.338 3.407 3.342 3.319C3.345 3.23 3.367 3.143 3.404 3.063C3.442 2.982 3.495 2.91 3.561 2.85C3.626 2.791 3.703 2.745 3.787 2.715C3.871 2.685 3.959 2.672 4.048 2.677C4.136 2.682 4.223 2.704 4.303 2.743C4.383 2.781 4.455 2.835 4.513 2.902L17.932 17.655ZM12.623 16.765H8.829C8.967 17.157 9.224 17.497 9.564 17.738C9.904 17.979 10.31 18.108 10.726 18.108C11.143 18.108 11.549 17.979 11.889 17.738C12.228 17.497 12.485 17.157 12.623 16.765Z" />
  </svg>
);

function Dropdown() {
  return (
    <div className={`nt-dd${reducedMotion() ? '' : ' in'}`}>
      <div className="nt-in">
        <span className="nt-pat" />
        <span className="nt-ic"><span><BellSlash /></span></span>
        <div className="nt-tx">
          <p>You have no notifications</p>
          <p>Start trading on Almanac and you will receive notifications related to participating markets</p>
        </div>
      </div>
      <span className="nt-crn"><Corners size={1.788} /></span>
    </div>
  );
}

export default function Notifications() {
  return (
    <div className="alm nt">
      <div className="nt-page" style={{ transform: `scale(${K})` }}>
        <div className="nt-banner">
          <Dots />
          <span className="coin" />
          <p>Earn up to $100,000 each week, start trading today for a chance to climb the leaderboard and claim weekly rewards.</p>
          <Close />
        </div>
        <NavBar style={{ height: 70.13 }} />
        <TabsPill active="Trending" px={52} style={{ height: 44.13 }} />
        <div className="nt-grid">
          <div className="nt-col">
            <GridBar />
            <div className="nt-rows">
              {ROWS.map((row, r) => (
                <div className="nt-row" key={r}>
                  {row.map((c, i) => (
                    <div className="nt-cell" key={i}>
                      {c && <MarketCard live={false} path={c.path} title={c.title} icon={<Ic src={c.icon} />} rows={c.rows.map(([v, p]) => ({ v, p }))} />}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <SideMark />
        </div>
      </div>
      <i className="nt-dim-x" />
      <i className="nt-dim-y" />
      <span className="nt-bell"><Bell /></span>
      <Dropdown />
    </div>
  );
}

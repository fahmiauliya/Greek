import { useEffect, useState, type CSSProperties } from 'react';
import { Corners, reducedMotion } from '../kit';
import './referral.css';
import grain from '../content-06/grain.png';
import dots from './dots.webp';
import hands from './hands.webp';
import glow from './glow.svg';
import chipGlow from './chip-glow.svg';
import ray9 from './ray-9.svg';
import ray10 from './ray-10.svg';
import ray11 from './ray-11.svg';
import ray12 from './ray-12.svg';
import ray13 from './ray-13.svg';

// Invite and earn (fahmi's Portfolio v1.0 373:41610, 814 x 540): Almanac's referral card beside the dithered artwork
// of one hand passing a coin to another, under light rays, with its three chips (Connect, Rewarded, Share). The invite
// link types in once; then it all holds still.
const LINK = 'https://almanac-market/join/Hyqg4jsu';

function useTyped(text: string, { delay = 700, every = 38 } = {}) {
  const [n, setN] = useState(reducedMotion() ? text.length : 0);
  useEffect(() => {
    if (reducedMotion()) { setN(text.length); return; }
    let id = 0, i = 0;
    const step = () => { i++; setN(i); if (i < text.length) id = window.setTimeout(step, every); };
    id = window.setTimeout(step, delay);
    return () => clearTimeout(id);
  }, [text, delay, every]);
  return text.slice(0, n);
}

// a light ray (its blurred SVG at its own size) centred on the coin and turned
const Ray = ({ src, w, h, r, x = 208.22, y = 204.73, style }: { src: string; w: number; h: number; r: number; x?: number; y?: number; style?: CSSProperties }) => (
  <img className="rf-ray" alt="" src={src} style={{ left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${r}deg)`, ...style }} />
);

// a chip over the artwork: grey mono label, a soft glow above and below, the grain at 15 %
const Chip = ({ label, x, y, gx = 0 }: { label: string; x: number; y: number; gx?: number }) => (
  <span className="rf-chip" style={{ left: x, top: y }}>
    <i className="rf-chip-grain" />
    <img alt="" src={chipGlow} style={{ left: `calc(50% + ${gx}px)`, top: `calc(50% - 11.41px)`, transform: 'translate(-50%, -50%)' }} />
    <img alt="" src={chipGlow} style={{ left: `calc(50% + ${gx}px)`, bottom: -11.65 - 14.13, transform: 'translateX(-50%)' }} />
    <b>{label}</b>
  </span>
);

// a connector: a hairline ending in a small white square
const Wire = ({ x, y, w, sq, t, flip }: { x: number; y: number; w: number; sq: number; t: number; flip?: boolean }) => (
  <span className="rf-wire" style={{ left: x, top: y, width: w, height: sq, transform: flip ? 'scaleX(-1)' : undefined }}>
    <i style={{ width: sq, height: sq }} /><i style={{ left: sq * 0.667, right: 0, top: (sq - t) / 2, height: t }} />
  </span>
);

export default function Referral() {
  const link = useTyped(LINK);
  return (
    <div className="alm rf" style={{ ['--rf-grain' as string]: `url(${grain})` } as CSSProperties}>
      <div className="rf-band">
        <div className="rf-art">
          <img className="rf-dots" alt="" src={dots} />
          <Ray src={ray10} w={41.3368} h={218.821} r={-58.41} />
          <Ray src={ray12} w={29.5427} h={218.821} r={-116.51} />
          <Ray src={ray13} w={29.5427} h={218.821} r={-89.06} />
          <Ray src={ray11} w={41.3368} h={124.538} r={-113.57} x={208.21} />
          <Chip label="SHARE" x={132.84} y={242.55} gx={0.02} />
          <Wire x={172.66} y={250.86} w={15.577} sq={2.077} t={0.692} flip />
          <img className="rf-glow" alt="" src={glow} />
          <img className="rf-hands" alt="" src={hands} />
          <Ray src={ray9} w={88.83} h={418.398} r={38.62} x={208.97} y={194.95} style={{ mixBlendMode: 'overlay' }} />
          <i className="rf-fade r" />
          <i className="rf-fade l" />
          <Chip label="REWARDED" x={253.81} y={199.54} gx={-0.19} />
          <Wire x={236.29} y={206.33} w={12.718} sq={1.696} t={0.565} />
          <Chip label="Connect" x={109.1} y={150.93} gx={0.05} />
          <Wire x={155.45} y={157.71} w={12.719} sq={1.696} t={0.565} flip />
        </div>
        <i className="rf-fade t" />
        <i className="rf-fade b" />
      </div>

      {/* the frame's hairline grid */}
      <i className="rf-ln" style={{ left: 0, top: 69.91, width: 814, height: 0.57 }} />
      <i className="rf-ln" style={{ left: 0, top: 461.65, width: 814, height: 0.565 }} />
      <i className="rf-ln" style={{ left: 36, top: 0, width: 0.565, height: 540 }} />
      <i className="rf-ln" style={{ left: 409, top: 0, width: 0.565, height: 540 }} />
      <i className="rf-ln" style={{ left: 777.435, top: 0, width: 0.565, height: 540 }} />

      {/* the invite card */}
      <div className="rf-card">
        <div className="rf-in">
          <span className="rf-tag">Invite &amp; Earn</span>
          <div className="rf-copy">
            <h2>Invite Your Friends, <br />Earn 10% of Their Fees</h2>
            <p>Got friends who love calling markets early? Share your Almanac link and you’ll earn 10% of the trading fees from people you bring in by sharing</p>
          </div>
          <div className="rf-field">
            <span className="rf-label">Share invite link</span>
            <div className="rf-input">
              <span className="rf-link">{link}</span>
              <span className="rf-copybtn"><span className="rf-cb-in"><i className="rf-copy-grain" /><b>Copy Link</b></span><Corners size={1.131} /></span>
            </div>
          </div>
          <Corners size={1.131} />
        </div>
      </div>
    </div>
  );
}

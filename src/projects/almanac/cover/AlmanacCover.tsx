import type { CSSProperties } from 'react';
import { MarketCard } from '../kit';
import hands from './hands.webp';
import dots from './dots.webp';
import btc1 from './btc-1.png';
import btc2 from './btc-2.png';
import btc3 from './btc-3.webp';

// The Almanac cover (fahmi's Portfolio v1.0 372:1104, 836 × 627), in code: the Bitcoin market card (the product's
// Home Card at 1.5606x) in its thin frame, over the dithered hands passing money (Almanac's own artwork) on black, a
// soft dark at both sides and the hairline grid. The card's odds tick gently, as a live market's.
export const COVER_SIZE: [number, number] = [836, 627];
const K = 1.56061;                                   // the card's scale in the cover (its frame: 682.5 px)
const line = (s: CSSProperties): CSSProperties => ({ position: 'absolute', background: '#1b1b1b', ...s });

export const BtcIcon = () => (<>
  <img alt="" src={btc1} /><img alt="" src={btc2} /><img alt="" src={btc3} />
</>);

export function AlmanacCoverScene() {
  return (
    <div className="alm" style={{ position: 'relative', width: 836, height: 627, overflow: 'hidden', background: '#000' }}>
      {/* (the art group: 836.5 x 864.4, centred, a little taller than the cover) */}
      <div style={{ position: 'absolute', left: '50%', top: 'calc(50% + 0.5px)', width: 836.48, height: 864.37, transform: 'translate(-50%, -50%)' }}>
        <img alt="" src={dots} style={{ position: 'absolute', left: '50%', top: '50%', width: 968.93, height: 1291.9, transform: 'translate(-50%, -50%)', opacity: 0.5, mixBlendMode: 'plus-lighter', objectFit: 'cover' }} />
        <img alt="" src={hands} style={{ position: 'absolute', left: 'calc(50% + 22.63px)', top: 'calc(50% - 30.19px)', width: 881.74, height: 587.9, transform: 'translate(-50%, -50%)', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', left: 597.16, top: 0, width: 263.73, height: 820.22, background: 'linear-gradient(to left, #0d0d0d 11%, rgba(13,13,13,0))' }} />
        <div style={{ position: 'absolute', left: 0, top: -5.81, width: 263.73, height: 826.03, background: 'linear-gradient(to right, #0d0d0d 11%, rgba(13,13,13,0))' }} />
      </div>
      {/* the hairline grid (in the art's frame: it starts 98.5 px above the cover) */}
      <i style={line({ left: 76.47 - 0.78, top: 0, width: 1.56, height: 627 })} />
      <i style={line({ left: 758.45 - 0.78, top: 0, width: 1.56, height: 627 })} />
      <i style={line({ left: 0, top: 213.8 - 98.5 - 0.78, width: 836, height: 1.56 })} />
      <i style={line({ left: 0, top: 610.2 - 98.5 - 0.78, width: 836, height: 1.56 })} />
      {/* the card in its frame */}
      <div style={{ position: 'absolute', left: 'calc(50% - 0.52px)', top: '50%', width: 682.5, transform: 'translate(-50%, -50%)', border: '1.561px solid #1b1b1b', padding: 12.485 }}>
        <div style={{ zoom: K, width: 421.33 }}>            {/* (zoom, not a transform: its frame wraps the scaled card) */}
          <MarketCard seed={3} path="Token > Etherium" title="Bitcoin Up or Down - November 17, 7PM ET" icon={<BtcIcon />}
            rows={[{ v: '100,000', p: 89 }, { v: '80,000', p: 34 }]} style={{ width: 421.33 }} />
        </div>
      </div>
    </div>
  );
}

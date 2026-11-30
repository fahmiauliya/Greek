import { useEffect, useState, type CSSProperties } from 'react';
import { reducedMotion } from '../kit';
import './transfer.css';
import art from './art.png';
import qr from './qr.png';
import btc from './btc.svg';
import btcSm from './btc-sm.svg';
import back from './back.svg';
import close from './close.svg';
import chevron from './chevron.svg';
import info from './info.svg';

// Transfer Crypto (fahmi's Portfolio v1.0 372:1141, 656 x 524): Almanac's deposit modal at the frame's own scale
// (0.5244x the product), over the dithered artwork at half strength and four hairline corner frames. The QR code builds
// in rows of pixels and the deposit address types in once; then it all holds still.
const ADDRESS = 'bsu12ixasio3n23o43n5345oj54n234o123n2';

// a corner bracket (an L of `t` px lines, `s` px long) at one corner of its parent
type Corner = 'tl' | 'tr' | 'bl' | 'br';
function Br({ at, s, t, c, x, y }: { at: Corner; s: number; t: number; c: string; x: number; y: number }) {
  const st: CSSProperties = { width: s, height: s, borderColor: c };
  if (at[0] === 't') { st.top = y; st.borderTopWidth = t; } else { st.bottom = y; st.borderBottomWidth = t; }
  if (at[1] === 'l') { st.left = x; st.borderLeftWidth = t; } else { st.right = x; st.borderRightWidth = t; }
  return <i className="tc-br" style={st} />;
}
// the green corner brackets of the selects, the address box and the copy button
const Greens = ({ o = -0.26 }: { o?: number }) => (<>
  {(['tl', 'tr', 'bl', 'br'] as Corner[]).map((a) => <Br key={a} at={a} s={1.573} t={0.524} c="#457030" x={o} y={o} />)}
</>);
const Ic = ({ src, s }: { src: string; s: number }) => <img className="tc-ic" alt="" src={src} width={s} height={s} />;
const Coin = () => <span className="tc-coin-sm"><img alt="" src={btcSm} /></span>;

function useTyped(text: string, { delay = 900, every = 34 } = {}) {
  const [n, setN] = useState(reducedMotion() ? text.length : 0);
  useEffect(() => {
    if (reducedMotion()) { setN(text.length); return; }
    let id = 0, i = 0;
    const step = () => { i++; setN(i); if (i < text.length) id = window.setTimeout(step, every); };
    id = window.setTimeout(step, delay);
    return () => clearTimeout(id);
  }, [text, delay, every]);
  return n;
}

export default function TransferCrypto() {
  const n = useTyped(ADDRESS);
  const typing = n < ADDRESS.length;
  return (
    <div className="alm tc">
      <img className="tc-art" alt="" src={art} />
      <i className="tc-frame" style={{ left: 0, top: 0, borderBottomWidth: 0.456, borderRightWidth: 0.46 }} />
      <i className="tc-frame" style={{ left: 0, top: 439, borderTopWidth: 0.456, borderRightWidth: 0.46 }} />
      <i className="tc-frame" style={{ left: 467, top: 0, borderBottomWidth: 0.456, borderLeftWidth: 0.46 }} />
      <i className="tc-frame" style={{ left: 467, top: 439, borderTopWidth: 0.456, borderLeftWidth: 0.46 }} />

      <div className="tc-modal">
        <div className="tc-inner">
          <div className="tc-head">
            <div className="tc-head-l"><Ic src={back} s={10.487} /><span className="tc-title">Transfer Crypto</span></div>
            <Ic src={close} s={10.487} />
            <Br at="tl" s={2.622} t={0.524} c="#767660" x={0.26} y={0.15} />
            <Br at="tr" s={2.622} t={0.524} c="#767660" x={0.26} y={0.15} />
          </div>
          <Br at="bl" s={2.622} t={0.524} c="#767660" x={-0.26} y={0.17} />
          <Br at="br" s={2.622} t={0.524} c="#767660" x={-0.37} y={0.17} />

          <div className="tc-body">
            <div className="tc-qrcard">
              <div className="tc-qr">
                <img className="tc-qr-code" alt="" src={qr} />
                <span className="tc-coin"><img alt="" src={btc} /></span>
              </div>
              {(['tl', 'tr', 'bl', 'br'] as Corner[]).map((a) => <Br key={a} at={a} s={2.622} t={0.524} c="rgba(255,255,255,.4)" x={-0.26} y={a[0] === 't' ? -0.26 : -0.18} />)}
              <span className="tc-bal">Your balance : $0.00</span>
            </div>

            <div className="tc-row">
              <div className="tc-col">
                <span className="tc-lab">Supported Token</span>
                <div className="tc-sel"><Coin /><span className="v">BTC</span><Ic src={chevron} s={8.39} /><Greens /></div>
              </div>
              <div className="tc-col">
                <span className="tc-lab">Supported Chain<Ic src={info} s={7.341} /></span>
                <div className="tc-sel"><Coin /><span className="v">Bitcoin</span><span className="m">Min $20</span><Ic src={chevron} s={8.39} /><Greens /></div>
              </div>
            </div>

            <div className="tc-addr-wrap">
              <div className="tc-addr">
                <div className="tc-addr-in">
                  <span className="tc-lab"><span className="lab">Your Deposit Address</span><Ic src={info} s={7.341} /></span>
                  <div className="tc-addr-v">{ADDRESS.slice(0, n)}{typing && <i className="tc-caret" />}</div>
                </div>
                <div className="tc-copy"><span>Copy address</span><Greens o={0.26} /></div>
                <Greens />
              </div>
              <div className="tc-stat">
                <div><span className="k">Price Impact :</span><span className="n">{'<0.25%'}</span><Ic src={info} s={7.341} /></div>
                <div><span className="k">Max Slippage :</span><span className="n">1.00%</span></div>
              </div>
              <div className="tc-stat">
                <div><span className="k">Processing Time :</span><span className="n">30 Min</span><Ic src={info} s={7.341} /></div>
                <div><span className="k">Have question?</span><span className="n u">Get Help</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

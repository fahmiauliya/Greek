import { ease, useOn } from '../kit';
import { Value, SITE_W } from '../site/AveaSite';

// Teleoperation out of the box (fahmi's story frame 404:21357, 888 x 530): the website's value section on its own,
// "Teleoperation that works out of the box", three cards with their drawings and the numbers under each. Once on
// screen the drawings come up into their cards one after another and the numbers follow; then it rests.
const K = 730.821 / SITE_W;

export default function ValueSection() {
  const on = useOn(120);
  return (
    <div className="av avs-val" style={{ position: 'relative', width: 888, height: 530, overflow: 'hidden', background: '#f1f1f1' }}>
      <style>{`
        .avs-val .avs-illus { opacity: ${on ? 1 : 0}; translate: 0 ${on ? 0 : 6}px; transition: ${ease(['opacity', 'translate'], 900, 0)}; }
        .avs-val .avs-card:nth-child(2) .avs-illus { transition-delay: 160ms; }
        .avs-val .avs-card:nth-child(3) .avs-illus { transition-delay: 320ms; }
        .avs-val .avs-num { opacity: ${on ? 0.7 : 0}; transition: ${ease(['opacity'], 700, 700)}; }
      `}</style>
      <div style={{ position: 'absolute', left: 78.56, top: 37.8, width: SITE_W, transform: `scale(${K})`, transformOrigin: '0 0' }}><Value /></div>
    </div>
  );
}

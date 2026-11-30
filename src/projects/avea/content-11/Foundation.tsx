import { ease, useOn } from '../kit';
import { Page, SITE_W } from '../site/AveaSite';

// The foundation of physical AI (fahmi's story frame, Row 8: 814 x 540): the website's page in its grey frame at the
// top, the hero: the operator in the headset among the control panels, "The foundation of physical AI". Once on screen
// the picture settles from a touch closer and the headline comes up; then it rests.
export default function Foundation() {
  const on = useOn(120);
  return (
    <div className="av avs-found" style={{ position: 'relative', width: 814, height: 540, overflow: 'hidden', background: '#dcdadb' }}>
      <style>{`
        .avs-found .avs-hero-bg { transform: ${on ? 'none' : 'scale(1.045)'}; transform-origin: 50% 45%; transition: ${ease(['transform'], 2600, 0)}; }
        .avs-found .avs-hero-copy { opacity: ${on ? 1 : 0}; translate: 0 ${on ? 0 : 8}px; transition: ${ease(['opacity', 'translate'], 1000, 700)}; }
      `}</style>
      <div style={{ position: 'absolute', left: 57, top: 57, width: SITE_W }}><Page /></div>
    </div>
  );
}

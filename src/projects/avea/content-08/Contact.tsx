import { reducedMotion, useOn } from '../kit';
import { Page, SITE_H, SITE_W } from '../site/AveaSite';

// Where teams get in touch (fahmi's story frame, Row 4: 814 x 540): the website's page in its grey frame, scrolled to
// the end, the news and the contact footer ("Bring us your teleop puzzle"). Once on screen the page glides down from the
// news to the footer; then it rests.
const END = 487 - SITE_H;                      // the page's top at rest (its foot 53 px above the frame's)
const START = END + 150;

export default function Contact() {
  const on = useOn(150);
  return (
    <div className="av" style={{ position: 'relative', width: 814, height: 540, overflow: 'hidden', background: '#dcdadb' }}>
      <div style={{ position: 'absolute', left: 57, top: 0, width: SITE_W, transform: `translateY(${on ? END : START}px)`,
        transition: reducedMotion() ? 'none' : 'transform 2200ms cubic-bezier(.45,0,.2,1) 200ms' }}>
        <Page />
      </div>
    </div>
  );
}

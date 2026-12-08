// "Inside the Archive" in its showcase frame (Figma 1085:22535, 1153 x 779), from 12. Neoclassical Data
// (src/feature/template.tsx): the baked toile and glass frame with the live feature section inside.
// Fills its box like a cover; the card clock runs only while it's on screen (feature/motion.ts setLive).
import { useRef } from 'react';
import './fonts.css';
import './feature/feature.css';
import { Feature } from './feature/Feature';
import { setLive } from './feature/motion';
import { useFit, useLive } from './live';

const FRAME = { w: 1153, h: 779 };

export function Archive() {
  const ref = useRef<HTMLDivElement>(null);
  const { k, x, y } = useFit(ref, FRAME.w, FRAME.h, 'cover');
  useLive(ref, setLive);
  return (
    <div ref={ref} className="neo-tpl" role="img" aria-label="Inside the Archive, the Ovid feature section"
      style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#1f2b38' }}>
      {k > 0 && (
        <div className="tpl" data-name="5" style={{ left: x, top: y, transform: `scale(${k})` }}>
          <div className="tpl-chat" data-name="chat"><Feature /></div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDialKitController } from 'dialkit';
import { POSTER_FRAME, POSTER_TYPE, PosterView } from './dot/poster/Poster';
import { SKY_ID, SKY_PANEL, type Tab } from './dot/sky/dial';
import { useOpacityVariant } from './dot/sky/variant';
import { TRACKING_ID, TRACKING_PANEL } from './dot/tracking/dial';
import { markDefaults } from './dot/bird/tuning';

// The Take Flight poster, live (fahmi, Dec 8: "use this code" instead of its mp4): his Dot Illustration study
// (Code Explore 9, copied into ./dot as it is), its poster view, the bird, butterfly and manta in dots, at its
// 1040 x 780 frame scaled to the slot. The dots update only while on screen and the tab is visible (dot/stepper.ts),
// drawn at the device's pixels for the size they show at. The panels are DialKit's, with no UI here: their saved
// tuning (dot/bird/dot-bird.tuning.json) is the look.
markDefaults();
const CAST = ['bird', 'butterfly', 'manta'] as const;
const noop = () => {};

export function TakeFlight() {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {   // (shown once its hall, corners and words have decoded: until then the still under it, never a bare white sheet)
    let on = true; const pics = ['/projects/recent-01/dot/hall.webp', '/projects/recent-01/dot/corner.webp', POSTER_TYPE].map((src) => Object.assign(new Image(), { src }).decode().catch(() => {}));
    Promise.race([Promise.all(pics), new Promise((r) => setTimeout(r, 4000))]).then(() => { if (on) requestAnimationFrame(() => on && setReady(true)); });
    return () => { on = false; };
  }, []);
  useLayoutEffect(() => {
    const el = box.current!; const fit = () => setScale(el.clientWidth / POSTER_FRAME.width);
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect();
  }, []);
  const sky = useDialKitController('Sky', SKY_PANEL, { id: SKY_ID, persist: false });
  useOpacityVariant(sky);
  const tracking = useDialKitController('Tracking', TRACKING_PANEL, { id: TRACKING_ID, persist: false });
  const tab = (sky.values.View.tab === 'Poster' ? 'Current' : sky.values.View.tab) as Tab;
  return (
    <div ref={box} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: ready ? '#e9edf3' : 'transparent', opacity: ready ? 1 : 0 }}>
      {scale > 0 && <div style={{ position: 'absolute', left: 0, top: 0, width: POSTER_FRAME.width, height: POSTER_FRAME.height, transformOrigin: '0 0', transform: `scale(${scale})` }}>
        <PosterView sky={sky.values} tab={tab} tracking={tracking.values} animals={[...CAST]} onAction={noop} />
      </div>}
    </div>
  );
}

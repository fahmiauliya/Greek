import { useLayoutEffect, useRef, useState } from 'react';
import { SpaceSignalScan } from './SpaceSignalScan';
import { BackgroundPattern } from './SurfaceDetails';

// (Dec 8) his Space Signal Scan's full view (Code Explore 3, main.tsx's Preview), its 1041 x 780 artboard scaled to the box
export function SpaceSignalLive() {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const node = ref.current!; const fit = () => setScale(node.clientWidth / 1041);
    fit(); const ro = new ResizeObserver(fit); ro.observe(node); return () => ro.disconnect();
  }, []);
  return <div ref={ref} className="preview" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', aspectRatio: 'auto', overflow: 'hidden' }} aria-label="Space Signal Scan">
    {scale > 0 && <div className="artboard" style={{ transform: `scale(${scale})` }}><BackgroundPattern view="full" /><SpaceSignalScan /></div>}
  </div>;
}

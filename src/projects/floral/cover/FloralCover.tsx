import { lazy, Suspense } from 'react';

// The Floral cover, its whole 4 : 3 frame (836 x 627): the glass flower opening, his Floral Dashboard code running live
// (Dec 8, fahmi: his motion code, not a video), started on the open flower so its first frame is the card's still
// (public/projects/recent-02/cover-<W>.webp)
export const COVER_SIZE: [number, number] = [836, 627];
const Bloom = lazy(() => import('../FloralLive').then((m) => ({ default: m.Bloom })));

export function FloralCoverScene() {
  return (
    <div role="img" aria-label="Floral" style={{ position: 'relative', width: 836, height: 627, overflow: 'hidden', background: "#241e1e url('/projects/recent-02/cover-1672.webp') center / cover no-repeat" }}>   {/* (the card's still under it until the flower draws) */}
      <Suspense fallback={null}><Bloom /></Suspense>
    </div>
  );
}

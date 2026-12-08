import { Suspense } from 'react';
import { TakeFlight } from '../OvidGallery';

// The Ovid cover, its whole 4 : 3 frame (836 x 627): a motion, looping, its first frame the card's still
// (public/projects/recent-01/cover-<W>.webp). (Dec 8: the live Take Flight poster from 9. Dot Illustration, fahmi: this is the cover)
export const COVER_SIZE: [number, number] = [836, 627];

export function OvidCoverScene() {
  return (
    <div style={{ position: 'relative', width: 836, height: 627, overflow: 'hidden', background: "#dfe7f1 url('/projects/recent-01/cover-1672.webp') center / cover no-repeat" }}>   {/* (the card's still, its first frame, under it until the poster draws: no empty box) */}
      <Suspense fallback={null}><TakeFlight /></Suspense>
    </div>
  );
}

import { lazy, Suspense, useRef } from 'react';
import SceneFit from '../../shared/motion/SceneFit';
import { useRetainedPreview } from '../useRetainedPreview';

// The card (and its animation) live in this lazy chunk, loaded only when the card mounts.
const CompaiCard = lazy(() => import('./content/CompaiCard'));

// Compai (Figma 282:1295, 536 × 410.204071): the hero animation's Timeline 1, 15s long,
// played over a 12.01s loop (compai/settings.json's saved timeline; its ease [0,0,0,0] is
// linear), at Scale 0.89 (settings.json's saved Rive.Scale) — the values tuned in Motion Lab,
// replayed here without its lab UI. It only loads once this mounts (lazy + near-view).
export default function LiveCompaiCard({ eager = false }: { eager?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { mounted, playing: live } = useRetainedPreview(ref, eager);
  return (
    <div className="recent-work-card-viewport" ref={ref}>
      <SceneFit width={536} height={410.2040710449219}>
        {mounted && (
          <Suspense fallback={<span data-cover-ready="pending" />}>
            <CompaiCard playing={live} values={{ Rive: { Scale: 0.89 } }} />
          </Suspense>
        )}
      </SceneFit>
    </div>
  );
}

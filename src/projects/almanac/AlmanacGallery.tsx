import { lazy, Suspense, useRef, type ComponentType, type CSSProperties, type LazyExoticComponent } from 'react';
import SceneFit from '@shared/motion/SceneFit';
import { useNearView } from '@shared/motion/useNearView';
import { almanacVisuals } from './almanacData';
import './almanac.css';

// Almanac's story visuals, each a coded scene of its own chunk, at its design size and stretched to its slot (the
// slot has the same ratio), mounted only while it is within a screen of the window (as Bifrost's motions).
const coded: Record<string, LazyExoticComponent<ComponentType>> = {
  '1': lazy(() => import('./content-01/MarketFloor')),
  '2': lazy(() => import('./content-02/Politics')),
  '3': lazy(() => import('./content-03/Categories')),
  '5': lazy(() => import('./content-05/TransferCrypto')),
  '6': lazy(() => import('./content-06/Leaderboard')),
  '8': lazy(() => import('./content-08/Referral')),
  '9': lazy(() => import('./content-09/ProfitChart')),
  '10': lazy(() => import('./content-10/SuperBowl')),
  '11': lazy(() => import('./content-11/Notifications')),
  '12': lazy(() => import('./content-12/Profile')),
  '13': lazy(() => import('./content-13/Outcomes')),
};

function Scene({ id }: { id: string }) {
  const v = almanacVisuals.find((x) => x.id === id)!;
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearView(ref);
  const Body = coded[id];
  return (
    <div className="almanac-visual-stage" ref={ref} role="img" aria-label={v.title}>
      {near && Body && <Suspense fallback={null}><SceneFit width={v.width} height={v.height} fill><Body /></SceneFit></Suspense>}
    </div>
  );
}

export function Visual({ id }: { id: string }) {
  const v = almanacVisuals.find((x) => x.id === id)!;
  return (
    <figure className="almanac-visual" data-tile={id} style={{ '--r': `${v.width} / ${v.height}`, background: v.background } as CSSProperties}>
      <Scene id={id} />
    </figure>
  );
}

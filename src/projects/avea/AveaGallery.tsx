import { lazy, Suspense, useRef, type ComponentType, type CSSProperties, type LazyExoticComponent } from 'react';
import SceneFit from '@shared/motion/SceneFit';
import { useNearView } from '@shared/motion/useNearView';
import { aveaVisuals } from './aveaData';
import './avea.css';

// Avea's story visuals, each a coded scene of its own chunk, at its design size and stretched to its slot (the slot has
// the same ratio), mounted only while it is within a screen of the window (as Almanac's).
const coded: Record<string, LazyExoticComponent<ComponentType>> = {
  '1': lazy(() => import('./content-01/MarketSlide')),
  '2': lazy(() => import('./content-02/Partners')),
  '3': lazy(() => import('./content-03/SitePages')),
  '5': lazy(() => import('./content-05/Billboard')),
  '6': lazy(() => import('./content-06/Poster')),
  '8': lazy(() => import('./content-08/Contact')),
  '9': lazy(() => import('./content-09/Label')),
  '10': lazy(() => import('./content-10/ValueSection')),
  '11': lazy(() => import('./content-11/Foundation')),
};

function Scene({ id }: { id: string }) {
  const v = aveaVisuals.find((x) => x.id === id)!;
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearView(ref);
  const Body = coded[id];
  return (
    <div className="avea-visual-stage" ref={ref} role="img" aria-label={v.title}>
      {near && Body && <Suspense fallback={null}><SceneFit width={v.width} height={v.height} fill><Body /></SceneFit></Suspense>}
    </div>
  );
}

export function Visual({ id }: { id: string }) {
  const v = aveaVisuals.find((x) => x.id === id)!;
  return (
    <figure className="avea-visual" data-tile={id} style={{ '--r': `${v.width} / ${v.height}`, background: v.background } as CSSProperties}>
      <Scene id={id} />
    </figure>
  );
}

import { lazy, Suspense, type CSSProperties } from 'react';
import { floralVisuals } from './floralData';

// Floral's story visuals: his coded studies running live (a chunk of their own, only for Floral), each filling its slot
const Performance = lazy(() => import('./FloralLive').then((m) => ({ default: m.Performance })));
const AppWindow = lazy(() => import('./FloralLive').then((m) => ({ default: m.AppWindow })));

export function Visual({ id }: { id: string }) {
  const v = floralVisuals.find((x) => x.id === id)!;
  return (
    <figure className="media-visual" data-tile={id} role="img" aria-label={v.title} style={{ '--r': `${v.width} / ${v.height}`, margin: 0, width: '100%', aspectRatio: `${v.width} / ${v.height}`, overflow: 'hidden', position: 'relative' } as CSSProperties}>
      <Suspense fallback={null}>{v.live === 'app' ? <AppWindow /> : <Performance view={v.live === 'insights' ? 'insights' : undefined} />}</Suspense>
    </figure>
  );
}

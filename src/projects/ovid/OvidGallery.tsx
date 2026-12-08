import { lazy, Suspense, useEffect, useRef, type CSSProperties } from 'react';
import { ovidVisuals, type OvidVisual } from './ovidData';

// Ovid's (and Floral's: floral/FloralGallery.tsx) story visuals: his pictures as they are, his motions as muted loops that play only while on screen (and not at
// all with reduced motion: the first frame stays), each filling its slot (the same ratio).
// the live Take Flight poster (three.js and the dots: a chunk of its own, only for Ovid)
export const TakeFlight = lazy(() => import('./TakeFlight').then((m) => ({ default: m.TakeFlight })));
// 12. Neoclassical Data, live: the Ask Ovid chat (story line 2) and Inside the Archive (the cover)
export const Chat = lazy(() => import('./neo/Chat').then((m) => ({ default: m.Chat })));
export const Archive = lazy(() => import('./neo/Archive').then((m) => ({ default: m.Archive })));
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Loop({ src, poster, label, style }: { src: string; poster?: string; label: string; style?: CSSProperties }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    let on = false, raf = 0;
    // held while the page's open or close plays (an ancestor with data-hold), as the other covers' clocks are
    const tick = () => {
      raf = 0;
      const go = on && !reduced() && !v.closest('[data-hold]') && document.visibilityState === 'visible';
      if (go && v.paused) v.play().catch(() => {}); else if (!go && !v.paused) v.pause();
      if (on && v.closest('[data-hold]')) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { on = !!e && e.isIntersecting; if (!raf) raf = requestAnimationFrame(tick); });
    io.observe(v);
    const vis = () => { if (!raf) raf = requestAnimationFrame(tick); };
    document.addEventListener('visibilitychange', vis);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis); cancelAnimationFrame(raf); v.pause(); };
  }, []);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="auto" aria-label={label}
    style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', ...style }} />;
}

export function Body({ v }: { v: { title: string; image?: string; video?: string; poster?: string; live?: string } }) {
  if (v.live === 'chat') return <div style={{ position: 'absolute', inset: 0 }}><Suspense fallback={v.poster ? <img src={v.poster} alt="" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} /> : null}><Chat /></Suspense></div>;
  if (v.live === 'archive') return <div style={{ position: 'absolute', inset: 0 }}><Suspense fallback={null}><Archive /></Suspense></div>;
  if (v.live === 'take-flight') return <div role="img" aria-label={v.title} style={{ position: 'absolute', inset: 0 }}><Suspense fallback={null}><TakeFlight /></Suspense></div>;
  if (v.video) return <Loop src={v.video} poster={v.poster} label={v.title} />;
  return <img src={v.image} alt={v.title} decoding="async" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />;
}

export function Visual({ id }: { id: string }) {
  const v = ovidVisuals.find((x) => x.id === id)!;
  return (
    <figure className="media-visual" data-tile={id} style={{ '--r': `${v.width} / ${v.height}`, margin: 0, width: '100%', aspectRatio: `${v.width} / ${v.height}`, overflow: 'hidden' } as CSSProperties}>
      <Body v={v} />
    </figure>
  );
}

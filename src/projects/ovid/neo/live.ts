import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Calls onChange(true) while the element is on screen, the tab is visible, nothing above it holds
 *  (data-hold, while a page opens or closes) and motion isn't reduced; onChange(false) otherwise. */
export function useLive(ref: RefObject<HTMLElement | null>, onChange: (on: boolean) => void) {
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let seen = false, go = false, raf = 0;
    const tick = () => {
      raf = 0;
      const held = !!el.closest('[data-hold]');
      const next = seen && !held && !reduced() && document.visibilityState === 'visible';
      if (next !== go) { go = next; onChange(go); }
      if (seen && held) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { seen = !!e && e.isIntersecting; kick(); });
    io.observe(el);
    document.addEventListener('visibilitychange', kick);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', kick); cancelAnimationFrame(raf); if (go) onChange(false); };
  }, []);
}

/** Scale that fits a w x h frame to the element: 'cover' fills it (cropping), 'width' matches its width. */
export function useFit(ref: RefObject<HTMLElement | null>, w: number, h: number, mode: 'cover' | 'width') {
  const [s, setS] = useState({ k: 0, x: 0, y: 0 });
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const fit = () => {
      const bw = el.clientWidth, bh = el.clientHeight;
      const k = mode === 'cover' ? Math.max(bw / w, bh / h) : bw / w;
      setS({ k, x: (bw - w * k) / 2, y: mode === 'cover' ? (bh - h * k) / 2 : 0 });
    };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect();
  }, []);
  return s;
}

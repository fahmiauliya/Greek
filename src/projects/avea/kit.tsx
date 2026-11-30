import { useEffect, useState } from 'react';
import './avea.css';

// Avea's motion helpers: everything plays once while the scene is first on screen, then settles (as Almanac's).
// None with reduced motion: the scene shows its final state at once.
export const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// true a couple of frames after mount (so CSS transitions from the start state run); true at once with reduced motion
export function useOn(delay = 0) {
  const [on, setOn] = useState(reducedMotion());
  useEffect(() => {
    if (reducedMotion()) return;
    let raf = 0, t = 0;
    const go = () => { raf = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true))); };
    if (delay) t = window.setTimeout(go, delay); else go();
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
  }, [delay]);
  return on;
}

// a number that eases from `from` to `to` over `ms` once `on` (count-up; the final value at once with reduced motion)
export function useCountUp(to: number, { from = 0, ms = 1400, delay = 0, on = true } = {}) {
  const [v, setV] = useState(reducedMotion() ? to : from);
  useEffect(() => {
    if (!on || reducedMotion()) { if (reducedMotion()) setV(to); return; }
    let raf = 0; const t0 = performance.now() + delay;
    const step = (now: number) => {
      const k = Math.min(Math.max((now - t0) / ms, 0), 1), e = 1 - Math.pow(1 - k, 3);
      setV(from + (to - from) * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, from, ms, delay, on]);
  return v;
}

// a CSS transition string with a delay (ms), for the staggered once-only entrances
export const ease = (props: string[], ms: number, delay = 0) =>
  props.map((p) => `${p} ${ms}ms cubic-bezier(.2,.7,.2,1) ${delay}ms`).join(', ');

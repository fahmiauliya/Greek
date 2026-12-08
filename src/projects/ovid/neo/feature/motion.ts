// One shared loop clock for the feature section. Everything reads the same time, so the
// card slide and every chart move together.
//   ?t=2.4     freezes the loop at that second (for checking frames)
//   ?static=1  shows the still Figma layout with no motion
//   ?v=1       the first version: every chart builds and folds on every step
import { useLayoutEffect, useRef } from 'react';

// Site copy: no URL options. STATIC follows reduced motion; V1 is off.
export const STATIC = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const V1 = false;

// Timeline (seconds)
export const T = {
  period: V1 ? 3.4 : 5, // one card step: hold, then slide
  slide: 0.9, // the slide at the end of each period; the open chart closes during it
  build: { spread: 0.35, dur: 0.75 }, // a chart builds right after landing: a wave over `spread`, each piece `dur`
};
export const CARDS = 7;
export const MIDDLE = 3; // the card slot centred on the artboard
export const LOOP = T.period * CARDS; // 35 s (v1 23.8 s): after 7 steps the strip is back where it started

type Tick = (t: number) => void;
const subs = new Set<Tick>();
const frozen: string | null = null;
let start = performance.now();
let running = false;
// Site copy: the clock only runs while a host is on screen (setLive), and resumes where it paused.
let live = 0;
let pausedAt: number | null = 0;   // (starts at 0 the first time it's on screen)
export function setLive(on: boolean) {
  live = Math.max(0, live + (on ? 1 : -1));
  if (live > 0 && pausedAt !== null) { start = performance.now() - pausedAt * 1000; pausedAt = null; }
  if (live === 0 && pausedAt === null) pausedAt = (performance.now() - start) / 1000;
  if (live > 0 && !running && subs.size) { running = true; requestAnimationFrame(frame); }
}

export const now = () => (STATIC ? 0 : frozen !== null ? Number(frozen) % LOOP : ((performance.now() - start) / 1000) % LOOP);

function frame() {
  if (live === 0 || !subs.size || STATIC) { running = false; return; }
  const t = now();
  subs.forEach((f) => f(t));
  requestAnimationFrame(frame);
}

export function useLoop(tick: Tick, deps: unknown[] = []) {
  const ref = useRef(tick);
  ref.current = tick;
  useLayoutEffect(() => {
    const f: Tick = (t) => ref.current(t);
    subs.add(f);
    f(now());
    if (!running && live > 0 && !STATIC) { running = true; requestAnimationFrame(frame); }
    return () => { subs.delete(f); };
  }, deps);
}

// Progress of t through [a, b], clamped to 0–1.
export const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
// Sharp start, soft landing.
export const out = (x: number) => (x >= 1 ? 1 : (1 - Math.pow(2, -10 * x)) / (1 - Math.pow(2, -10)));
// Gentle landing (cubic out).
export const grow = (x: number) => 1 - Math.pow(1 - x, 3);
// Smooth travel for the slide.
export const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
// Gentle overshoot so a rising piece settles like a wave (about 4 % past, then back).
export const swell = (x: number) => {
  const c = 0.9;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

/** Strip position in card steps (0 → 7 over the loop). Holds on whole numbers, eases between. */
export function steps(t: number) {
  if (STATIC) return 0;
  const n = Math.floor(t / T.period);
  const u = t - n * T.period;
  return n + inOut(seg(u, T.period - T.slide, T.period));
}

/**
 * Build level 0–1 of one chart piece at loop time t. The piece rises after the cards land
 * (starting `delay` s in, using `ease`), holds, then folds back with every other piece while
 * the cards slide.
 */
export function level(t: number, delay = 0, ease: (x: number) => number = grow, dur: number = T.build.dur) {
  if (STATIC) return 1;
  const u = t % T.period;
  const back = T.period - T.slide;
  if (u >= back) return 1 - inOut(seg(u, back, T.period));
  return ease(seg(u, delay, delay + dur));
}

/**
 * Time since card i last landed in the middle slot, while it is there or sliding out (0 to one
 * period). Any other time gives 0, which is the closed state.
 */
export function visit(i: number, t: number) {
  const n = (((i - MIDDLE) % CARDS) + CARDS) % CARDS; // the step at which card i is in the middle
  const u = (((t - n * T.period) % LOOP) + LOOP) % LOOP;
  return u < T.period ? u : 0;
}

/** Strength 0–1 of the ambient loop of the open card: rises as the build lands, settles as it closes. */
export function amb(u: number) {
  if (STATIC) return 0;
  const back = T.period - T.slide;
  const off = u >= back ? 1 - inOut(seg(u, back, T.period)) : 1;
  return inOut(seg(u, 0.6, 1.6)) * off;
}

/** A smooth crest that repeats every whole phase (1 at whole numbers, 0 halfway); higher k is narrower. */
export const crest = (phase: number, k = 2) => Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * phase), k);

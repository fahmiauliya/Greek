// Everything on screen is a pure function of the loop time `t` (seconds).
// That keeps the loop seamless and lets any moment be frozen with ?t=…

export const LOOP = 15;

export const QUESTION = 'How has your interview method evolved?';

/** Key moments of the loop, in seconds. */
export const T = {
  toLauncher: 0.45,
  clickLauncher: 1.4,
  open: 1.5,
  contentIn: 1.68,
  toInput: 2.55,
  clickInput: 3.35,
  typeStart: 3.6,
  toSend: 5.65,
  clickSend: 6.25,
  welcomeOut: 6.3,
  bubbleIn: 6.45,
  ovidIn: 6.85,
  step1: 7.15,
  step1Done: 7.8,
  step2: 7.95,
  step2Done: 8.65,
  step3: 8.8,
  skeleton: 8.95,
  answer: 9.75,
  toClose: 12.55,
  clickClose: 13.35,
  collapse: 13.45,
  home: 13.95,
} as const;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** 0 → 1 progress of `t` through [start, start + dur]. */
export const prog = (t: number, start: number, dur: number) => clamp01((t - start) / dur);

export const ease = {
  outCubic: (x: number) => 1 - Math.pow(1 - x, 3),
  outQuart: (x: number) => 1 - Math.pow(1 - x, 4),
  outQuint: (x: number) => 1 - Math.pow(1 - x, 5),
  inCubic: (x: number) => x * x * x,
  inOutCubic: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  inOutSine: (x: number) => -(Math.cos(Math.PI * x) - 1) / 2,
  outBack: (x: number, s = 1.2) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2),
};

/** CSS-style cubic-bezier easing. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const bx = (u: number) => 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3;
  const by = (u: number) => 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, u = x;
    for (let i = 0; i < 24; i++) {
      u = (lo + hi) / 2;
      if (bx(u) < x) lo = u; else hi = u;
    }
    return by(u);
  };
}

/** Fade + rise helper: returns opacity and Y offset for an element entering at `start`. */
export function enter(t: number, start: number, dur = 0.38, rise = 6) {
  const p = ease.outCubic(prog(t, start, dur));
  return { opacity: p, transform: `translateY(${(1 - p) * rise}px)` };
}

/** Per-character timestamps for the typed question: human rhythm, deterministic. */
export const TYPE_TIMES: number[] = (() => {
  const times: number[] = [];
  let at = T.typeStart;
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < QUESTION.length; i++) {
    times.push(at);
    const ch = QUESTION[i];
    let gap = 0.03 + rand() * 0.025;
    if (ch === ' ') gap += 0.02 + rand() * 0.025;
    if (i === 15 || i === 25) gap += 0.08; // short thinking pauses between words
    at += gap;
  }
  return times;
})();
export const TYPE_END = TYPE_TIMES[TYPE_TIMES.length - 1];

export function typedCount(t: number) {
  if (t < T.typeStart || t >= T.clickSend + 0.05) return 0;
  let n = 0;
  while (n < TYPE_TIMES.length && TYPE_TIMES[n] <= t) n++;
  return n;
}

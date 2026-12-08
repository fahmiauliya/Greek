// The Ask Ovid chat loop from 12. Neoclassical Data (src/main.tsx + OvidMotion.tsx), 778 x 779, with his saved
// motion-settings.json as its timing. Same maths as his preview, without the DialKit panel: its own clock,
// running only while on screen; reduced motion holds the answer frame.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './fonts.css';
import './chat.css';
import saved from './motion-settings.json';
import { OvidMotion } from './OvidMotion';
import { LOOP, T, cubicBezier } from './timeline';
import { reduced, useFit, useLive } from './live';

const PHASES = {
  launcher: { at: 0, duration: 1.5 },
  open: { at: 1.5, duration: 1.05 },
  type: { at: 2.55, duration: 3.7 },
  think: { at: 6.25, duration: 3.5 },
  answer: { at: 9.75, duration: 2.8 },
  close: { at: 12.55, duration: 2.45 },
} as const;
type PhaseKey = keyof typeof PHASES;
type Curve =
  | { type: 'spring'; visualDuration?: number; bounce?: number; stiffness?: number; damping?: number; mass?: number }
  | { type: 'easing'; duration: number; ease: [number, number, number, number] };

function curveAt(curve: Curve | undefined, elapsed: number, clipDuration: number) {
  if (!curve || elapsed <= 0) return 0;
  if (curve.type === 'easing') {
    const [x1, y1, x2, y2] = curve.ease;
    return cubicBezier(x1, y1, x2, y2)(Math.min(1, elapsed / Math.max(clipDuration, 0.001)));
  }
  let k: number, c: number, m: number;
  if (curve.stiffness !== undefined || curve.damping !== undefined || curve.mass !== undefined) {
    k = curve.stiffness ?? 200; c = curve.damping ?? 25; m = curve.mass ?? 1;
  } else {
    const vd = Math.max(0.05, curve.visualDuration ?? clipDuration);
    const root = (2 * Math.PI) / (vd * 1.2);
    k = root * root; m = 1;
    c = 2 * Math.min(1, Math.max(0.05, 1 - (curve.bounce ?? 0))) * root;
  }
  const w0 = Math.sqrt(k / m);
  const z = c / (2 * Math.sqrt(k * m));
  const t = elapsed;
  if (z < 0.9999) {
    const wd = w0 * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
  }
  if (z <= 1.0001) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const s = w0 * Math.sqrt(z * z - 1);
  const r1 = -z * w0 + s, r2 = -z * w0 - s;
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}

type Clip = { at: number; duration: number; transition?: unknown; from?: Record<string, number>; to?: Record<string, number> };
const clipsSaved = (saved as { clips: Record<string, Partial<Clip>> }).clips;
const phase = (k: PhaseKey): Clip => ({
  ...PHASES[k], from: { progress: 0 }, to: { progress: 1 },
  transition: { type: 'easing', duration: PHASES[k].duration, ease: [0, 0, 1, 1] },
  ...(clipsSaved[k] ?? {}),
});
const CLIPS = Object.fromEntries((Object.keys(PHASES) as PhaseKey[]).map((k) => [k, phase(k)])) as Record<PhaseKey, Clip>;
const EXPAND: Clip = { at: T.open, duration: 0.3788, from: { size: 0 }, to: { size: 1 }, transition: { type: 'spring', visualDuration: 0.3788, bounce: 0 }, ...(clipsSaved.expand ?? {}) };
const COLLAPSE: Clip = { at: T.collapse, duration: 0.36, from: { size: 0 }, to: { size: 1 }, transition: { type: 'easing', duration: 0.36, ease: [1 / 3, 0, 2 / 3, 1 / 3] }, ...(clipsSaved.collapse ?? {}) };
const controls = (saved as { controls: { cursor?: boolean; panelBlur?: number; paperOpacity?: number } }).controls;

const clipProgress = (c: Clip, time: number) => {
  const from = Number(c.from?.size ?? 0), to = Number(c.to?.size ?? 1);
  return from + (to - from) * curveAt(c.transition as Curve, time - c.at, c.duration);
};

function sourceTime(time: number) {
  const ordered = (Object.keys(PHASES) as PhaseKey[]).map((k) => ({ ...CLIPS[k], src: PHASES[k] })).sort((a, b) => a.at - b.at);
  let held = ordered[0].src.at;
  for (const c of ordered) {
    if (time < c.at) return held;
    if (time <= c.at + c.duration) {
      const from = Number(c.from?.progress ?? 0), to = Number(c.to?.progress ?? 1);
      const curve = c.transition ? curveAt(c.transition as Curve, time - c.at, c.duration) : (time - c.at) / Math.max(c.duration, 0.001);
      return c.src.at + Math.min(1, Math.max(0, from + (to - from) * curve)) * c.src.duration;
    }
    held = c.src.at + c.src.duration;
  }
  return held;
}

const HOLD = 12.4; // the answer frame, for reduced motion

export function Chat() {
  const ref = useRef<HTMLDivElement>(null);
  const { k } = useFit(ref, 778, 779, 'width');
  const [time, setTime] = useState(() => (reduced() ? -1 : 0));
  const clock = useRef({ raf: 0, last: 0, time: 0 });
  useLive(ref, (on) => {
    const c = clock.current;
    cancelAnimationFrame(c.raf); c.raf = 0;
    if (!on) return;
    c.last = performance.now();
    const step = (now: number) => {
      c.time = (c.time + (now - c.last) / 1000) % LOOP; c.last = now;
      setTime(c.time);
      c.raf = requestAnimationFrame(step);
    };
    c.raf = requestAnimationFrame(step);
  });
  useEffect(() => () => cancelAnimationFrame(clock.current.raf), []);
  const still = time < 0;
  const t = still ? HOLD : sourceTime(time);
  const look = { '--panel-blur': `${controls.panelBlur ?? 37}px`, '--paper-opacity': controls.paperOpacity ?? 0.5 } as CSSProperties;
  return (
    <div ref={ref} className="neo-chat" role="img" aria-label="Ask Ovid, the chat answering from the archive"
      style={{ position: 'absolute', inset: 0, overflow: 'hidden', ...look }}>
      {k > 0 && (
        <div className="artboard" style={{ transform: `scale(${k})` }}>
          <OvidMotion t={t} showCursor={!still && controls.cursor !== false}
            curves={{ open: clipProgress(EXPAND, still ? HOLD : time), close: clipProgress(COLLAPSE, still ? HOLD : time), closeDuration: COLLAPSE.duration }} />
        </div>
      )}
    </div>
  );
}

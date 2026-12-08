// A hand-drawn ink oval around a word (fahmi 2026-11-05: "Archive" in the title, "like a drawn
// circle, natural"). One pen stroke: it starts at the upper left, goes round clockwise, passes its
// own start and lifts off near the top, like a quick loop made with a pen. Its width follows a
// slanted nib and tapers at both ends. The oval is built from the word's measured ink box, so it
// fits whichever serif the browser uses.
import { useLayoutEffect, useRef, useState } from 'react';

type Pt = { x: number; y: number };

const PAD = { left: 6, right: 12, top: 14, bottom: 12 }; // room around the ink, in px
const NIB = (32 * Math.PI) / 180; // pen angle: strokes across it are thickest
const WIDTH = { min: 1.15, max: 2.35 };

/** Outline of the pen stroke as an SVG path, in px, for an ink box of w × h at (0, 0). */
export function inkOval(w: number, h: number): string {
  const cx = w / 2 + (PAD.right - PAD.left) / 2;
  const cy = h / 2 + (PAD.bottom - PAD.top) / 2 + 0.5;
  const aL = w / 2 + PAD.left, aR = w / 2 + PAD.right;
  const b = h / 2 + (PAD.top + PAD.bottom) / 2;
  const n = 2.7; // a little squarer than an ellipse, so it hugs a long word
  const tilt = (-2.2 * Math.PI) / 180;
  const start = (196 * Math.PI) / 180, sweep = (412 * Math.PI) / 180; // a full turn plus 52°
  const N = 360;

  // Centre line: a slightly wobbly superellipse that drifts up and out over the turn, so the
  // end crosses above the start instead of closing on it.
  const line: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, t = start + sweep * u;
    const c = Math.cos(t), s = Math.sin(t);
    const wob = 1 + 0.014 * Math.sin(2 * t + 1.3) + 0.009 * Math.sin(3 * t + 0.4) + 0.004 * Math.sin(5 * t + 2.1);
    const lift = 1 + 0.035 * Math.pow(Math.max(0, (u - 0.86) / 0.14), 2); // the pen flicks out as it lifts
    const x = (c < 0 ? aL : aR) * Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * wob * lift * (1 + 0.012 * u);
    const y = b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * wob * lift * (1 + 0.02 * u) - 3.6 * u;
    line.push({
      x: cx + x * Math.cos(tilt) - y * Math.sin(tilt),
      y: cy + x * Math.sin(tilt) + y * Math.cos(tilt),
    });
  }

  // Width along the stroke: nib angle, a little pressure change, a short landing and a long lift.
  const smooth = (e0: number, e1: number, v: number) => {
    const k = Math.min(1, Math.max(0, (v - e0) / (e1 - e0)));
    return k * k * (3 - 2 * k);
  };
  const left: Pt[] = [], right: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const p = line[Math.max(0, i - 1)], q = line[Math.min(N, i + 1)];
    const dir = Math.atan2(q.y - p.y, q.x - p.x);
    const u = i / N;
    const nib = Math.abs(Math.sin(dir - NIB));
    const press = 1 + 0.08 * Math.sin(2 * Math.PI * (2.3 * u) + 0.7);
    const ends = (0.45 + 0.55 * smooth(0, 0.06, u)) * (1 - smooth(0.8, 1, u));
    const half = ((WIDTH.min + (WIDTH.max - WIDTH.min) * nib) * press * ends) / 2;
    const nx = -Math.sin(dir), ny = Math.cos(dir);
    left.push({ x: line[i].x + nx * half, y: line[i].y + ny * half });
    right.push({ x: line[i].x - nx * half, y: line[i].y - ny * half });
  }

  // Closed outline, smoothed with quadratic curves through the midpoints.
  const ring = [...left, ...right.reverse()];
  const f = (v: number) => v.toFixed(2);
  const mid = (a: Pt, c: Pt) => ({ x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 });
  let d = `M${f(ring[0].x)} ${f(ring[0].y)}`;
  for (let i = 1; i < ring.length - 1; i++) {
    const m = mid(ring[i], ring[i + 1]);
    d += `Q${f(ring[i].x)} ${f(ring[i].y)} ${f(m.x)} ${f(m.y)}`;
  }
  return d + `L${f(ring[ring.length - 1].x)} ${f(ring[ring.length - 1].y)}Z`;
}

type Box = { top: number; w: number; h: number; d: string };

export function InkMark({ children }: { children: string }) {
  const word = useRef<HTMLSpanElement>(null);
  const base = useRef<HTMLElement>(null);
  const [box, setBox] = useState<Box | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = word.current, probe = base.current;
      if (!el || !probe) return;
      const cs = getComputedStyle(el);
      const ctx = document.createElement('canvas').getContext('2d');
      if (!ctx) return;
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = ctx.measureText(children);
      const baseline = probe.offsetTop; // the empty inline-block sits on the baseline
      const top = baseline - m.actualBoundingBoxAscent;
      const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const w = el.offsetWidth; // layout width of the word
      setBox({ top, w, h, d: inkOval(w, h) });
    };
    measure();
    document.fonts?.ready.then(measure);
  }, [children]);

  return (
    <span ref={word} className="ink-mark" data-name={`${children} (ink circle)`}>
      {children}
      <i ref={base} className="ink-mark-base" />
      {box && (
        <svg
          data-name="Ink circle"
          className="ink-mark-oval"
          style={{ left: -PAD.left, top: box.top - PAD.top, width: box.w + PAD.left + PAD.right, height: box.h + PAD.top + PAD.bottom }}
          viewBox={`${-PAD.left} ${-PAD.top} ${box.w + PAD.left + PAD.right} ${box.h + PAD.top + PAD.bottom}`}
          aria-hidden="true"
        >
          <path d={box.d} />
        </svg>
      )}
    </span>
  );
}


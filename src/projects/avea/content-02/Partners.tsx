import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useNearView } from '@shared/motion/useNearView';
import { reducedMotion } from '../kit';
import { DASHES, EDGE, EDGE_LINES, INNER, TILE_EDGE, TILE_LINES, TILE_TOP, TOP, TOYOTA } from './plate';
import solo from './solo.png';

// Building with design partners (the deck's slides 25, 24 and 26: fahmi's Portfolio v1.0 381:155196): "Partnering on the
// build", the stack built up a chip at a time (fahmi, Dec 3 "toyota is 1 and solo tech is 3, its like stacked chip ...
// jatuh dari atas"): Toyota's, then 3PL's falls on it, then Solo Tech's. Each holds HOLD ms, then everything moves to the
// next together in MOVE ms: the new chip comes over the slide's top edge, its mark on it, speeds up as it falls and stops
// on the stack, which goes down a step; the list goes down a row, the boxes at the right divide again and every text
// that changes rolls in its own window. After Solo Tech the top two lift out again. Nothing fades or bounces. It is drawn
// from one clock (draw(t)), in the slides' own 960 x 540 units, and runs only while the visual is the one in view; out
// of it a move under way ends first, then it holds. Reduced motion: Solo Tech's whole stack, still.
// Every edge is one hairline: the boxes are drawn by their shared lines and the slide's two frame lines, no borders of
// their own (they doubled: fahmi, Dec 3).
const HOLD = 2700, MOVE = 800, STEP = HOLD + MOVE, LOOP = 3 * STEP;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const fall = (x: number) => x * x;                        // a chip coming down: gravity, and a clean stop

// the values at the three slides: Toyota, 3PL, Solo Tech
const NAMES = ['Solo Tech', '3PL Company', 'Toyota Manufacturing Plant'];
const NAME_Y = [[141.5, 193.5, 247], [194, 246, 299.5], [246.5, 298.5, 352]];
const DOT_Y = [252, 251, 252];
const LINE = { x0: [194.5, 131, 114], x1: [345.5, 346, 341], y: [254.15, 254.15, 253.65] };   // (its top: 0.7 thick, centred on 254 / 254.5)
// the chips, Toyota's, 3PL's and Solo Tech's (OUT: over the slide's top edge; Solo Tech's a step higher, as they lift out together)
const OUT = -145, CHIPS = [[186.5, 208.5, 236.5], [OUT, 184, 212], [OUT - 25, OUT, 187]];
// the boxes from the bottom up, each one's top (its bottom is the next lower one's top): 4, 3, then 2 of them
const TOPS = [[381, 344, 270], [270, 196, 48], [159, 48, 48], [48, 48, 48]];
const BOTTOM = 492, LEFT = 727, RIGHT = 912;

// the plate's own plane: Figma's turn, flattening and skew
const PLANE = 'rotate(29.05deg) skewX(-36.72deg) scaleY(0.8)';
const inPlane = (x: number, y: number, w: number, h: number, bw: number, bh: number): CSSProperties =>   // centred in its Figma box
  ({ position: 'absolute', left: x + bw / 2 - w / 2, top: y + bh / 2 - h / 2, width: w, height: h, transform: PLANE });
const svg = (x: number, y: number, w: number, h: number): CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'visible' });
const LINE_ART = { fill: 'none', stroke: '#000', strokeWidth: 0.5, strokeLinejoin: 'round' as const };

const small: CSSProperties = { font: '500 10px/1.4 var(--av-sans)', whiteSpace: 'nowrap' };
const label: CSSProperties = { ...small, letterSpacing: 0.2, opacity: 0.5, textTransform: 'uppercase' };
const amount: CSSProperties = { font: '600 46px/1.1 var(--av-display)', textTransform: 'uppercase', whiteSpace: 'nowrap', textBoxTrim: 'trim-both', textBoxEdge: 'cap alphabetic' } as CSSProperties;
const caption: CSSProperties = { font: '300 12px/1.4 var(--av-sans)', letterSpacing: 0.24, color: 'var(--av-grey)', whiteSpace: 'nowrap' };

// a window of height h in which the texts of `items` roll; show[i] = which one slide i shows
function Roll({ items, show, h, style, pad = 0 }: { items: ReactNode[]; show: number[]; h: number; style: CSSProperties; pad?: number }) {
  return (
    <div style={{ position: 'absolute', height: h, overflow: 'hidden', ...style }}>
      {items.map((x, i) => <div key={i} data-roll={i} data-show={show.join()} data-h={h} style={{ position: 'absolute', left: 0, top: pad, width: '100%' }}>{x}</div>)}
    </div>
  );
}
const money = (v: string) => <p style={amount}><span className="av-b">{v} </span><span style={{ color: '#000' }}>MRR</span></p>;

// a box's texts: its label from the top, the rest from the bottom. `rigid` (a box that closes to nothing on one of the
// slides): its texts keep the height they have open, and go with its bottom edge under the line above.
function Box({ i, children }: { i: number; children: ReactNode }) {
  return (
    <div data-box={i} style={{ position: 'absolute', left: LEFT, top: 0, width: RIGHT - LEFT, overflow: 'hidden' }}>
      <div data-in style={{ position: 'absolute', left: 0, bottom: 0, width: '100%' }}>{children}</div>
    </div>
  );
}

// each chip's mark: its centre on the plate, its size
const MARKS: [number, number, number, number, ReactNode][] = [
  [130.11, 69.83, 67.336, 48.646, <svg viewBox="0 0 67.3361 48.6459" style={{ display: 'block', width: '100%', height: '100%' }} aria-hidden="true"><path d={TOYOTA} fill="#EB0A1E" /></svg>],
  [127.33, 70.24, 80, 52.8, <p className="av-d" style={{ fontSize: 47.993, color: 'var(--av-ink)', textAlign: 'center', whiteSpace: 'nowrap' }}>3PL</p>],
  [129.99, 70.59, 66.057, 66.057, <img alt="" src={solo} style={{ width: '100%', height: '100%' }} />],
];

const Chip = ({ i }: { i: number }) => (
  <div data-plate={i} style={{ position: 'absolute', left: 350.5, top: 0, width: 259, height: 144.5 }}>
    <svg style={svg(8.27, 20.03, 242.04, 119.68)} viewBox="0 0 242.039 119.675" aria-hidden="true"><path d={EDGE} fill="#e4e4e4" /><path d={EDGE_LINES} {...LINE_ART} /></svg>
    <svg style={svg(8.34, 11.84, 241.97, 119.68)} viewBox="0 0 241.972 119.675" aria-hidden="true"><path d={TOP} {...LINE_ART} fill="#fff" /></svg>
    <svg style={svg(20.86, 17.02, 217.8, 108.61)} viewBox="0 0 217.804 108.606" aria-hidden="true"><path d={INNER} {...LINE_ART} fill="#fff" /></svg>
    <svg style={svg(27.67, 24.74, 202.9, 59.5)} viewBox="0 0 202.898 59.5049" aria-hidden="true"><path d={DASHES} {...LINE_ART} opacity={0.2} /></svg>
    <svg style={{ ...inPlane(42.72, 29.88, 98.815, 95.445, 172.525, 86.708), overflow: 'visible' }} viewBox="0 0 98.8154 95.4449" aria-hidden="true"><path d={TILE_EDGE} fill="#e4e4e4" /><path d={TILE_LINES} {...LINE_ART} /></svg>
    <svg style={{ ...inPlane(43.6, 29.35, 97.809, 93.595, 169.959, 85.46), overflow: 'visible' }} viewBox="0 0 97.8091 93.5948" aria-hidden="true"><path d={TILE_TOP} {...LINE_ART} fill="#fff" /></svg>
    <div style={{ position: 'absolute', left: MARKS[i][0] - MARKS[i][2] / 2, top: MARKS[i][1] - MARKS[i][3] / 2, width: MARKS[i][2], height: MARKS[i][3], transform: PLANE }}>{MARKS[i][4]}</div>
  </div>
);

function draw(root: HTMLElement, t: number) {
  const n = Math.floor((t % LOOP) / STEP), m = (n + 1) % 3;
  const x = Math.min(Math.max(((t % LOOP) - n * STEP - HOLD) / MOVE, 0), 1), k = ease(x);
  const at = (v: number[]) => v[n] + (v[m] - v[n]) * k;
  const all = (q: string) => root.querySelectorAll<HTMLElement>(q);
  const put = (e: HTMLElement | null, p: string, v: string) => { if (e && e.style.getPropertyValue(p) !== v) e.style.setProperty(p, v); };
  const r3 = (v: number) => Math.round(v * 1000) / 1000;

  all('[data-name]').forEach((e, i) => {
    const y = at(NAME_Y[i]), on = Math.min(Math.max(1 - (Math.abs(y - 246.5) - 0.5) / 51.5, 0), 1);   // (how near the shown row: one passing it steps round the dot too)
    put(e, 'transform', `translate(${r3(48 + 10 * on)}px, ${r3(y)}px)`);
    const c = (v: number) => Math.round(255 + (v - 255) * (0.3 + 0.7 * on));       // the ink at 30% on white, to the ink
    put(e, 'color', `rgb(${c(20)}, ${c(20)}, ${c(19)})`);
  });
  put(root.querySelector('[data-dot]'), 'transform', `translateY(${r3(at(DOT_Y))}px)`);
  const x0 = at(LINE.x0);
  put(root.querySelector('[data-line]'), 'transform', `translate(${r3(x0)}px, ${r3(at(LINE.y))}px) scaleX(${r3(at(LINE.x1) - x0)})`);

  all('[data-plate]').forEach((e) => {
    const i = +e.dataset.plate!, v = CHIPS[i], y = i && m === i ? v[n] + (v[m] - v[n]) * fall(x) : at(v);
    put(e, 'transform', `translateY(${r3(y)}px)`);
    put(e, 'visibility', y <= OUT ? 'hidden' : 'inherit');
  });

  const tops = TOPS.map(at);
  all('[data-box]').forEach((e) => {
    const i = +e.dataset.box!, low = (j: number) => (i ? TOPS[i - 1][j] : BOTTOM);
    const y = tops[i], h = (i ? tops[i - 1] : BOTTOM) - y, hn = low(n) - TOPS[i][n], hm = low(m) - TOPS[i][m];
    put(e, 'transform', `translateY(${r3(y)}px)`); put(e, 'height', `${r3(h)}px`);
    put(e, 'visibility', h < 0.01 ? 'hidden' : 'inherit');
    put(e.firstElementChild as HTMLElement, 'height', `${r3(hn && hm ? h : Math.max(hn, hm))}px`);
  });
  all('[data-rule]').forEach((e) => {
    const i = +e.dataset.rule!;
    put(e, 'transform', `translateY(${r3(tops[i])}px)`);
    put(e, 'visibility', i && tops[i - 1] - tops[i] < 0.01 ? 'hidden' : 'inherit');   // (on the one below it: one line, not two)
  });

  all('[data-roll]').forEach((e) => {
    const i = +e.dataset.roll!, show = e.dataset.show!.split(',').map(Number), h = +e.dataset.h!;
    let a = show[n], b = show[m]; if (a < 0) a = b; if (b < 0) b = a;                // (-1: its box is closed there)
    const y = a === b ? (i === a ? 0 : 1) : i === a ? -k : i === b ? 1 - k : 1;
    put(e, 'transform', `translateY(${r3(y * h)}px)`);
    put(e, 'visibility', Math.abs(y) >= 1 ? 'hidden' : 'inherit');
  });
}

export default function Partners() {
  const ref = useRef<HTMLDivElement>(null);
  const time = useRef(reducedMotion() ? 2 * STEP : 0);
  const live = useNearView(ref, false, 'focus');
  useLayoutEffect(() => { draw(ref.current!, time.current); }, []);
  useEffect(() => {
    const root = ref.current!;
    if (reducedMotion()) return;
    let raf = 0, timer = 0, last = performance.now();
    const moving = () => time.current % STEP >= HOLD;
    const frame = (now: number) => {
      const before = Math.floor(time.current / STEP);
      time.current += Math.min(Math.max(now - last, 0), 50); last = now;
      if (Math.floor(time.current / STEP) !== before) time.current = ((before + 1) * STEP) % LOOP;   // (lands exactly)
      draw(root, time.current);
      if (moving()) raf = requestAnimationFrame(frame); else rest();
    };
    const rest = () => {                                 // between moves nothing changes: no frames
      if (!live) return;
      const t0 = performance.now(), left = HOLD - (time.current % STEP);
      timer = window.setTimeout(() => { timer = 0; time.current += left; raf = requestAnimationFrame((now) => { last = now; frame(now); }); }, left);
      since = t0;
    };
    let since = 0;
    if (moving()) raf = requestAnimationFrame((now) => { last = now; frame(now); }); else rest();
    return () => {
      cancelAnimationFrame(raf);
      if (timer) { clearTimeout(timer); time.current += Math.min(performance.now() - since, HOLD - (time.current % STEP) - 1); }
    };
  }, [live]);

  return (
    <div ref={ref} className="av" style={{ position: 'relative', width: 919, height: 517, overflow: 'hidden', background: '#fff' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 960, height: 540, transformOrigin: '0 0', transform: `scale(${919 / 960}, ${517 / 540})` }}>
        {/* the stack, the lowest chip first */}
        <Chip i={0} />
        <Chip i={1} />
        <Chip i={2} />

        {/* the partners; the one shown has the dot and the line to the stack */}
        <i data-dot style={{ position: 'absolute', left: 48, top: 0, width: 4, height: 4, background: '#000' }} />
        {NAMES.map((x) => <p key={x} data-name style={{ ...small, position: 'absolute', left: 0, top: 0 }}>{x}</p>)}
        <svg data-line width="1" height="0.7" viewBox="0 0 1 0.7" style={{ position: 'absolute', left: 0, top: 0, width: 1, height: 0.7, overflow: 'visible', transformOrigin: '0 0' }} aria-hidden="true"><rect width="1" height="0.7" fill="#000" /></svg>

        {/* what each brings */}
        <Box i={3}>
          <p style={{ ...label, position: 'absolute', left: 10, top: 10 }}>[Japan Site]</p>
          <p style={{ ...small, position: 'absolute', left: 10, bottom: 10 }}>Japan-based<br />humanoid deployment in</p>
        </Box>
        <Box i={2}>
          <Roll h={14} show={[1, 0, -1]} style={{ left: 10, top: 10, width: 165 }} items={['[Mexico Pilot]', '[SG Pilot]'].map((x) => <p style={label}>{x}</p>)} />
          <Roll h={14} show={[1, 0, -1]} style={{ left: 10, bottom: 10, width: 170 }} items={['Remote Teleop • Jan Start (90 Days)', 'Planned Singapore pilot'].map((x) => <p style={small}>{x}</p>)} />
        </Box>
        <Box i={1}>
          <p style={{ ...label, position: 'absolute', left: 10, top: 10 }}>[ACV]</p>
          <Roll h={53} pad={8} show={[2, 1, 0]} style={{ left: 10, bottom: 2, width: 175 }} items={['$5k', '$20k', '$2k'].map(money)} />
        </Box>
        <Box i={0}>
          <Roll h={14} show={[0, 1, 0]} style={{ left: 10, top: 10, width: 80 }} items={['[LOI]', '[Potential]'].map((x) => <p style={label}>{x}</p>)} />
          <Roll h={14} show={[1, 0, 0]} style={{ left: 45.5, top: 10, width: 135 }} items={['', '(30 robots + Remote Teleop)'].map((x) => <p style={small}>{x}</p>)} />
          <Roll h={53} pad={8} show={[2, 1, 0]} style={{ left: 10, bottom: 2, width: 175 }} items={['$40k', '$100k', '$250k'].map(money)} />
        </Box>

        {/* the hairlines: the frame's two, the boxes' left edge and their tops (one shared by each two) */}
        <svg width="960" height="540" viewBox="0 0 960 540" style={{ position: 'absolute', left: 0, top: 0 }} stroke="#e5e5e5" strokeWidth="0.5" aria-hidden="true">
          <path d={`M0 ${BOTTOM}H960M${RIGHT} 0V540M${LEFT + 0.25} 48V${BOTTOM}`} fill="none" />
          {[0, 1, 2, 3].map((i) => <path key={i} data-rule={i} d={`M${LEFT} 0H${RIGHT}`} fill="none" />)}
        </svg>

        {/* its title, and the line about the partner */}
        <div style={{ position: 'absolute', left: 48, top: 48, display: 'flex', gap: 4.5, alignItems: 'center' }}>
          <i style={{ width: 3, height: 3, background: '#000' }} />
          <p style={{ font: '500 8px/1.4 var(--av-sans)', letterSpacing: 0.16, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>Design Partner</p>
        </div>
        <p className="av-d" style={{ position: 'absolute', left: 48, top: 66, fontSize: 32, whiteSpace: 'nowrap' }}><span className="av-b">Partnering </span><span style={{ color: '#000' }}>on the Build</span></p>
        <Roll h={34} show={[2, 1, 0]} style={{ left: 48, top: 442, width: 260 }} items={[
          <p style={caption}>Infrastructure for Robotics &amp; AI gyms<br />across the globe</p>,
          <p style={caption}>Warehouse and logistics company with<br />4M+ sq ft of warehouse throughout the US</p>,
          <p style={caption}>Humanoid deployment in manufacturing<br />plant for pick and place tasks</p>,
        ]} />
      </div>
    </div>
  );
}

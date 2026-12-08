import { T, cubicBezier, prog } from './timeline';
import { CLOSE, INPUT, LAUNCHER, SEND } from './layout';

type Pt = { x: number; y: number };
type Move = { start: number; dur: number; to: Pt; arc?: number };

const REST: Pt = { x: 668, y: 512 };
const DRIFT: Pt = { x: 652, y: 398 };
const INPUT_SPOT: Pt = { x: 482, y: 631 };

// Where the cursor travels, in artboard pixels. The last move returns to REST,
// which is also where the loop starts, so the wrap is seamless.
const MOVES: Move[] = [
  { start: T.toLauncher, dur: 0.85, to: { x: LAUNCHER.cx + 1, y: LAUNCHER.cy + 2 }, arc: -0.12 },
  { start: T.toInput, dur: 0.75, to: INPUT_SPOT, arc: 0.1 },
  { start: T.toSend, dur: 0.5, to: { x: SEND.cx + 1, y: SEND.cy + 1 }, arc: -0.06 },
  { start: T.clickSend + 0.4, dur: 1.1, to: DRIFT, arc: 0.14 },
  { start: T.toClose, dur: 0.75, to: { x: CLOSE.cx + 0.5, y: CLOSE.cy + 0.5 }, arc: -0.1 },
  { start: T.home + 0.1, dur: 0.9, to: REST, arc: 0.12 },
];

const CLICKS = [T.clickLauncher, T.clickInput, T.clickSend, T.clickClose];

/** Human-like move: quick start, long soft landing. */
const moveEase = cubicBezier(0.3, 0, 0.12, 1);

export function cursorPosition(t: number): Pt {
  let from = REST;
  for (const m of MOVES) {
    if (t < m.start) return from;
    if (t < m.start + m.dur) {
      const p = moveEase((t - m.start) / m.dur);
      const dx = m.to.x - from.x;
      const dy = m.to.y - from.y;
      const arc = (m.arc ?? 0) * Math.sin(Math.PI * p);
      // offset perpendicular to the travel direction for a natural curve
      return { x: from.x + dx * p - dy * arc, y: from.y + dy * p + dx * arc };
    }
    from = m.to;
  }
  return from;
}

export type CursorKind = 'arrow' | 'pointer' | 'text';

const inRect = (p: Pt, r: { x: number; y: number; w: number; h: number }) =>
  p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const inCircle = (p: Pt, c: { cx: number; cy: number; r: number }) => Math.hypot(p.x - c.cx, p.y - c.cy) <= c.r;

export function cursorKind(t: number, p: Pt, s: { launcherVisible: boolean; cardOpen: boolean; thinking: boolean; sendActive: boolean }): CursorKind {
  if (s.launcherVisible && inCircle(p, LAUNCHER)) return 'pointer';
  if (!s.cardOpen) return 'arrow';
  if (inCircle(p, { cx: CLOSE.cx, cy: CLOSE.cy, r: 14 })) return 'pointer';
  if (s.sendActive && inCircle(p, { cx: SEND.cx, cy: SEND.cy, r: 16 })) return 'pointer';
  if (!s.thinking && inRect(p, INPUT) && !inCircle(p, { cx: SEND.cx, cy: SEND.cy, r: 16 })) return 'text';
  return 'arrow';
}

/** Press amount 0..1 around each click. */
export function pressAmount(t: number) {
  let v = 0;
  for (const c of CLICKS) {
    const down = prog(t, c - 0.06, 0.06);
    const up = prog(t, c + 0.06, 0.12);
    v = Math.max(v, down * (1 - up));
  }
  return v;
}

export function Cursor({ t, kind }: { t: number; kind: CursorKind }) {
  const p = cursorPosition(t);
  const press = pressAmount(t);
  const scale = 1 - press * 0.12;
  return (
    <div className="cursor" style={{ transform: `translate(${p.x}px, ${p.y}px)` }} aria-hidden>
      <div style={{ transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        {kind === 'arrow' && (
          <svg width="20" height="24" viewBox="-2 -2 20 24" style={{ marginLeft: -2, marginTop: -2 }}>
            <path d="M0.5 0.5V16.9L4.6 13.1L7.3 19.3L10.2 18.1L7.6 12.1H13.2L0.5 0.5Z" fill="#111" stroke="#fff" strokeWidth="1.15" strokeLinejoin="round" />
          </svg>
        )}
        {kind === 'pointer' && (
          <svg width="22" height="24" viewBox="0 0 22 24" style={{ marginLeft: -8.6, marginTop: -1.6 }}>
            <path
              d="M8.6 1.6c-1 0-1.75.78-1.75 1.75v8.2l-1.2-1.25a1.85 1.85 0 0 0-2.7 2.5l4.4 5.15c1.15 1.35 2.8 2.15 4.6 2.15h2.25c2.6 0 4.65-2.1 4.65-4.65v-4.7c0-.95-.78-1.72-1.72-1.72s-1.72.77-1.72 1.72v-.9c0-.95-.77-1.72-1.72-1.72s-1.72.77-1.72 1.72v-.62c0-.95-.77-1.72-1.72-1.72-.3 0-.6.08-.83.22V3.35c0-.97-.78-1.75-1.75-1.75Z"
              fill="#fff" stroke="#111" strokeWidth="1.1" strokeLinejoin="round"
            />
            <path d="M10.35 12.4v3.1M13.8 12.6v2.9M17.2 13.2v2.3" stroke="#111" strokeWidth="1" strokeLinecap="round" />
          </svg>
        )}
        {kind === 'text' && (
          <svg width="12" height="22" viewBox="0 0 12 22" style={{ marginLeft: -6, marginTop: -11 }}>
            <g fill="none" strokeLinecap="round">
              <path d="M2.4 1.6h1.7c.95 0 1.55.5 1.9 1.1.35-.6.95-1.1 1.9-1.1h1.7M6 2.9v16.2M2.4 20.4h1.7c.95 0 1.55-.5 1.9-1.1.35.6.95 1.1 1.9 1.1h1.7M4 11h4" stroke="#fff" strokeWidth="3" />
              <path d="M2.4 1.6h1.7c.95 0 1.55.5 1.9 1.1.35-.6.95-1.1 1.9-1.1h1.7M6 2.9v16.2M2.4 20.4h1.7c.95 0 1.55-.5 1.9-1.1.35.6.95 1.1 1.9 1.1h1.7M4 11h4" stroke="#111" strokeWidth="1.1" />
            </g>
          </svg>
        )}
      </div>
    </div>
  );
}

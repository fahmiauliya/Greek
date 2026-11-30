import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import './almanac.css';

// Almanac's pieces in code (the product's own components from its Figma file, at their 1x size): the market card, the
// Yes / No buttons, the chip, the corner marks; and the motion helpers the scenes share (odds that tick, numbers that
// count up). Motion only while a scene is on screen; none with reduced motion (the scene then shows its final state).

export const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// a number that eases from `from` to `to` over `ms` once `on` (count-up; the final value at once with reduced motion)
export function useCountUp(to: number, { from = 0, ms = 1200, delay = 0, on = true } = {}) {
  const [v, setV] = useState(reducedMotion() ? to : from);
  useEffect(() => {
    if (!on || reducedMotion()) { setV(to); return; }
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

// gentle odds: each value drifts a point or two now and then round its own (a slow random walk held near it), as a
// live market's do; `seed` keeps every card different
export function useOdds(base: number[], { every = 2600, seed = 1 } = {}) {
  const [v, setV] = useState(base);
  useEffect(() => {
    if (reducedMotion()) return;
    let n = seed * 9301, id = 0;
    const rnd = () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
    const tick = () => {
      setV((cur) => cur.map((x, i) => { const d = Math.round((rnd() - 0.5) * 3); const y = x + d; return Math.min(Math.max(y, base[i] - 3), base[i] + 3); }));
      id = window.setTimeout(tick, every * (0.7 + 0.6 * rnd()));
    };
    id = window.setTimeout(tick, every * (0.4 + rnd()));
    return () => clearTimeout(id);
  }, [base.join(','), every, seed]);
  return v;
}

// a value that briefly lights when it changes (green up, red down), as the odds do on a live market
export function Flash({ value, children, style }: { value: number; children: ReactNode; style?: CSSProperties }) {
  const last = useRef(value); const [c, setC] = useState<string | null>(null);
  useEffect(() => {
    if (value === last.current) return;
    setC(value > last.current ? 'var(--alm-text-success)' : 'var(--alm-text-danger)'); last.current = value;
    const id = setTimeout(() => setC(null), 700); return () => clearTimeout(id);
  }, [value]);
  return <span style={{ ...style, color: c || style?.color, transition: 'color .6s ease' }}>{children}</span>;
}

export function YesNo({ kind, style }: { kind: 'yes' | 'no'; style?: CSSProperties }) {
  return <div className={`alm-yn ${kind}`} style={style}><span>{kind === 'yes' ? 'Yes' : 'No'}</span></div>;
}

// the corner marks: at each corner a grey 2 px square with two dark ones beside it (the file's card corners)
export function Corners({ size = 2, color = '#8d8da5' }: { size?: number; color?: string }) {
  const d = 'var(--alm-corner-dark)';
  const sq = (s: CSSProperties, c: string) => <i style={{ position: 'absolute', width: size, height: size, background: c, ...s }} />;
  const o = -size / 2;
  return (
    <span className="alm-corners" aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {sq({ left: o, top: o }, color)}{sq({ left: o + size, top: o }, d)}{sq({ left: o, top: o + size }, d)}
      {sq({ right: o, top: o }, color)}{sq({ right: o + size, top: o }, d)}{sq({ right: o, top: o + size }, d)}
      {sq({ left: o, bottom: o }, color)}{sq({ left: o + size, bottom: o }, d)}{sq({ left: o, bottom: o + size }, d)}
      {sq({ right: o, bottom: o }, color)}{sq({ right: o + size, bottom: o }, d)}{sq({ right: o, bottom: o + size }, d)}
    </span>
  );
}

export const Bookmark = () => (
  <svg width="16" height="16" viewBox="0 0 24.97 24.97" fill="none" aria-hidden="true"><path d="M18.73 21.85L12.48 17.95 6.24 21.85V4.68a.78.78 0 0 1 .78-.78h10.92a.78.78 0 0 1 .78.78v17.17z" stroke="#8f8f8f" strokeWidth="1.56" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
// the trend chip's pixel stair (Union, the file's up arrow); down: turned over, in red
export const UpTri = ({ color = '#2ba162', down = false }: { color?: string; down?: boolean }) => (
  <svg width="10" height="6" viewBox="0 0 15.61 9.36" aria-hidden="true" style={down ? { transform: 'scaleY(-1)' } : undefined}>
    <path d="M9.36 3.12h3.12v3.12h3.12v3.12H0V6.24h3.12V3.12h3.12V0h3.12z" fill={color} /></svg>
);
export type MarketRow = { v: string; p: number };
// the market card (Home Card): its path, icon and question, two outcomes with their odds and Yes / No, the trend
// chip and its volume / end. `live`: the odds tick gently.
export function MarketCard({ path, title, icon, rows, chip = '55% up', down = false, meta = ['$2.5M Volume', 'End: 02H 15M'], live = true, seed = 1, style }:
  { path: string; title: string; icon: ReactNode; rows: MarketRow[]; chip?: string; down?: boolean; meta?: string[]; live?: boolean; seed?: number; style?: CSSProperties }) {
  const odds = useOdds(rows.map((r) => r.p), { seed });
  const p = live ? odds : rows.map((r) => r.p);
  return (
    <div className="alm-card" style={style}>
      <div className="alm-card-head">
        <div className="alm-card-main">
          <div className="alm-card-path">{path}</div>
          <div className="alm-card-title"><div className="alm-card-icon">{icon}</div><p>{title}</p></div>
        </div>
        <div className="alm-card-mark"><Bookmark /></div>
      </div>
      <div className="alm-card-rows">
        {rows.map((r, i) => (
          <div className="alm-card-row" key={i}>
            <span className="v">{r.v}</span>
            <Flash value={p[i]} style={{ font: '400 14px/1.4 var(--alm-mono)', letterSpacing: 0.42, marginRight: 4 }}>{p[i]}%</Flash>
            <span className="yn"><YesNo kind="yes" /><YesNo kind="no" /></span>
          </div>
        ))}
      </div>
      <div className="alm-card-foot">
        <span className="alm-chip"><UpTri color={down ? '#c44945' : '#2ba162'} down={down} />{chip}</span>
        <span className="alm-card-meta">{meta.map((m, i) => <span key={i}>{i ? '• ' : ''}{m}</span>)}</span>
      </div>
      <Corners />
    </div>
  );
}

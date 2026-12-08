/*
 * One source of truth for every live figure on the page. The base values are Figma's, and they agree with each
 * other: the channel table's rows are the involved conversations (642 + 398 + 141 + 64 + 39 = 1,284 involved,
 * 352 + 221 + 64 + 22 + 10 = 669 resolved), the "Not involved" segments (297 + 189 + 107) and channels
 * (274 + 166 + 95 + 58) both sum to 593, and 1,284 + 593 = 1,877. A tick moves one, two or three conversations
 * from one side to the other, so every total, rate and percentage is recalculated from the same numbers, and it
 * drifts back toward the base whenever the involved count has wandered by two or more, so the dashboard never
 * walks away from the design.
 */
export const TOTAL = 1877;
export type Row = { conv: number; res: number };
export type LiveState = { rows: Row[]; segments: number[]; channels: number[] };
export const BASE: LiveState = {
  rows: [{ conv: 642, res: 352 }, { conv: 398, res: 221 }, { conv: 141, res: 64 }, { conv: 64, res: 22 }, { conv: 39, res: 10 }],
  segments: [297, 189, 107],
  channels: [274, 166, 95, 58],
};
export type Tick = { side: 'involved' | 'notInvolved'; amount: number; row: number; segment: number; channel: number };

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
export const involvedOf = (s: LiveState) => sum(s.rows.map(r => r.conv));
export const resolvedOf = (s: LiveState) => sum(s.rows.map(r => r.res));
export const notInvolvedOf = (s: LiveState) => sum(s.segments);

/** Every figure the page shows, formatted as Figma formats it. */
export function figures(s: LiveState) {
  const involved = involvedOf(s), resolved = resolvedOf(s), notInvolved = notInvolvedOf(s);
  const out: Record<string, string> = {
    involvementRate: pct(involved / TOTAL), involved: int(involved), resolutionRate: pct(resolved / involved), resolved: int(resolved),
    notInvolved: int(notInvolved), notInvolvedPct: pct(notInvolved / TOTAL), gaugeSub: `${int(involved)}/${int(TOTAL)}`, response: '12s',
  };
  s.channels.forEach((c, i) => { out[`channel${i}`] = int(c); });
  s.rows.forEach((r, i) => { out[`row${i}.conv`] = int(r.conv); out[`row${i}.res`] = int(r.res); out[`row${i}.rate`] = pct(r.res / r.conv); });
  return out;
}
export const int = (n: number) => Math.round(n).toLocaleString('en-US');
export const pct = (f: number) => `${(f * 100).toFixed(1)}%`;
/** A figure at a fraction of its value, for the intro's count-up. */
export const partial = (key: string, p: number, s: LiveState) => {
  const involved = involvedOf(s), resolved = resolvedOf(s), notInvolved = notInvolvedOf(s);
  switch (key) {
    case 'involvementRate': return pct(involved / TOTAL * p);
    case 'resolutionRate': return pct(resolved / involved * p);
    case 'notInvolvedPct': return pct(notInvolved / TOTAL * p);
    case 'involved': return int(involved * p);
    case 'resolved': return int(resolved * p);
    case 'notInvolved': return int(notInvolved * p);
    case 'gaugeSub': return `${int(involved * p)}/${int(TOTAL)}`;
    case 'response': return `${Math.round(12 * p)}s`;
    default: return figures(s)[key];
  }
}

// Seeded, so a reload ticks the same way, and `reset` reseeds so a replay and an export tick the same way as a reload.
const SEED = 11;
const fract = (v: number) => v - Math.floor(v);
const randomAt = (n: number) => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const weightedBy = (random: () => number, weights: number[], exclude = -1) => {
  const total = sum(weights.map((w, i) => i === exclude ? 0 : w)); let pick = random() * total;
  for (let i = 0; i < weights.length; i++) { if (i === exclude) continue; pick -= weights[i]; if (pick <= 0) return i; }
  return weights.length - 1;
};

export class Live {
  state: LiveState = structuredClone(BASE);
  ticks = 0;
  private nextAt = 0;
  private seed = SEED;   // (each copy its own, so two on one page tick as one alone does)
  private random = () => randomAt(this.seed++);
  private listeners = new Set<(tick: Tick) => void>();
  constructor() { this.schedule(0); }
  onTick(listener: (tick: Tick) => void) { this.listeners.add(listener); return () => this.listeners.delete(listener); }
  /** The next tick lands between `every` − 0.5 and `every` + 0.5 seconds after `now`. */
  schedule(now: number, every = 3.5) { this.nextAt = now + every + (this.random() - .5); }
  /** Call with the loop clock; fires at most one tick per call. */
  step(now: number, every: number) {
    if (now < this.nextAt) return;
    const tick = this.tick();
    this.schedule(now, every);
    for (const listener of this.listeners) listener(tick);
  }
  reset() { this.state = structuredClone(BASE); this.ticks = 0; this.seed = SEED; this.schedule(0); }
  /** One conversation (or two, or three) moves between the sides, toward the base when it has wandered. */
  tick(): Tick {
    const s = this.state, drift = involvedOf(s) - involvedOf(BASE);
    const toInvolved = drift >= 2 ? false : drift <= -2 ? true : this.random() < .5;
    const r = this.random(), amount = r < .7 ? 1 : r < .95 ? 2 : 3;
    const row = weightedBy(this.random, s.rows.map(x => x.conv)), segment = weightedBy(this.random, s.segments.map(v => v < amount ? 0 : v)), channel = weightedBy(this.random, s.channels.map(v => v < amount ? 0 : v));
    if (toInvolved) {
      s.rows[row].conv += amount;
      if (this.random() < .55) s.rows[row].res += 1;
      s.segments[segment] -= amount; s.channels[channel] -= amount;
    } else {
      s.rows[row].conv -= amount;
      s.rows[row].res = Math.min(s.rows[row].res, s.rows[row].conv);
      s.segments[segment] += amount; s.channels[channel] += amount;
    }
    this.ticks++;
    return { side: toInvolved ? 'involved' : 'notInvolved', amount, row, segment, channel };
  }
}

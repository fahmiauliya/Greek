import { useEffect, useRef, type RefObject } from 'react';
import { clipOf, endOf, stateAt, timelineNow, type Static } from './intro';
import { useLive } from '../../../ovid/neo/live';
import type { PanelValues } from './panel';
import { BASE, Live, TOTAL, figures, involvedOf, partial, type LiveState } from '../live';
import { CHART, DATES, HOVER_DAY, INDICATOR_WIDTH, INVOLVED, RESOLVED, TOOLTIP, drawnX, easeInOut, easeOut, segmentWidths, tooltipLeft, trendOf, xAt, yAt } from '../charts';
import { PROMO } from '../promo';
import { HOVER } from '../views';

/*
 * The screen's motion. Two clocks: the Intro timeline (intro.ts), one beat played by the driver's own clock at the
 * panel's intro speed and mirrored into the dock (so scrubbing and clip edits show live), and a loop clock that
 * starts when the beat is over and runs forever. Nothing fades: the screen settles by transform, lines draw by
 * stroke, figures count and later roll by translate inside clipped digit cells, and every loop moves by transform
 * or stroke only. Every value, the rolls, the bar's re-balance and the gauge's ease included, is a function of the
 * clocks and is written as an inline style once per frame (no CSS transition anywhere), so the exporter can hold
 * the page and step it one frame at a time; under reduced motion the final state is written once and nothing runs.
 */
const fmt = (value: number) => Number(value.toFixed(3));
const pct = (fraction: number) => `${fmt(Math.max(0, Math.min(1, fraction)) * 100)}%`;
const TAU = Math.PI * 2;
const COUNT_KEYS = ['involvementRate', 'resolutionRate', 'resolved', 'response', 'involved', 'notInvolved', 'notInvolvedPct', 'gaugeSub'];
const BAR_KEYS = new Set(['notInvolved', 'notInvolvedPct', 'channel0', 'channel1', 'channel2', 'channel3']);
const LABEL_FADE = .24, LABEL = [184, 184, 184], LABEL_ACTIVE = [10, 10, 10];   // the axis label's #b8b8b8 → #0a0a0a over 240 ms
// Each petal samples the sway at its own speed and phase, as the Floral Dashboard's icon does.
const PETAL_SPEED = [1, 1.2, .8, 1.4, .6, 1.2, .8, 1], PETAL_PHASE = [0, .37, .71, .14, .52, .88, .25, .63], TILT = .4;
// The sparkle dots' own paces and phases, seeded once: slow, random-looking, never in step.
const DOT_RATE = [1, 1.3, .8, 1.1, .9, 1.25, .7, 1.15, 1.05, .85, 1.2, .95], DOT_PHASE = [0, .3, .6, .15, .8, .45, .9, .2, .55, .7, .05, .35];
// The four light rays: each wanders at its own pace and phase, and breathes in width a little slower than it wanders.
const RAY_RATE = [1, .78, 1.23, .9], RAY_PHASE = [0, .42, .71, .19], RAY_WIDTH = [.12, .18, .1, .15];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

type Parts = {
  screen: HTMLElement; lineInv: SVGPathElement; lineRes: SVGPathElement; area: SVGPathElement;
  guide: SVGGElement; pointInv: SVGGElement; pointRes: SVGGElement; indicator: SVGGElement; tooltip: HTMLElement;
  xLabels: HTMLElement[]; date: HTMLElement; values: Record<string, HTMLElement>; trends: Record<string, { icon: SVGElement; text: HTMLElement }>;
  segments: HTMLElement[]; gaugeFill: SVGPathElement; live: Map<string, HTMLElement[]>; tileExpands: SVGElement[];
  dots: SVGElement[]; rays: SVGElement[]; appIcon: HTMLElement; glow: SVGElement; shine: HTMLElement; tileShine: HTMLElement; bloom: HTMLElement; petals: { pivot: HTMLElement; angle: number }[];
  rolls: Roll[]; labels: { prev: number; since: number };   // (this copy's own: the page can hold two)
};
function collect(root: HTMLElement): Parts {
  const q = <T extends Element>(s: string) => root.querySelector<T>(s)!, all = <T extends Element>(s: string) => [...root.querySelectorAll<T>(s)];
  const trend = (series: string) => { const box = q<HTMLElement>(`.pfd-tt-trend[data-series="${series}"]`); return { icon: box.querySelector('svg')!, text: box.querySelector('span')! }; };
  const live = new Map<string, HTMLElement[]>();
  for (const el of all<HTMLElement>('[data-live]')) { const key = el.dataset.live!; live.set(key, [...(live.get(key) ?? []), el]); }
  return {
    screen: q('.pfd-screen'), lineInv: q('.pfd-line-inv'), lineRes: q('.pfd-line-res'), area: q('.pfd-area'),
    guide: q('.pfd-guide'), pointInv: q('.pfd-pt-inv'), pointRes: q('.pfd-pt-res'), indicator: q('.pfd-indicator'), tooltip: q('.pfd-tooltip'),
    xLabels: all('.pfd-xlabel'), date: q('.pfd-tt-date'), values: { inv: q('.pfd-tt-val[data-series="inv"]'), res: q('.pfd-tt-val[data-series="res"]') }, trends: { inv: trend('inv'), res: trend('res') },
    segments: all('.pfd-seg'), gaugeFill: q('.pfd-gauge-fill'), live, tileExpands: all('.pfd-tile-expand'),
    dots: all('.pfd-promo-dot'), rays: all('.pfd-promo-ray'), appIcon: q('.pfd-app-icon'), glow: q('.pfd-promo-glow'), shine: q('.pfd-shine'), tileShine: q('.pfd-tile-shine'),
    bloom: q('.pfd-rail-active [data-motion="bloom"]'), petals: all<HTMLElement>('.pfd-rail-active .petal').map(pivot => ({ pivot, angle: Number(pivot.dataset.angle) })),
    rolls: [], labels: { prev: -1, since: -Infinity },
  };
}

// ── Tweens on the loop clock: a value eases from `from` to `to` over `duration` seconds from `start` on cubic-bezier(.22, 1, .36, 1). ──
type Tween = { from: number; to: number; start: number; duration: number };
const tweenAt = (tw: Tween, now: number) => tw.duration <= 0 ? tw.to : tw.from + (tw.to - tw.from) * easeOut((now - tw.start) / tw.duration);
const tweenDone = (tw: Tween, now: number) => now >= tw.start + tw.duration;

// ── Figures as rolling digits: each character in a clipped cell; a change slides the old one out and the new one in. ──
type Roll = { cell: HTMLElement; strip: HTMLElement; to: string; tween: Tween };
const cell = (ch: string) => { const c = document.createElement('span'); c.className = 'roll-cell'; c.dataset.ch = ch; c.innerHTML = `<span class="roll-strip"><b>${ch}</b></span>`; return c; };
const dropRolls = (rolls: Roll[], within: HTMLElement) => { for (let i = rolls.length - 1; i >= 0; i--) if (within.contains(rolls[i].cell)) rolls.splice(i, 1); };
/** Shows `text` in a live figure; with `roll` > 0 (seconds) the changed digits roll from `now` on the loop clock, up for a larger digit, down for a smaller. */
function render(rolls: Roll[], el: HTMLElement, text: string, roll = 0, now = 0) {
  const prev = el.dataset.text;
  if (prev === text) return;
  el.dataset.text = text;
  if (!roll || prev === undefined || prev.length !== text.length) { dropRolls(rolls, el); el.replaceChildren(...[...text].map(cell)); return; }
  const cells = [...el.children] as HTMLElement[];
  [...text].forEach((to, i) => {
    const c = cells[i], from = c.dataset.ch!;
    if (from === to) return;
    c.dataset.ch = to;
    dropRolls(rolls, c);   // a roll still running restarts from the digit it shows
    const up = (parseInt(to, 10) || 0) >= (parseInt(from, 10) || 0), strip = c.firstElementChild as HTMLElement;
    strip.innerHTML = up ? `<b>${from}</b><b>${to}</b>` : `<b>${to}</b><b>${from}</b>`;
    rolls.push({ cell: c, strip, to, tween: { from: up ? 0 : -1, to: up ? -1 : 0, start: now, duration: roll } });
  });
}
function drawRolls(rolls: Roll[], now: number) {
  for (let i = rolls.length - 1; i >= 0; i--) {
    const roll = rolls[i];
    if (tweenDone(roll.tween, now)) { roll.strip.innerHTML = `<b>${roll.to}</b>`; roll.strip.style.translate = ''; rolls.splice(i, 1); continue; }
    roll.strip.style.translate = `0 ${fmt(tweenAt(roll.tween, now))}lh`;
  }
}

// ── The intro: one beat from the clips' progress. ──
function drawIntro(parts: Parts, st: Static, t: number, state: LiveState) {
  const p = (key: string) => stateAt(clipOf(st, key), t).current.p;
  const settle = p('settle');
  parts.screen.style.translate = settle >= 1 ? '' : `0 ${fmt(6 * (1 - settle))}px`;
  const lines = p('lines');
  for (const line of [parts.lineInv, parts.lineRes]) line.style.strokeDashoffset = lines >= 1 ? '' : `${fmt(1 - lines)}`;
  parts.area.style.clipPath = lines >= 1 ? '' : `inset(0 ${pct(1 - (drawnX(INVOLVED, lines) - CHART.x0) / CHART.plotWidth)} 0 0)`;
  const gauge = p('gauge');
  if (gauge < 1) parts.gaugeFill.style.strokeDashoffset = `${fmt(1 - involvedOf(state) / TOTAL * gauge)}`;
  const numbers = p('numbers');
  if (numbers < 1) for (const key of COUNT_KEYS) for (const el of parts.live.get(key) ?? []) render(parts.rolls, el, partial(key, numbers, state));
}

// ── The live figures: every display, the bar and the gauge from the one state, rolling on a tick. ──
type Moving = { segments: { scale: Tween; shift: Tween }[]; gauge: Tween };
/** Points every live display at the state: the digits roll, the segments and the gauge start their eases from wherever they are. */
function applyLive(parts: Parts, moving: Moving, state: LiveState, v: PanelValues['Live'], animate: boolean, now: number) {
  const f = figures(state);
  for (const [key, els] of parts.live) for (const el of els) render(parts.rolls, el, f[key], animate ? (BAR_KEYS.has(key) ? v.barRoll : v.roll) : 0, now);
  const widths = segmentWidths(state.segments), base = segmentWidths(BASE.segments), tween = (tw: Tween, to: number, duration: number): Tween => ({ from: animate ? tweenAt(tw, now) : to, to, start: now, duration: animate ? duration : 0 });
  let shift = 0;
  moving.segments.forEach((m, i) => { m.scale = tween(m.scale, widths[i] / base[i], v.barRoll); m.shift = tween(m.shift, shift, v.barRoll); shift += widths[i] - base[i]; });
  moving.gauge = tween(moving.gauge, 1 - involvedOf(state) / TOTAL, v.gaugeEase);
}
function drawMoving(parts: Parts, moving: Moving, now: number, gauge: boolean) {
  parts.segments.forEach((seg, i) => { const m = moving.segments[i]; seg.style.scale = `${fmt(tweenAt(m.scale, now))} 1`; seg.style.translate = `${fmt(tweenAt(m.shift, now))}px 0`; });
  if (gauge) parts.gaugeFill.style.strokeDashoffset = `${fmt(tweenAt(moving.gauge, now))}`;
  drawRolls(parts.rolls, now);
}

// ── The loops, each from the loop clock and its own period, moving by transform only. ──
type Hover = { u: number; day: number };
/** The hover's full cycle: a dwell on each of the view's days (all ten on the dashboard, the frame's days in a crop), a glide between each pair and the glide back. */
export const hoverCycle = (v: PanelValues['Hover']) => { const n = HOVER.days[1] - HOVER.days[0] + 1; return n * v.dwell + (n - 1) * v.glide + v.returnGlide; };
/** The hover's fractional day: rests `dwell` on each day, glides to the next, and from the last day glides back to the first; it starts on Sep 22 (or the first day the view shows). */
function hoverAt(t: number, v: PanelValues['Hover']): Hover {
  const [first, last] = HOVER.days, n = last - first + 1, start = Math.min(Math.max(HOVER_DAY, first), last);
  const dwell = v.dwell, glide = v.glide, back = v.returnGlide, cycle = hoverCycle(v);
  let tt = (((t + (start - first) * (dwell + glide)) % cycle) + cycle) % cycle, u = first;
  for (let k = 0; k < n; k++) {
    if (tt < dwell) { u = first + k; break; }
    tt -= dwell;
    if (k < n - 1) { if (tt < glide) { u = first + k + easeOut(tt / glide); break; } tt -= glide; }
    else u = last - (last - first) * easeOut(tt / back);
  }
  return { u, day: Math.round(u) };
}
function drawHover(parts: Parts, h: Hover, t: number) {
  const labels = parts.labels;   // the label that was active before the last day change, and when it changed
  const x = xAt(h.u);
  parts.guide.style.translate = `${fmt(x)}px 0`;
  parts.pointInv.style.translate = `${fmt(x)}px ${fmt(yAt(INVOLVED, h.u))}px`;
  parts.pointRes.style.translate = `${fmt(x)}px ${fmt(yAt(RESOLVED, h.u))}px`;
  // The indicator underlines the day's label: on the point for the centred labels, under the text for the edge-aligned first and
  // last ones, blending between the two during the first and last glides. The labels' widths are measured, so any font fits.
  const scale = parts.screen.getBoundingClientRect().width / 905.6 || 1;
  const half = (label: HTMLElement) => label.getBoundingClientRect().width / scale / 2;
  const offset = h.u < 1 ? (1 - h.u) * half(parts.xLabels[0]) : h.u > 8 ? -(h.u - 8) * half(parts.xLabels[9]) : 0;
  parts.indicator.style.translate = `${fmt(x + offset - INDICATOR_WIDTH / 2)}px 206.28px`;
  parts.tooltip.style.translate = `${fmt(tooltipLeft(x, HOVER.flipDay) - (xAt(HOVER_DAY) + TOOLTIP.dx))}px 0`;
  if (parts.date.dataset.day !== String(h.day)) {
    labels.prev = parts.date.dataset.day === undefined ? -1 : Number(parts.date.dataset.day); labels.since = t;
    parts.date.dataset.day = String(h.day);
    parts.date.textContent = DATES[h.day];
    for (const [key, series] of [['inv', INVOLVED], ['res', RESOLVED]] as const) {
      const trend = trendOf(series, h.day);
      parts.values[key].textContent = `${series[h.day]}`;
      parts.trends[key].text.textContent = `${Math.abs(trend).toFixed(1)}%`;
      parts.trends[key].icon.style.rotate = trend < 0 ? '90deg' : trend === 0 ? '45deg' : '';
    }
  }
  // The day's label darkens and the last one lightens over 240 ms, on the loop clock.
  const e = Math.max(0, Math.min(1, (t - labels.since) / LABEL_FADE));
  parts.xLabels.forEach((label, i) => {
    const active = i === h.day, amount = active ? e : i === labels.prev ? 1 - e : 0, settled = active ? e >= 1 : amount <= 0;
    label.classList.toggle('is-active', active);
    label.style.color = settled ? '' : `rgb(${LABEL.map((c, k) => Math.round(c + (LABEL_ACTIVE[k] - c) * amount)).join(' ')})`;
  });
}
function drawInsights(parts: Parts, t: number, v: PanelValues['Insights'], on: boolean) {
  // One wide soft band crosses the card left to right, rests, and crosses again; the tile's gloss rides along with it.
  const period = v.shine + v.pause, local = ((t % period) + period) % period, e = on ? easeInOut(Math.min(1, local / v.shine)) : 0;
  const x = -PROMO.band + e * (PROMO.width + 2 * PROMO.band);
  parts.shine.style.translate = `${fmt(x)}px 0`;
  parts.tileShine.style.translate = `${fmt(x - PROMO.icon.x)}px 0`;
  parts.dots.forEach((dot, i) => { const s = on ? .6 + .4 * (.5 + .5 * Math.sin(TAU * (t * DOT_RATE[i] / v.twinkle + DOT_PHASE[i]))) : 1; dot.style.scale = `${fmt(s)}`; });
  // The rays wander sideways and widen and narrow, each on its own slow cycle, so the light never holds one pose.
  parts.rays.forEach((ray, i) => {
    const cycle = v.driftCycle * RAY_RATE[i], wander = on ? v.drift * Math.sin(TAU * (t / cycle + RAY_PHASE[i])) : 0, width = on ? 1 + RAY_WIDTH[i] * Math.sin(TAU * (t / (cycle * 1.6) + RAY_PHASE[i] + .25)) : 1;
    ray.style.translate = `${fmt(wander)}px 0`; ray.style.scale = `${fmt(width)} 1`;
  });
  parts.appIcon.style.translate = `0 ${fmt(on ? v.float * Math.sin(TAU * t / v.floatCycle) : 0)}px`;
  parts.glow.style.scale = `${fmt(on ? 1 + v.glow * Math.sin(TAU * t / (v.floatCycle * 1.37) + 1) : 1)}`;
}
function drawFlower(parts: Parts, t: number, v: PanelValues['Flower'], on: boolean) {
  const amount = on ? 1 : 0, cycle = v.cycle;
  parts.bloom.style.rotate = `${fmt(v.rotate * amount * Math.sin(TAU * t / cycle))}deg`;
  parts.bloom.style.scale = `${fmt(1 + v.breathing * amount * Math.sin(TAU * t / (cycle * 4 / 3) + 1))}`;
  parts.petals.forEach(({ pivot, angle }, k) => {
    const own = t * PETAL_SPEED[k % 8] / (cycle * .8) + PETAL_PHASE[k % 8], sway = v.petalSway * amount * Math.sin(TAU * own);
    pivot.style.transform = `rotateX(${fmt(sway * TILT)}deg)`;
    pivot.style.rotate = `${fmt(angle + sway)}deg`;
  });
}
/** The expand icon of the tile that just ticked nudges up-right and back over half a second. */
function drawNudge(parts: Parts, t: number, nudgeAt: number, tile: number) {
  const phase = t - nudgeAt;
  parts.tileExpands.forEach((icon, i) => {
    const nudge = i === tile && phase >= 0 && phase < .5 ? Math.sin(Math.PI * phase / .5) * .8 : 0;
    icon.style.translate = `${fmt(nudge)}px ${fmt(-nudge)}px`;
  });
}

/** Draws the screen every frame while it is on screen (useLive): the intro beat once from the Intro clips (his
 * saved timing, no dock here), then the loops from their own clock. Each copy keeps its own clocks and figures. */
export function useScreenMotion(ref: RefObject<HTMLElement | null>, values: PanelValues) {
  const latest = useRef(values);
  latest.current = values;
  const control = useRef<((on: boolean) => void) | null>(null);
  useEffect(() => {
    const parts = collect(ref.current!);
    parts.bloom.style.perspective = '1000px';
    const st = timelineNow(), end = endOf(st);
    const live = new Live();
    const still = (to: number): Tween => ({ from: to, to, start: 0, duration: 0 });
    const moving: Moving = { segments: parts.segments.map(() => ({ scale: still(1), shift: still(0) })), gauge: still(1) };
    const state = { introT: reduced.matches ? Infinity : 0, loopT: 0, nudgeAt: -1, nudgeTile: 0 };
    let last = 0, raf = 0, wasRunning = false;
    applyLive(parts, moving, live.state, latest.current.Live, false, 0);   // the figures at Figma's values (the intro counts over them)
    const stopTick = live.onTick(tick => { applyLive(parts, moving, live.state, latest.current.Live, true, state.loopT); state.nudgeAt = state.loopT; state.nudgeTile = tick.side === 'involved' ? 0 : 1; });
    const render = () => {
      const v = latest.current, t = Math.min(state.introT, Math.max(end, st.duration));
      const running = t >= end - 1e-3;
      drawIntro(parts, st, t, live.state);
      if (running && !wasRunning) applyLive(parts, moving, live.state, v.Live, false, state.loopT);   // the beat's end: every figure at its value, the gauge at its rate
      wasRunning = running;
      drawMoving(parts, moving, state.loopT, running);   // the intro owns the gauge until the beat is over
      const loops = running && !reduced.matches;
      drawHover(parts, loops && v.Hover.enabled ? hoverAt(state.loopT, v.Hover) : { u: HOVER_DAY, day: HOVER_DAY }, state.loopT);
      drawInsights(parts, state.loopT, v.Insights, loops && v.Insights.enabled);
      drawFlower(parts, state.loopT, v.Flower, loops && v.Flower.enabled);
      drawNudge(parts, state.loopT, state.nudgeAt, state.nudgeTile);
      return running;
    };
    const advance = (dt: number) => {
      const v = latest.current;
      state.introT += dt * v.Playback.introSpeed;
      if (render()) { state.loopT += dt * v.Playback.loopSpeed; if (v.Live.enabled) live.step(state.loopT, v.Live.every); }
    };
    const tick = (now: number) => { const dt = Math.min(.1, (now - last) / 1000); last = now; advance(dt); raf = requestAnimationFrame(tick); };
    render();
    control.current = (on) => { cancelAnimationFrame(raf); raf = 0; if (on) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const onReduced = () => { if (reduced.matches) { state.introT = Infinity; render(); } };
    reduced.addEventListener('change', onReduced);
    return () => { control.current = null; cancelAnimationFrame(raf); stopTick(); reduced.removeEventListener('change', onReduced); };
  }, [ref]);
  // (Dec 8) runs only on screen, with the tab visible and the page not opening or closing; stops on close
  useLive(ref, (on) => control.current?.(on));
}

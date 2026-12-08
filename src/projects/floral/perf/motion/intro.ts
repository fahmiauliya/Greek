import type { TimelineConfig } from 'dialkit';
import { computeClipState, computeStaticTimeline, parseTimelineConfig } from 'dialkit/timeline';
import { withSavedTimeline } from '../tuning/tuning';

/*
 * The Intro timeline: one beat. Every clip starts at 0, each a progress 0 → 1 on cubic-bezier(.22, 1, .36, 1):
 * the whole screen settles up 6 px (0.5 s) while the chart's lines draw, the gauge fills and the figures count up
 * (0.8 s). No delays per element and nothing fades; the loops start right after the last clip ends.
 */
const easeOut = (duration: number) => ({ type: 'easing' as const, duration, ease: [.22, 1, .36, 1] as [number, number, number, number] });
const clip = (at: number, duration: number) => ({ at, duration, from: { p: 0 }, to: { p: 1 }, transition: easeOut(duration) });

const BASE = {
  duration: .8,
  settle: clip(0, .5),    // the screen, 6 px up to its place
  lines: clip(0, .8),     // both lines by stroke-dashoffset, the area following the Involved line
  gauge: clip(0, .8),     // the arc, 0 → the involvement rate
  numbers: clip(0, .8),   // the figures, 0 → their values
} satisfies TimelineConfig;

/** The timeline's defaults: the code's timing with the saved tuning over it. */
export const INTRO_TIMELINE = withSavedTimeline(BASE);
const parsed = parseTimelineConfig(INTRO_TIMELINE);

/** The timeline as he saved it: its length and every clip's curves (no dock on the site). */
const STATIC = computeStaticTimeline(parsed, {} as never);
export const timelineNow = () => STATIC;
export type Static = ReturnType<typeof timelineNow>;
export type Clip = Static['clips'][number];
export type ClipState = { at: number; duration: number; started: boolean; active: boolean; done: boolean; progress: number; current: Record<string, number> };
export const clipOf = (st: Static, key: string) => st.clips.find(c => c.key === key)!;
/** A clip's state at a time: `current.p` is 0 before it starts and 1 after it ends. */
export const stateAt = (clip: Clip, time: number) => computeClipState(clip, time) as ClipState;
/** The last clip's end: the intro is over past it. */
export const endOf = (st: Static) => Math.max(...st.clips.map(c => c.at + c.duration));

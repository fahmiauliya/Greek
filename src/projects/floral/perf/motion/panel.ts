import type { DialConfig, ResolvedValues } from 'dialkit';

/*
 * The Performance panel: what is not a clip of the Intro timeline. Sliders are [default, min, max, step]. The
 * motion plan: the chart's hover is the primary motion, the AI Insights shine the secondary, and the live figures,
 * the gauge and the segmented bar are rare, slow background detail, never more than one tick in `every` seconds.
 */
export const PANEL = {
  Playback: {
    introSpeed: [1, .25, 3, .05],      // × the intro's pace (the dock's clips keep their times)
    loopSpeed: [1, .25, 3, .05],       // × every loop's pace
  },
  Hover: {
    enabled: true,
    dwell: [1.8, .3, 5, .1],           // s resting on each day
    glide: [.6, .2, 2, .05],           // s from one day to the next
    returnGlide: [1.6, .4, 4, .1],     // s from Oct 1 back to Sep 4
  },
  Live: {
    enabled: true,
    every: [3.5, 3, 4, .1],            // s between ticks (± 0.5), one tick across the whole page
    roll: [.3, .1, 1, .05],            // s a digit takes to roll
    barRoll: [.6, .2, 2, .05],         // s the segmented bar and its figures take, together
    gaugeEase: [1.2, .3, 3, .1],       // s the gauge takes to reach a new involvement rate
  },
  Insights: {
    enabled: true,
    shine: [2.4, .8, 6, .1],           // s the light band takes to cross the card, left to right
    pause: [3, 0, 8, .1],              // s it rests before crossing again
    float: [2, 0, 4, .1],              // px the app icon rises and sinks
    floatCycle: [4, 1, 8, .1],         // s per float
    glow: [.05, 0, .2, .005],          // the glow's breath: scale 1 ∓ this
    twinkle: [2, .8, 5, .1],           // s per sparkle twinkle, each dot its own pace
    drift: [10, 0, 24, .5],            // units each light ray wanders sideways
    driftCycle: [9, 3, 20, .5],        // s per wander, each ray at its own pace
  },
  Flower: {
    enabled: true,
    rotate: [6, 0, 12, .5],            // degrees the whole flower swings
    petalSway: [4.5, 0, 10, .5],       // degrees each petal swings, at its own pace
    breathing: [.04, 0, .1, .005],     // scale of the whole flower
    cycle: [2.8, 1, 6, .1],            // s per swing
  },
  Actions: {
    replayIntro: { type: 'action', label: 'Replay intro' },
    saveToFile: { type: 'action', label: 'Save to file' },
    resetToFile: { type: 'action', label: 'Reset to file' },
  },
} satisfies DialConfig;
export type PanelValues = ResolvedValues<typeof PANEL>;

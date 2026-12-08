import { FLIP_DAY } from './charts';

/*
 * The page's views. The dashboard itself, and Figma's three focus frames (609:8565, 609:12752, 609:14139): the same
 * window scaled up and placed partly off a 1041 × 780 stage, clipped by its edges, chosen with `?view=`. The scale is
 * the frame's window width over this study's 905.6, the offset the window's own position in the frame. The motion is
 * the dashboard's, only seen closer, except that a crop's hover walks only the days its frame shows: the chart crop
 * shows Sep 19 (its label cut by the edge) to Oct 1, so its hover rests on Sep 22, 25, 28 and Oct 1 and glides back,
 * never leaving the frame; and because the frame's left edge cuts the plot just before Sep 19, Sep 25's tooltip, which
 * the dashboard puts left of the guide, would be cut there, so in this crop it sits on the right (9 units past the
 * plot's end, inside the chart) and the swap happens between Sep 25 and Sep 28 instead.
 */
export type Focus = { scale: number; x: number; y: number; hover: { days: [number, number]; flipDay: number } };
const ALL: Focus['hover'] = { days: [0, 9], flipDay: FLIP_DAY };
export const FOCUS: Record<string, Focus> = {
  insights: { scale: 3720.6 / 905.6, x: 115, y: -1639, hover: ALL },
  'not-involved': { scale: 3297.6 / 905.6, x: -2374, y: -605, hover: ALL },
  chart: { scale: 3297.6 / 905.6, x: -1592, y: -690, hover: { days: [6, 9], flipDay: 8 } },
};
/** The hover's days and the first day whose tooltip sits left of the guide: both views here walk all ten (the crops' own walks are for the chart crop). */
export const HOVER = ALL;

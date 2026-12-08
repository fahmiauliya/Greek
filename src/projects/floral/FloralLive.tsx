import { useEffect, useRef, type CSSProperties } from 'react';
import { TimelineStore, useDialKitController } from 'dialkit';
import { useFit, useLive } from '../ovid/neo/live';
// 8. Floral Dashboard: the flower opening (the cover) and the app window with the flower as its icon
import { FloralDashboard } from './bloom/FloralDashboard';
import { Dashboard } from './bloom/Dashboard';
import { BLOOM_PANEL } from './bloom/FlowerMotion';
import { AGENT_PANEL } from './bloom/DashboardMotion';
import { AGENT_ID, AGENT_TIMELINE_ID, PANEL_ID, TIMELINE_ID, withSavedAgent, withSavedPanel } from './bloom/bloom/tuning';
import background from './bloom/background.webp';
import './bloom/bloom.css';
// 11. Performance Dashboard: the Performance page and its AI Insights card, close up
import { Screen } from './perf/Screen';
import { PANEL as PERF_PANEL } from './perf/motion/panel';
import { useScreenMotion } from './perf/motion/driver';
import { withSavedPanel as withSavedPerf } from './perf/tuning/tuning';
import { FOCUS } from './perf/views';

// Floral's live parts (Dec 8, fahmi: his motion code, not videos), each his 1041 x 780 artboard filling its slot.
// No panels or dock here: his saved tuning is the code's defaults. Every clock runs only while its part is on
// screen (useLive: the tab visible, the page not opening or closing, motion not reduced) and stops on close.
const W = 1041, H = 780;

function useArtboard() {
  const box = useRef<HTMLDivElement>(null);
  const fit = useFit(box, W, H, 'cover');
  const style = { transform: `translate(${fit.x}px, ${fit.y}px) scale(${fit.k})`, visibility: fit.k ? undefined : 'hidden' } as CSSProperties;
  return { box, fit, style };
}
const FILL: CSSProperties = { position: 'absolute', inset: 0, overflow: 'hidden' };

/** A DialKit timeline played while on screen and paused otherwise; `from` is where it starts (seconds). */
function useTimelineLive(box: React.RefObject<HTMLElement | null>, id: string, from = 0) {
  useEffect(() => { TimelineStore.pause(id); TimelineStore.seek(id, from); }, []);   // (registered by the child clock, whose effect ran first)
  useLive(box, (on) => (on ? TimelineStore.play(id) : TimelineStore.pause(id)));
}

const BLOOM = withSavedPanel(BLOOM_PANEL), AGENT = withSavedAgent(AGENT_PANEL);
const OPEN_AT = 4.8;   // s: the flower open and the light settled, the card's still (cover-<W>.webp)

/** The cover: the glass flower on his monochrome photo, starting open, then closing and opening again on its loop. */
export function Bloom() {
  const { box, fit, style } = useArtboard();
  const dial = useDialKitController('Bloom', BLOOM, { id: PANEL_ID, persist: false });
  useTimelineLive(box, TIMELINE_ID, OPEN_AT);
  return <div ref={box} className="fl-bloom" style={{ ...FILL, background: '#241e1e' }}>
    <div className="artboard" style={{ ...style, '--device-scale': fit.k * devicePixelRatio } as CSSProperties}>
      <img className="scene-background" src={background} alt="" aria-hidden="true" style={{ left: -23, top: -333, width: 1087, height: 1446 }} />
      <FloralDashboard motion={dial.values} />
    </div>
  </div>;
}

/** The app window's corner, the flower its rail icon, the camera closing in on it. */
export function AppWindow() {
  const { box, fit, style } = useArtboard();
  const dial = useDialKitController('Agent', AGENT, { id: AGENT_ID, persist: false });
  useTimelineLive(box, AGENT_TIMELINE_ID);
  return <div ref={box} className="fl-bloom" style={FILL}>
    <div className="artboard artboard-dashboard" style={{ ...style, '--device-scale': fit.k * devicePixelRatio } as CSSProperties}><Dashboard agent={dial.values} /></div>
  </div>;
}

// The Performance panel's values: his saved tuning, without a panel (two copies can share the page)
type Slider = [number, number, number, number];
const PERF = Object.fromEntries(Object.entries(withSavedPerf(PERF_PANEL)).filter(([k]) => k !== 'Actions').map(([k, group]) =>
  [k, Object.fromEntries(Object.entries(group as Record<string, Slider | boolean>).map(([n, v]) => [n, Array.isArray(v) ? v[0] : v]))])) as never;

/** The Performance page, whole (view unset), or its AI Insights card close up ('insights', his Figma 609:8565 crop). */
export function Performance({ view }: { view?: 'insights' }) {
  const { box, fit, style } = useArtboard();
  const focus = view ? FOCUS[view] : undefined;
  useScreenMotion(box, PERF);
  const stage: CSSProperties | undefined = focus ? { transform: `translate(${(focus.x - 68.2 * focus.scale).toFixed(3)}px, ${(focus.y - 107 * focus.scale).toFixed(3)}px) scale(${focus.scale.toFixed(6)})` } : undefined;
  return <div ref={box} className="fl-perf" style={{ ...FILL, background: '#fdfcfc' }}>
    <div className="artboard" style={{ ...style, '--device-scale': fit.k * (focus?.scale ?? 1) * devicePixelRatio } as CSSProperties}>
      <div className={`stage${view ? ` stage-focus stage-${view}` : ''}`} style={stage}><Screen /></div>
    </div>
  </div>;
}

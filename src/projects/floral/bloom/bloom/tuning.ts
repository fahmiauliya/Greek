import saved from './bloom.tuning.json';

// (copied from his study; Dec 8) his saved tuning, written into the configs as their defaults
export const PANEL_ID = 'bloom-panel';
export const TIMELINE_ID = 'bloom-timeline';
export const AGENT_ID = 'agent-panel';
export const AGENT_TIMELINE_ID = 'agent-timeline';

type Flat = Record<string, unknown>;
const sections = (file: { panel?: Flat; timeline?: Flat; agent?: Flat; agentTimeline?: Flat }) => ({ panel: { ...(file.panel ?? {}) }, timeline: { ...(file.timeline ?? {}) }, agent: { ...(file.agent ?? {}) }, agentTimeline: { ...(file.agentTimeline ?? {}) } });
const current = { savedAt: saved.savedAt as string | null, ...sections(saved as never) };

const isMap = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isAction = (v: unknown) => isMap(v) && v.type === 'action';

/** Writes saved values into a DialKit config as its defaults: a slider's first entry, a clip's `at`, a track's
 * `from`, a step's leg. Paths are DialKit's flat ones: `bloom.outerPetals.fold.step1.to` names the clip
 * `outerPetals` in group `bloom`, its `fold` track (under `props`) and that track's first step. */
function apply<T>(config: T, values: Flat): T {
  const out = structuredClone(config) as Record<string, unknown>;
  for (const [path, value] of Object.entries(values)) {
    if (path.endsWith('.__mode')) continue;
    const segs = path.split('.');
    let node: unknown = out;
    for (const seg of segs.slice(0, -1)) {
      const step = /^step(\d+)$/.exec(seg);
      if (!isMap(node)) break;
      if (step && Array.isArray(node.steps)) node = node.steps[Number(step[1]) - 1];
      else if (seg in node) node = node[seg];
      else if (isMap(node.props) && seg in node.props) node = node.props[seg];
      else { node = undefined; break; }
    }
    if (!isMap(node)) continue;
    const key = segs[segs.length - 1], have = node[key];
    if (Array.isArray(have) && typeof value === 'number') have[0] = value;
    else if (!isAction(have)) node[key] = value;
  }
  return out as T;
}
export const withSavedPanel = <T>(config: T) => apply(config, current.panel);
export const withSavedTimeline = <T>(config: T) => apply(config, current.timeline);
export const withSavedAgent = <T>(config: T) => apply(config, current.agent);
export const withSavedAgentTimeline = <T>(config: T) => apply(config, current.agentTimeline);

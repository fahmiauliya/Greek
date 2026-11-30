// Almanac Market's story visuals (fahmi's Portfolio v1.0 372:1102, "Almanac · story v2"): each one's Figma node, its
// design size (Figma px: the scene is drawn at it and scaled to its slot, the same ratio) and its panel colour.
export type AlmanacVisual = { id: string; node: string; width: number; height: number; title: string; background: string };
export const almanacVisuals: AlmanacVisual[] = [
  { id: '1', node: '372:1121', width: 973, height: 776, title: 'The market floor: trending crypto markets', background: '#0d0d0d' },
  { id: '2', node: '373:57346', width: 919, height: 733, title: 'Questions about tomorrow: politics markets', background: '#0d0d0d' },
  { id: '3', node: '373:110468', width: 1320, height: 530, title: 'Sports, futures and finance markets', background: '#161616' },
  { id: '5', node: '372:1141', width: 656, height: 524, title: 'Funding in one step: transfer crypto', background: '#0d0d0d' },
  { id: '6', node: '373:63329', width: 656, height: 524, title: 'The weekly leaderboard', background: '#0d0d0d' },
  { id: '8', node: '373:41610', width: 814, height: 540, title: 'Invite and earn: the referral', background: '#0d0d0d' },
  { id: '9', node: '373:90435', width: 425, height: 529.7, title: 'Profit over time', background: '#0d0d0d' },
  { id: '10', node: '373:89476', width: 887.8, height: 529.7, title: 'One market, every outcome: the Super Bowl champion', background: '#0d0d0d' },
  { id: '11', node: '372:1160', width: 656.4, height: 523.5, title: 'Quiet by default: notifications', background: '#0d0d0d' },
  { id: '12', node: '372:1164', width: 656.4, height: 523.5, title: "A trader's profile", background: '#0d0d0d' },
  { id: '13', node: '373:92949', width: 965, height: 769.6, title: 'Odds at a glance: a market\'s outcomes', background: '#0d0d0d' },
];
export const almanacProject = { title: 'Almanac Market', category: 'Product Design' };

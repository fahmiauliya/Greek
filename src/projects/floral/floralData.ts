// Floral (fahmi's exploration concept, 11/26; Recent Work 02, Dec 8): an AI agent's dashboard with a glass flower for its
// face, from his Floral Dashboard (Code Explore 8) and Performance Dashboard (Code Explore 11) studies, all coded there.
// (Dec 8, fahmi: his motion code, not videos) every visual is his code running live (FloralLive.tsx); the cover is the flower opening.
export type FloralVisual = { id: string; width: number; height: number; title: string; live: 'performance' | 'insights' | 'app' };
export const floralVisuals: FloralVisual[] = [
  { id: '1', width: 1041, height: 780, title: 'The Performance page, live', live: 'performance' },
  { id: '2', width: 1041, height: 780, title: 'The AI Insights card, close up', live: 'insights' },
  { id: '3', width: 1041, height: 780, title: 'The app window with the flower as its icon', live: 'app' },
];
export const floralProject = { title: 'Floral', category: 'Exploration concept 11/26' };

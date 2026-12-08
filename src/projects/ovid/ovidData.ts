// Ovid (fahmi's neo-classical data concept, 07/26; Recent Work 01, Dec 8): its story visuals, their design sizes (the
// slot's ratio) and their files: his own pictures and motions, light web copies in public/projects/recent-01/media.
export type OvidVisual = { id: string; width: number; height: number; title: string; image?: string; video?: string; poster?: string; live?: 'take-flight' | 'chat' | 'archive' };
const M = '/projects/recent-01/media/';
export const ovidVisuals: OvidVisual[] = [
  { id: '1', width: 2000, height: 1351, title: 'The ledger: every milestone in the archive', image: M + 'ledger.webp' },
  { id: '2', width: 778, height: 779, title: 'Asking Ovid a question', live: 'chat' },   // (live code: neo/Chat.tsx)
  { id: '3', width: 2400, height: 1622, title: 'The Continue reading card, close up', image: M + 'continue-reading.webp' },
  { id: '4', width: 1153, height: 779, title: 'Inside the Archive, the feature section', live: 'archive' },   // (live code: neo/Archive.tsx; Take Flight is the cover, fahmi Dec 8)
  { id: '5', width: 2000, height: 1351, title: 'The collection icons', image: M + 'collections.webp' },
];
export const ovidProject = { title: 'Ovid', category: 'Neo-classical concept 07/26' };

// Dev only (archive/almanac-preview.html, never built): one Almanac scene alone at its design size, 1:1, for comparing
// with its Figma frame. ?v=1 (a story visual by id) or ?v=cover.
import { createRoot } from 'react-dom/client';
import { Suspense, lazy } from 'react';
import { almanacVisuals } from './almanacData';
import { AlmanacCoverScene, COVER_SIZE } from './cover/AlmanacCover';
import './almanac.css';

const SCENES: Record<string, () => Promise<{ default: React.ComponentType }>> = {
  '1': () => import('./content-01/MarketFloor'), '2': () => import('./content-02/Politics'), '3': () => import('./content-03/Categories'),
  '5': () => import('./content-05/TransferCrypto'), '6': () => import('./content-06/Leaderboard'),
  '8': () => import('./content-08/Referral'), '9': () => import('./content-09/ProfitChart'), '10': () => import('./content-10/SuperBowl'),
  '11': () => import('./content-11/Notifications'), '12': () => import('./content-12/Profile'), '13': () => import('./content-13/Outcomes'),
};
const id = new URLSearchParams(location.search).get('v') || 'cover';
const root = createRoot(document.getElementById('root')!);
if (id === 'cover') root.render(<div style={{ width: COVER_SIZE[0], height: COVER_SIZE[1] }}><AlmanacCoverScene /></div>);
else {
  const v = almanacVisuals.find((x) => x.id === id)!;
  const Body = lazy(SCENES[id]);
  root.render(<div id="scene" style={{ width: v.width, height: v.height, position: 'relative', overflow: 'hidden', background: v.background }}><Suspense fallback={null}><Body /></Suspense></div>);
}

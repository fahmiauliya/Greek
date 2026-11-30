// Avea's story visuals (fahmi's Portfolio v1.0 381:135117, "Avea · story v2" 404:15727): each one's Figma node, its
// design size (Figma px: the scene is drawn at it and scaled to its slot, the same ratio) and its panel colour.
export type AveaVisual = { id: string; node: string; width: number; height: number; title: string; background: string };
export const aveaVisuals: AveaVisual[] = [
  { id: '1', node: '404:17967', width: 973, height: 622, title: 'Sizing the market: the pitch deck slide', background: '#4139fa' },
  { id: '2', node: '401:181102', width: 919, height: 517, title: 'Building with design partners: the pitch deck slide', background: '#ffffff' },
  { id: '3', node: '404:18540', width: 1320, height: 530, title: 'Three pages of the website', background: '#dcdadb' },
  { id: '5', node: '404:20333', width: 852, height: 524, title: 'One control layer, on the street: the billboard', background: '#1d2a33' },
  { id: '6', node: '404:20336', width: 456, height: 524, title: 'A poster in Avea blue', background: '#4139fa' },
  { id: '8', node: '404:21861', width: 814, height: 540, title: 'Where teams get in touch: the website footer', background: '#dcdadb' },
  { id: '9', node: '404:21263', width: 425, height: 529.7, title: 'A label for every robot', background: '#f1f1f1' },
  { id: '10', node: '404:21357', width: 887.8, height: 529.7, title: 'Teleoperation out of the box: the value section', background: '#f1f1f1' },
  { id: '11', node: '404:20367', width: 814, height: 540, title: 'The foundation of physical AI: the website hero', background: '#dcdadb' },
];
export const aveaProject = { title: 'Avea', category: 'Pitch Deck, Website, VR Design' };

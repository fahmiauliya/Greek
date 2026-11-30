import { Bookmark, Corners, Flash, UpTri, YesNo, useOdds } from '../kit';
import { Banner, NavBar, TabsPill, GridBar, SideMark, LCorners, PAGE } from '../chrome';
import './politics.css';
import art from './art.png';
import fed from './fed.webp';
import musk from './musk.webp';
import democrat from './democrat.webp';
import venezuela from './venezuela.webp';
import maduro from './maduro.webp';
import president from './president.webp';
import ukraine from './ukraine.webp';
import fedchair from './fedchair.webp';

// Visual 02 (Portfolio v1.0 373:57346, 919 × 733): "questions about tomorrow". The Almanac Politics page inset on the
// dark panel with the dithered artwork at half strength: its 1440 px page drawn 860 px wide (0.5972x), the banner
// above it at Visual 01's 0.6194x (892 px, cut at the page's right edge, as in the file). The cards are the kit's
// Home Card; two of them carry the big Yes / No buttons. Built at 1x and scaled; only the odds move.
const K = 860 / PAGE;
const KB = 892 / PAGE;

type Card = { title: string; icon: string; rows?: [string, number, string?][]; big?: [string, string]; chip: string; down?: boolean };
const CARDS: Card[] = [
  { title: 'Fed decision in December?', icon: fed, rows: [['50+ bps decrease', 89], ['25 bps decrease', 11]], chip: '55% up' },
  { title: 'Elon Musk # tweets November 25 - December 2, 2025?', icon: musk, rows: [['200-219', 1, '<1%'], ['220-239', 4]], chip: '20% down', down: true },
  { title: 'Democratic Presidential Nominee 2028', icon: democrat, rows: [['Gavin Newsom', 1, '<1%'], ['Alexandria ocasio', 32]], chip: '48% up' },
  { title: 'US x Venezuela military engagement by...?', icon: venezuela, big: ['Yes-81.6¢', 'No-19.0¢'], chip: '37% up' },
  { title: 'Maduro out by...?', icon: maduro, rows: [['November 30, 2025', 67], ['December 31, 2025', 19]], chip: '22% up' },
  { title: 'Presidential Election Winner 2028', icon: president, rows: [['JD Vance', 29], ['Gavin Newsom', 18]], chip: '30% up' },
  { title: 'Russia x Ukraine ceasefire in 2025?', icon: ukraine, big: ['Yes-10¢', 'No-19.0¢'], chip: '15% up' },
  { title: 'Who will Trump talk to in November?', icon: maduro, rows: [['Nicholas maduro', 100, '100%'], ['December 31, 2025', 1, '<1%']], chip: '5% up' },
  { title: 'Who will Trump nominate as Fed Chair?', icon: fedchair, rows: [['Kevin Hassett', 72], ['christoper waller', 13]], chip: '10% up' },
];

function PoliticsCard({ c, seed }: { c: Card; seed: number }) {
  // fixed labels ("<1%", "100%") stay as they are; the other odds tick
  const odds = useOdds((c.rows || []).map((r) => r[1]), { seed, every: 3000 });
  return (
    <div className="alm-card pl-card">
      <div className="pl-card-head">
        <div className="alm-card-title"><div className="alm-card-icon"><img alt="" src={c.icon} /></div><p>{c.title}</p></div>
        <div className="alm-card-mark"><Bookmark /></div>
      </div>
      {c.rows ? (
        <div className="alm-card-rows">
          {c.rows.map(([v, , label], i) => (
            <div className="alm-card-row" key={i}>
              <span className="v pl-row-v">{v}</span>
              <Flash value={label ? 0 : odds[i]} style={{ font: '400 14px/1.4 var(--alm-mono)', letterSpacing: 0.42, marginRight: 4 }}>{label || `${odds[i]}%`}</Flash>
              <span className="yn"><YesNo kind="yes" /><YesNo kind="no" /></span>
            </div>
          ))}
        </div>
      ) : (
        <div className="pl-big"><div>
          <b className="y">{c.big![0]}<LCorners c="#7ab95b" /></b>
          <b className="n">{c.big![1]}<LCorners c="#ff5751" /></b>
        </div></div>
      )}
      <div className="alm-card-foot">
        <span className="alm-chip"><UpTri color={c.down ? '#c44945' : '#2ba162'} down={c.down} />{c.chip}</span>
        <span className="alm-card-meta"><span>$2.5M Volume</span><span>• End: 02H 15M</span></span>
      </div>
      <Corners />
    </div>
  );
}

export default function Politics() {
  return (
    <div className="alm" style={{ position: 'relative', width: 919, height: 733, overflow: 'hidden', background: '#080808' }}>
      <img alt="" src={art} style={{ position: 'absolute', left: -0.4, top: -260.5, width: 974, height: 1298, opacity: 0.5, objectFit: 'cover' }} />
      <div style={{ position: 'absolute', left: 29, top: 97.75, width: 860, height: 537.5, overflow: 'hidden' }}>
        <div style={{ width: PAGE, transform: `scale(${KB})`, transformOrigin: '0 0' }}><Banner /></div>
        <div style={{ position: 'absolute', left: 0, top: 27.256, width: PAGE, transform: `scale(${K})`, transformOrigin: '0 0' }}>
          <NavBar style={{ height: 70.09 }} />
          <TabsPill active="Politics" style={{ height: 44.09 }} />
          <div className="pl-grid">
            <div className="pl-col">
              <GridBar />
              <div className="pl-list">
                {[0, 1, 2].map((r) => (
                  <div className="pl-row" key={r}>
                    {CARDS.slice(r * 3, r * 3 + 3).map((c, i) => <div className="pl-cell" key={i}><PoliticsCard c={c} seed={r * 3 + i + 2} /></div>)}
                  </div>
                ))}
              </div>
            </div>
            <SideMark />
          </div>
        </div>
      </div>
    </div>
  );
}

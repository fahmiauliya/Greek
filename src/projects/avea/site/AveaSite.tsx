import type { CSSProperties, ReactNode } from 'react';
import '../avea.css';
import heroBg from './hero-bg.webp';
import logoWord from './logo-word.svg';
import logoMark from './logo-mark.svg';
import demoDot from './demo-dot.svg';
import brL from './br-l.svg';
import brR from './br-r.svg';
import vbrL from './vbr-l.svg';
import vbrR from './vbr-r.svg';
import vArrow from './v-arrow.svg';
import illus1 from './illus-1.webp';
import illus2 from './illus-2.webp';
import illus3 from './illus-3.webp';
import news1 from './news-1.webp';
import news2 from './news-2.webp';
import news3 from './news-3.webp';
import newsArrow from './news-arrow.svg';
import subscribe from './subscribe.svg';
import dotBlue from './dot-blue.svg';
import submit from './submit.svg';
import footWord from './foot-word.svg';
import footMark from './foot-mark.svg';
import so1 from './so-1.svg';
import so2 from './so-2.svg';
import so3 from './so-3.svg';

// Avea's website (fahmi's Figma "Website design", as laid in his story frame 381:135117: the page at 700 px wide, 1581.8
// tall): the hero (the operator in the headset among the control panels), the value section ("Teleoperation that works
// out of the box"), the news and the contact footer. One page in code; each story visual shows a window of it.
export const SITE_W = 700;
export const HERO_H = 437.5, VALUE_H = 432.069, NEWS_H = 377.014, CTA_H = 335.208;
export const SITE_H = HERO_H + VALUE_H + NEWS_H + CTA_H;   // 1581.79

const abs = (s: CSSProperties): CSSProperties => ({ position: 'absolute', ...s });
const sans = (size: number, weight = 400, lh: number | string = 1.4): CSSProperties => ({ font: `${weight} ${size}px/${lh} var(--av-sans)` });
// a picture filling a box given by its insets (Figma's absolute inset layers)
export const Fill = ({ src, inset, style }: { src: string; inset: string; style?: CSSProperties }) => (
  <div style={{ position: 'absolute', inset, ...style }}><img alt="" src={src} style={{ display: 'block', width: '100%', height: '100%' }} /></div>
);
// the site's dotted rule (Vector 815: a 0.49 px dot every 4.36 px, 30%)
export const Dots = ({ w, style }: { w: number | string; style?: CSSProperties }) => (
  <svg width={w} height="0.486" style={{ display: 'block', overflow: 'visible', ...style }} aria-hidden="true">
    <line x1="0" y1="0.243" x2="100%" y2="0.243" stroke="#000" strokeOpacity="0.3" strokeWidth="0.486" strokeDasharray="0.485 3.878" />
  </svg>
);

// ---------------------------------------------------------------- the hero
export function Hero({ children }: { children?: ReactNode }) {
  return (
    <section style={{ position: 'relative', width: SITE_W, height: HERO_H, background: '#353535', overflow: 'hidden' }}>
      <img alt="" src={heroBg} className="avs-hero-bg" style={abs({ left: 0, top: 0, width: SITE_W, height: HERO_H })} />
      {children}
      {/* the nav */}
      <div style={abs({ right: 9.72, top: 9.72, display: 'flex', gap: 8.75, alignItems: 'center', padding: '1.944px 1.944px 1.944px 3.889px', borderRadius: 4.861,
        background: '#fff', boxShadow: 'inset 0 0.237px 1.894px rgba(255,255,255,.35)' })}>
        <div style={{ display: 'flex', gap: 5.833, alignItems: 'center', ...sans(5.833, 500), color: '#000' }}>
          {[['1.0', 'Solution'], ['2.0', 'Newsletter'], ['3.0', 'Contact Us']].map(([n, t]) => (
            <div key={n} style={{ display: 'flex', gap: 4.861, height: 13.611, alignItems: 'center', justifyContent: 'center', padding: '3.889px 5.833px' }}>
              <span style={{ width: 9.722, opacity: 0.3, textAlign: 'center', lineHeight: 'normal' }}>{n}</span>
              <span style={{ letterSpacing: 0.1167, whiteSpace: 'nowrap' }}>{t}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 1.944, height: 13.611, alignItems: 'center', justifyContent: 'center', padding: 3.889, borderRadius: 3.889,
          border: '0.486px solid rgba(255,255,255,.12)', background: 'linear-gradient(180deg, #4a42ff 0%, #3c34f8 100%)' }}>
          <img alt="" src={demoDot} style={{ width: 5.833, height: 5.833 }} />
          <span style={{ ...sans(5.833, 500), color: '#fff', letterSpacing: 0.1167, whiteSpace: 'nowrap' }}>Book a Demo</span>
        </div>
      </div>
      {/* the logo */}
      <div style={abs({ left: 9.72, top: 10.69, display: 'flex', gap: 9.722, alignItems: 'center' })}>
        <div style={{ position: 'relative', width: 46.667, height: 15.556 }}>
          <Fill src={logoWord} inset="24.72% 6.13% 23.25% 44.77%" />
          <Fill src={logoMark} inset="8.33% 65.3% 8.33% 6.95%" />
        </div>
        <span style={{ ...sans(4.861), letterSpacing: 0.0972, textTransform: 'uppercase', opacity: 0.5, color: '#000', whiteSpace: 'nowrap' }}>• Neural robotics</span>
      </div>
      {/* the headline */}
      <div className="avs-hero-copy" style={abs({ left: '50%', top: 306.25, width: 226.528, marginLeft: -113.264, display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#fff', textAlign: 'center' })}>
        <div style={{ display: 'flex', gap: 1.944, alignItems: 'center', height: 9.333, marginLeft: -0.46 }}>
          <img alt="" src={brL} style={{ width: 1.719, height: 7.778 }} />
          <span style={{ ...sans(5.833, 400, 1.6), letterSpacing: 0.525, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>One Control Layer</span>
          <img alt="" src={brR} style={{ width: 1.719, height: 7.778 }} />
        </div>
        <p className="av-d" style={{ marginTop: 7.68, fontSize: 23.333, whiteSpace: 'nowrap' }}>The Foundation of <span className="av-b">Physical AI</span></p>
        <p style={{ marginTop: 3.889, ...sans(7.778, 400, 1.6) }}>Avea is powering the next generation of robotics, enabling teams to leverage scalable data infrastructure for physical AI, without sacrificing speed or performance.</p>
      </div>
      <i style={abs({ left: 0, bottom: 0, width: SITE_W, height: 11.667, background: '#fff' })} />
    </section>
  );
}

// ---------------------------------------------------------------- the value section
const CARDS = [
  { n: '(01)', img: illus1, t: 'Boost Operator Efficiency', d: 'Reduce operator errors and increase productivity through an intuitive control', lw: 43.75, vw: 38.889,
    rows: [['p95 Latency', '< 50 ms'], ['Jitter', '< 50 ms'], ['Packet Loss', '< 0.3%'], ['Failover Time', '< 200 ms']] },
  { n: '(02)', img: illus2, t: 'Extensible Base Platform', d: 'Out of the box connectivity to new robots, peripherals, or custom teleop solutions', lw: 48.611, vw: 38.889,
    rows: [['Fast onboarding', '<48 hrs'], ['Protocol bridge', '4+ protocols'], ['Driver library', '40+ drivers'], ['Hot-swap plugins', '0 downtime']] },
  { n: '(03)', img: illus3, t: 'Built for Scale', d: 'Scale your teleoperation efforts effortlessly, whether local or remote.', lw: 48.611, vw: 53.472,
    rows: [['Fleet size', '10 → 1,000 robots'], ['Concurrent ops', '1,000+ sessions'], ['Uptime', '99.95% SLA'], ['Autoscale', '<60 s capacity add']] },
];
// `stage`: each card's index for a staggered entrance (the scene's CSS reads --i)
export function Value() {
  const small = (o: number): CSSProperties => ({ ...sans(5.833), letterSpacing: 0.1167, color: '#000', opacity: o });
  return (
    <section style={{ position: 'relative', width: SITE_W, height: VALUE_H, background: '#fff', padding: '43.75px 9.722px' }}>
      <div style={{ position: 'relative', height: 66.111 }}>
        <div style={abs({ left: 5.83, top: 0, display: 'flex', gap: 1.944, alignItems: 'center' })}>
          <img alt="" src={vbrL} style={{ width: 1.348, height: 6.098 }} />
          <span style={{ ...sans(4.861, 400, 1.6), letterSpacing: 0.4375, textTransform: 'uppercase', color: '#000', whiteSpace: 'nowrap' }}>Unified Control</span>
          <img alt="" src={vbrR} style={{ width: 1.348, height: 6.098 }} />
        </div>
        <img alt="" src={vArrow} style={abs({ left: 5.83, top: 47.64, width: 7.778, height: 7.778 })} />
        <p className="av-d" style={abs({ left: 229.44, top: 21, width: 157.986, fontSize: 19.444, color: '#000', transform: 'translateY(-50%)' })}><span className="av-b">Teleoperation</span> that works out of the box</p>
        <p style={abs({ left: 229.44, top: 46.67, width: 152.639, ...sans(6.806), color: '#000', opacity: 0.7 })}>Avea is powering the next generation of robotics, enabling teams to leverage scalable data </p>
        {[['NeuralOps', 479.8], ['TeleopScale', 562.44], ['FleetScale', 652.85]].map(([t, x]) => (
          <span key={t} style={abs({ left: x as number, top: 0, ...sans(5.833), color: '#000', opacity: 0.5, whiteSpace: 'nowrap' })}>{t}</span>
        ))}
      </div>
      <Dots w={680.556} style={{ marginTop: 31.111 }} />
      <div style={{ display: 'flex', gap: 7.778, marginTop: 11.667 }}>
        {CARDS.map((c, i) => (
          <div key={i} className="avs-card" style={{ flex: '1 0 0', minWidth: 1, display: 'flex', flexDirection: 'column', gap: 3.889, '--i': i } as CSSProperties}>
            <div style={{ position: 'relative', height: 153.125, borderRadius: 3.889, background: '#f7f7f7' }}>
              <img alt="" className="avs-illus" src={c.img} style={abs({ left: 30, top: 16, width: 162, height: 98 })} />
              <span style={abs({ left: 5.83, top: 5.83, ...sans(6.806), letterSpacing: 0.1361, color: '#000', opacity: 0.44 })}>{c.n}</span>
              <div style={abs({ left: 5.833, right: 5.833, bottom: 5.833, color: '#000', opacity: 0.8 })}>
                <p style={{ ...sans(6.806), letterSpacing: 0.1361, opacity: 0.55, height: 9.722, whiteSpace: 'nowrap', marginBottom: 1.95 }}>{c.t}</p>
                <p style={{ ...sans(6.806), letterSpacing: 0.1361, width: '80.79%' }}>{c.d}</p>
              </div>
            </div>
            <div>
              {c.rows.map(([l, v], j) => (
                <div key={j}>
                  {j > 0 && <Dots w="100%" />}
                  <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '5.833px 0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', width: 109.699 }}>
                      <i style={{ width: 5.833, height: 5.833, position: 'relative' }}><b style={abs({ left: 2.431, top: 2.674, width: 0.972, height: 0.972, borderRadius: '50%', background: 'rgba(0,0,0,.3)' })} /></i>
                      <span style={{ ...small(0.3), width: c.lw }}>{l}</span>
                    </div>
                    <span className="avs-num" style={{ ...small(0.7), width: c.vw, textAlign: 'right', whiteSpace: 'nowrap' }}>{v}</span>
                    <span style={abs({ left: 'calc(50% - 0.97px)', top: 5.83, ...small(0.2) })}>/</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- the news
const NEWS = [
  { date: '[12.05.25]', img: news1, iw: 230.417, ih: 164.792, dx: -0.24, t: 'When “More Data” Isn’t Enough: The Quality Crisis in Robotics', tags: ['Future', 'Robot', 'Teleoperation', 'Industry'] },
  { date: '[02.11.25]', img: news2, iw: 166.777, ih: 249.861, dx: -0.73, t: 'The Unscalable Reality of Teleoperation', tags: ['Innovations', 'Automated', 'Technology'] },
  { date: '[30.12.25]', img: news3, iw: 243.542, ih: 162.361, dx: -0.49, t: 'Repairing starships mid-battle', tags: ['Next Generation', 'Mechanical', 'Virtual'] },
];
export function News() {
  return (
    <section style={{ position: 'relative', width: SITE_W, height: NEWS_H, background: '#fff', padding: '43.75px 0', display: 'flex', flexDirection: 'column', gap: 19.444 }}>
      <div style={{ position: 'relative', height: 46.667 }}>
        <p className="av-d" style={abs({ left: 9.72, top: 0, width: 248.403, fontSize: 19.444, lineHeight: 1.2, letterSpacing: 0.3889, color: '#000' })}>
          Catch Up on What’s<br />New Across <span className="av-b">Product</span> and <span className="av-b">Research</span></p>
        <div style={abs({ right: 10.21, top: 0, display: 'flex', gap: 4.861, alignItems: 'flex-start' })}>
          <span style={{ width: 9.722, height: 9.722, display: 'grid', placeItems: 'center' }}><img alt="" src={dotBlue} style={{ width: 4.861, height: 4.861 }} /></span>
          <span style={{ ...sans(6.806), textTransform: 'uppercase', color: '#000', whiteSpace: 'nowrap' }}>product updates and research</span>
        </div>
      </div>
      <div style={{ padding: '0 9.722px', display: 'flex', gap: 9.722 }}>
        <div style={{ position: 'relative', width: 162.847, height: 182.292, overflow: 'hidden', flex: 'none' }}>
          {[['Impact', 14.1], ['Results', 87.99], ['Highlights', 162.36]].map(([t, b]) => (
            <span key={t} style={abs({ left: 0, bottom: b as number, transform: 'translateY(100%)', ...sans(5.833), color: '#000', opacity: 0.5, whiteSpace: 'nowrap' })}>{t}</span>
          ))}
          <Dots w={221.667} style={{ position: 'absolute', left: 0, top: 34.03 }} />
          <Dots w={221.667} style={{ position: 'absolute', left: 0, top: 108.4 }} />
          <Dots w={221.667} style={{ position: 'absolute', left: 0, bottom: 0 }} />
        </div>
        {NEWS.map((n, i) => (
          <div key={i} className="avs-news" style={{ flex: '1 0 0', minWidth: 1, borderTop: '0.486px solid rgba(0,0,0,.1)', '--i': i } as CSSProperties}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5.833px 0' }}>
              <span style={{ ...sans(5.833), color: '#000', opacity: 0.5 }}>{n.date}</span>
              <img alt="" src={newsArrow} style={{ width: 7.778, height: 7.778 }} />
            </div>
            <div style={{ position: 'relative', height: 162.361, overflow: 'hidden', borderRadius: 3.889, background: '#fff' }}>
              <img alt="" src={n.img} style={abs({ left: `calc(50% + ${n.dx}px)`, top: 0, width: n.iw, height: n.ih, transform: 'translateX(-50%)', objectFit: 'cover' })} />
              <div style={abs({ left: 0, top: 0, width: 161.875, padding: 9.722, background: 'linear-gradient(#000, rgba(0,0,0,0))' })}>
                <p style={{ ...sans(7.778, 500), color: '#fff', width: 144.861 }}>{n.t}</p>
              </div>
              <div style={abs({ left: 0, bottom: 0, width: 165.764, padding: 9.722, background: 'linear-gradient(rgba(0,0,0,0), #000)', display: 'flex', gap: 1.944 })}>
                {n.tags.map((t) => <span key={t} style={{ padding: '0.972px 4.861px', borderRadius: 1.944, background: 'rgba(255,255,255,.3)', ...sans(5.833), color: '#fff', textTransform: 'lowercase', whiteSpace: 'nowrap' }}>{t}</span>)}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ paddingLeft: 182.292, display: 'flex', gap: 1.944, alignItems: 'center', opacity: 0.8, marginTop: -3.89 }}>
        <span style={{ ...sans(6.806, 500), color: '#000', opacity: 0.7, whiteSpace: 'nowrap' }}>Get more insights and updates</span>
        <span style={{ ...sans(6.806, 500), color: 'var(--av-blue)', whiteSpace: 'nowrap' }}>Subscribe Now</span>
        <img alt="" src={subscribe} style={{ width: 7.778, height: 7.778 }} />
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- the contact footer
const field: CSSProperties = { flex: '1 0 0', minWidth: 1, display: 'flex', flexDirection: 'column', gap: 7.292, padding: '5.833px 0',
  borderTop: '0.486px solid rgba(255,255,255,.1)', borderBottom: '0.486px solid rgba(255,255,255,.1)' };
export function Cta({ typed }: { typed?: { name?: string; email?: string; message?: string } }) {
  const val = (v: string | undefined, ph: string) => <p className="avs-field" style={{ ...sans(9.722), opacity: v ? 0.9 : 0.3, whiteSpace: 'nowrap' }}>{v || ph}</p>;
  return (
    <section style={{ position: 'relative', width: SITE_W, height: CTA_H, background: '#0b0b0b', padding: '23.333px 29.167px', display: 'flex', flexDirection: 'column', gap: 7.292, color: '#fff' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 19.444 }}>
        <div style={{ display: 'flex', gap: 19.444, alignItems: 'flex-start' }}>
          <p className="av-d" style={{ flex: '1 0 0', fontSize: 19.444, lineHeight: 1.2 }}>Bring Us Your Teleop Puzzle,<br />We’ll Connect the Pieces</p>
          <div style={{ display: 'flex', gap: 4.861, alignItems: 'flex-start' }}>
            <span style={{ width: 9.722, height: 9.722, display: 'grid', placeItems: 'center' }}><img alt="" src={dotBlue} style={{ width: 4.861, height: 4.861 }} /></span>
            <span style={{ ...sans(6.806), textTransform: 'uppercase', whiteSpace: 'nowrap' }}>Route the Work</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9.722 }}>
          <div style={{ display: 'flex', gap: 9.722, alignItems: 'flex-end' }}>
            <div style={{ flex: '1 0 0', display: 'flex', gap: 9.722 }}>
              <div style={field}><p style={{ ...sans(6.806), opacity: 0.5 }}>Name</p>{val(typed?.name, 'John Doe')}</div>
              <div style={field}><p style={{ ...sans(6.806), opacity: 0.5 }}>Email</p>{val(typed?.email, 'John@doe.com')}</div>
            </div>
            <div style={{ ...field, flex: 'none', width: 396.667 }}><p style={{ ...sans(6.806), opacity: 0.5 }}>Message</p>{val(typed?.message, 'Enter Your message here')}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p style={{ ...sans(6.806), opacity: 0.5 }}>Submission confirms your agreement to the <u>terms and conditions</u></p>
            <div className="avs-submit" style={{ width: 60.278, display: 'flex', gap: 1.944, alignItems: 'center', justifyContent: 'center', padding: '3.889px 7.778px', borderRadius: 2.917,
              background: 'linear-gradient(#4a42ff, #3c34f8)', boxShadow: '0 0.486px 0.486px rgba(0,0,0,.1), 0 0.972px 0.486px rgba(0,0,0,.1)' }}>
              <span style={{ ...sans(6.806, 500), letterSpacing: 0.1361, textShadow: '0 0.972px 3.889px rgba(0,0,0,.25)' }}>Submit</span>
              <img alt="" src={submit} style={{ width: 7.778, height: 7.778 }} />
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flex: '1 0 0' }}>
        <div style={{ position: 'relative', width: 397.639, height: 145.347, opacity: 0.3 }}>
          <Fill src={footWord} inset="24.72% 4.68% 23.25% 41.48%" />
          <Fill src={footMark} inset="8.33% 69.56% 8.33% 0" />
        </div>
        <div style={{ alignSelf: 'stretch', width: 223.125, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1.944, fontWeight: 300 }}>
            <p style={{ ...sans(5.833, 300), opacity: 0.3 }}>ABOUT</p>
            <p style={{ ...sans(6.806, 300), width: 151.667 }}>Avea is the neural engine and data layer for real-world robotics plug-and-play teleoperation, scaled Physical AI</p>
          </div>
          <div style={{ display: 'flex', gap: 21.389, alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ ...sans(5.833, 300), opacity: 0.3, whiteSpace: 'nowrap' }}>© 2025 Avea Robotics Platforms, Inc. All rights reserved</p>
            <div style={{ display: 'flex', gap: 9.722, padding: 5.833 }}>
              {[so1, so2, so3].map((s, i) => <img key={i} alt="" src={s} style={{ width: 9.722, height: 9.722 }} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// the whole page, top to bottom
export function Page({ heroChildren, typed }: { heroChildren?: ReactNode; typed?: { name?: string; email?: string; message?: string } }) {
  return (
    <div style={{ width: SITE_W, height: SITE_H, background: '#fff' }}>
      <Hero>{heroChildren}</Hero><Value /><News /><Cta typed={typed} />
    </div>
  );
}

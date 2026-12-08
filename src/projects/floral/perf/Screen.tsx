import type { ComponentType, SVGProps } from 'react';
import { Flower } from './flower/Flower';
import { PromoArt } from './promo';
import { DATES, DAYS, GaugeSvg, HOVER_DAY, INVOLVED, LineChartSvg, RESOLVED, SEGMENTS, SegmentedBar, trendOf, xAt } from './charts';
import { BASE, figures } from './live';
import { IconArrowUpRight, IconCalendar, IconChartTitle, IconChat, IconChevronDown, IconExpand, IconGlobe, IconInv, IconInvolvementTitle, IconKpiInvolvement, IconKpiResolution, IconKpiResolved, IconKpiResponse, IconMail, IconNot, IconNotInvolvedTitle, IconPerformance, IconPlus, IconTableTitle, IconWhatsApp } from './icons';
import { Chevron, IconAnalyze, IconDeploy, IconSetting, IconTest, IconTrain, RailBottom1, RailBottom2, RailDivider, RailIcon5, RailIcon6, RailIcon7, RailLogomark, RailNotification, RailSparkleSearch } from './railIcons';
import companyIcon from './company-icon-423.webp';
import './perf.css';

/*
 * Figma 595:1515: the app window of the Floral Dashboard, now showing the Performance page, drawn at 0.629× on a
 * light stage. Every size and offset is Figma's; the rail, sidebar and cards are its auto-layout stacks, so flex
 * does the placing. Every live figure is a `data-live` display fed from one state (live.ts) by motion/driver.ts.
 */
// The company tile (Figma 609:3012 "Inner Main"): its deep-red rim, Figma's radial gradient kept as the SVG fill it
// exported, over #261f29, under the artwork itself, Figma's raster "image 2278" (the isometric mark on the glow).
const TILE_FILL = `url("data:image/svg+xml;utf8,<svg viewBox='0 0 10.062 10.062' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='1'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(-1.2726e-15 1.4849 -0.80545 -1.098e-15 5.0311 -1.118)'><stop stop-color='rgba(0,0,0,0)' offset='0.7073'/><stop stop-color='rgba(71,13,0,0.5)' offset='0.80263'/><stop stop-color='rgba(106,19,0,0.75)' offset='0.8503'/><stop stop-color='rgba(141,26,0,1)' offset='0.89796'/></radialGradient></defs></svg>"), linear-gradient(90deg, #261f29 0%, #261f29 100%)`;

type Icon = ComponentType<SVGProps<SVGSVGElement>>;
const fmt = (v: number) => Number(v.toFixed(3));
const FIGURES = figures(BASE);
/** A live figure: the driver turns its text into rolling digit cells. */
const Live = ({ k }: { k: string }) => <span className="roll num" data-live={k}>{FIGURES[k]}</span>;

const Row = ({ icon: Icon, label }: { icon?: Icon; label: string }) =>
  <div className="pfd-row"><div className="pfd-sb-menu">
    <div className={`pfd-sb-icon${Icon ? ' pfd-sb-icon-dim' : ''}`}>{Icon && <Icon />}</div>
    <div className="pfd-sb-label"><p>{label}</p></div>
    <div className="pfd-sb-slot" />
  </div></div>;

const RailCell = ({ icon: Icon, round }: { icon: Icon; round?: boolean }) =>
  <div className={`pfd-rail-cell${round ? ' pfd-rail-cell-round' : ''}`}><div className="pfd-rail-frame"><Icon /></div></div>;

const KPIS = [
  { title: 'Involvement rate', icon: IconKpiInvolvement, value: 'involvementRate', delta: '+4.2 pts', sub: <><Live k="involved" /> of 1,877 conversations</> },
  { title: 'Resolution rate', icon: IconKpiResolution, value: 'resolutionRate', delta: '+2.8 pts', sub: <><Live k="resolved" /> of <Live k="involved" /> involved</> },
  { title: 'Resolved conversations', icon: IconKpiResolved, value: 'resolved', delta: '+12.4%', sub: <>vs. previous 28 days</> },
  { title: 'Avg. first response', icon: IconKpiResponse, value: 'response', delta: '−3s', sub: <>vs. previous 28 days</> },
];
const CHANNELS = { mail: { color: '#fa500f', icon: IconMail }, chat: { color: '#2582d3', icon: IconChat }, whatsapp: { color: '#25d366', icon: IconWhatsApp } } as const;
const TABLE = [
  { channel: 'mail', name: 'Email', first: '17s' }, { channel: 'chat', name: 'Live chat', first: '6s' }, { channel: 'whatsapp', name: 'WhatsApp', first: '9s' },
  { channel: 'num', name: 'Facebook', first: '11s' }, { channel: 'num', name: 'Instagram', first: '14s' },
] as const;
const NOT_INVOLVED = [
  { channel: 'mail', name: 'Email', change: '−12%', error: false }, { channel: 'chat', name: 'Live chat', change: '+4%', error: true },
  { channel: 'whatsapp', name: 'WhatsApp', change: '−25%', error: false }, { channel: 'whatsapp', name: 'Instagram', change: '+9%', error: true },
] as const;

const Channel = ({ channel }: { channel: keyof typeof CHANNELS | 'num' }) => {
  if (channel === 'num') return <span className="pfd-ch pfd-ch-num">1</span>;
  const { color, icon: Glyph } = CHANNELS[channel];
  return <span className="pfd-ch" style={{ '--ch': color } as React.CSSProperties}><Glyph /></span>;
};
const Badge = ({ text, error }: { text: string; error?: boolean }) => <span className={`pfd-badge num${error ? ' pfd-badge-error' : ''}`}>{text}</span>;

export function Screen() {
  const trendInv = trendOf(INVOLVED, HOVER_DAY), trendRes = trendOf(RESOLVED, HOVER_DAY);
  return <div className="pfd-screen" aria-label="Company XYZ dashboard, Performance page"><div className="pfd-screen-clip">
    <i className="pfd-glow" aria-hidden="true" />
    <div className="pfd-panel">
      <nav className="pfd-sidebar" aria-label="Sidebar">
        <div className="pfd-sb-head"><div className="pfd-sb-head-inner"><div className="pfd-sb-menu pfd-sb-menu-head">
          <div className="pfd-tile" style={{ backgroundImage: TILE_FILL }} aria-hidden="true"><img className="pfd-tile-art" src={companyIcon} alt="" width="423" height="423" /></div>
          <div className="pfd-sb-label pfd-sb-label-company"><p>Company XYZ</p></div>
          <div className="pfd-sb-slot"><Chevron /></div>
        </div></div></div>
        <div className="pfd-nav">
          <div className="pfd-nav-items">
            <div className="pfd-group">
              <Row icon={IconAnalyze} label="Analyze" />
              <div className="pfd-row"><div className="pfd-sb-menu pfd-sb-menu-sub"><div className="pfd-sb-icon" /><div className="pfd-pill" aria-current="page"><p>Performance</p></div></div></div>
              <Row label="Ai Insight" /><Row label="Conversation" /><Row label="Backlocg" />
              <i className="pfd-tree-line" aria-hidden="true" /><i className="pfd-tree-indicator" aria-hidden="true" />
            </div>
            <Row icon={IconTrain} label="Train" /><Row icon={IconTest} label="Test" /><Row icon={IconDeploy} label="Deploy" /><Row icon={IconSetting} label="Setting" />
          </div>
          <div className="pfd-promo-wrap"><div className="pfd-promo">
            <PromoArt />
            <div className="pfd-promo-body">
              <div className="pfd-promo-text"><p className="pfd-promo-title">New: AI Insights</p><p className="pfd-promo-desc">See why conversations go<br />unresolved, all in one place.</p></div>
              <div className="pfd-promo-button">Try it now</div>
            </div>
          </div></div>
        </div>
      </nav>
      <div className="pfd-space"><div className="pfd-content">
        <header className="pfd-header">
          <div className="pfd-title-row"><IconPerformance className="pfd-icon" /><p>Performance</p></div>
          <div className="pfd-desc"><p className="pfd-desc-text">View key performance metrics for your AI agent. To customize these charts, visit Reports.</p><p className="pfd-desc-link">Go to Reports</p></div>
        </header>
        <div className="pfd-filter">
          <div className="pfd-filter-left">
            <div className="pfd-chip"><IconCalendar className="pfd-icon" /><p>Sep 4, 2025 – Oct 1, 2025</p></div>
            <div className="pfd-addfilter"><IconPlus className="pfd-icon" /><p>Add filter</p></div>
          </div>
          <div className="pfd-tz"><IconGlobe className="pfd-icon" /><p>Los Angeles time (GMT-7)</p><IconChevronDown className="pfd-icon" /></div>
        </div>
        <div className="pfd-cards">
          <div className="pfd-kpis">{KPIS.map(k => <div key={k.title} className="pfd-kpi"><div className="pfd-kpi-inner">
            <div className="pfd-kpi-head"><p className="pfd-kpi-title">{k.title}</p><k.icon className="pfd-icon" /></div>
            <div className="pfd-kpi-block">
              <div className="pfd-value-row"><p className="pfd-kpi-value"><Live k={k.value} /></p><Badge text={k.delta} /></div>
              <p className="pfd-kpi-sub num">{k.sub}</p>
            </div>
          </div></div>)}</div>
          <div className="pfd-row1">
            <section className="pfd-card pfd-card-chart" aria-label="Involved and resolved conversations over time, Sep 4 to Oct 1, 2025">
              <div className="pfd-chart-head">
                <div className="pfd-card-title"><IconChartTitle className="pfd-icon" /><p>Involved and resolved conversations over time</p></div>
                <div className="pfd-legend"><span className="pfd-legend-item"><i className="pfd-legend-dot" style={{ background: '#fa500f' }} />Involved</span><span className="pfd-legend-item"><i className="pfd-legend-dot" style={{ background: '#44403b' }} />Resolved</span></div>
              </div>
              <LineChartSvg />
              {[['0', 179.23], ['20', 142.13], ['40', 105.02], ['60', 67.92], ['80', 30.82]].map(([label, top]) => <span key={label} className="pfd-ylabel num" style={{ top: Number(top) }}>{label}</span>)}
              {DAYS.map((day, i) => <span key={day} className={`pfd-xlabel num${i === 0 ? '' : i === 9 ? ' pfd-xlabel-end' : ' pfd-xlabel-mid'}${i === HOVER_DAY ? ' is-active' : ''}`} data-day={i} style={{ left: fmt(xAt(i)) }}>{day}</span>)}
              <div className="pfd-tooltip" style={{ left: fmt(xAt(HOVER_DAY) + 9) }} role="status" aria-live="off">
                <p className="pfd-tt-date">{DATES[HOVER_DAY]}</p>
                <div className="pfd-tt-rows">
                  <div className="pfd-tt-row"><span className="pfd-tt-left"><i className="pfd-tt-dot" style={{ '--dot': '#fa500f' } as React.CSSProperties} /><b className="pfd-tt-val num" data-series="inv">{INVOLVED[HOVER_DAY]}</b></span><span className="pfd-tt-trend num" data-series="inv" style={{ color: '#fa500f' }}><IconArrowUpRight /><span>{trendInv.toFixed(1)}%</span></span></div>
                  <div className="pfd-tt-row"><span className="pfd-tt-left pfd-tt-left-res"><i className="pfd-tt-dot" style={{ '--dot': '#44403b' } as React.CSSProperties} /><b className="pfd-tt-val num" data-series="res">{RESOLVED[HOVER_DAY]}</b></span><span className="pfd-tt-trend num" data-series="res" style={{ color: '#44403b' }}><IconArrowUpRight /><span>{trendRes.toFixed(1)}%</span></span></div>
                </div>
              </div>
            </section>
            <section className="pfd-card pfd-card-ni" aria-label="Not involved conversations: 593 of 1,877">
              <div className="pfd-card-head"><div className="pfd-card-title"><IconNotInvolvedTitle className="pfd-icon" /><p>Not involved conversations</p></div></div>
              <div className="pfd-seg-block">
                <div className="pfd-total num"><span><b><Live k="notInvolved" /></b>of 1,877 conversations</span><span><Live k="notInvolvedPct" /> </span></div>
                <div className="pfd-bar-block">
                  <SegmentedBar values={BASE.segments} />
                  <div className="pfd-ni-legend">{SEGMENTS.map(s => <span key={s.name} className="pfd-ni-legend-item"><i className="pfd-ni-legend-dot" style={{ background: s.color }} /><span>{s.name}</span></span>)}</div>
                </div>
              </div>
              <div className="pfd-mini-table">
                <div className="pfd-thead"><span className="pfd-col-channel">Channel</span><span className="pfd-col">Count</span><span className="pfd-col">Change</span></div>
                {NOT_INVOLVED.map((row, i) => <div key={row.name} className="pfd-trow">
                  <span className="pfd-col-channel"><Channel channel={row.channel} /><span className="pfd-tname">{row.name}</span></span>
                  <span className="pfd-col pfd-tnum"><Live k={`channel${i}`} /></span>
                  <span className="pfd-col"><Badge text={row.change} error={row.error} /></span>
                </div>)}
              </div>
              <i className="pfd-fade-card" aria-hidden="true" />
            </section>
          </div>
          <div className="pfd-row2">
            <section className="pfd-card pfd-card-table" aria-label="Involved conversations by channel">
              <div className="pfd-card-head">
                <div className="pfd-card-title"><IconTableTitle className="pfd-icon" /><p>Involved conversations by channel</p></div>
                <div className="pfd-switcher"><span className="pfd-switch pfd-switch-on"><p>Day</p></span><span className="pfd-switch"><p>Week</p></span><span className="pfd-switch"><p>Month</p></span></div>
              </div>
              <div className="pfd-table">
                <div className="pfd-thead"><span className="pfd-col-channel">Channel</span><span className="pfd-col">Conversations</span><span className="pfd-col">Resolved</span><span className="pfd-col">Resolution</span><span className="pfd-col">First response</span><span className="pfd-col">Status</span></div>
                {TABLE.map((row, i) => <div key={row.name} className="pfd-trow">
                  <span className="pfd-col-channel"><Channel channel={row.channel} /><span className="pfd-tname">{row.name}</span></span>
                  <span className="pfd-col pfd-tnum"><Live k={`row${i}.conv`} /></span><span className="pfd-col pfd-tnum"><Live k={`row${i}.res`} /></span><span className="pfd-col pfd-tnum"><Live k={`row${i}.rate`} /></span><span className="pfd-col pfd-tnum num">{row.first}</span>
                  <span className="pfd-col"><span className="pfd-status"><span className="pfd-status-dot"><i /></span>Live</span></span>
                </div>)}
              </div>
            </section>
            <section className="pfd-card pfd-card-inv" aria-label="Involved vs. not involved: 1,284 involved, 593 not involved, 68.4% involvement">
              <div className="pfd-card-head">
                <div className="pfd-card-title"><IconInvolvementTitle className="pfd-icon" /><p>Involved vs. not involved</p></div>
                <div className="pfd-chip" style={{ padding: '3.773px' }}><p>View report</p></div>
              </div>
              <div className="pfd-gauge-body">
                <div className="pfd-tiles">
                  <div className="pfd-tile-card"><div className="pfd-tile-inner">
                    <div className="pfd-tile-label"><IconInv className="pfd-icon" /><p>INVOLVED</p><IconExpand className="pfd-tile-expand" /></div>
                    <div className="pfd-tile-value-row"><p className="pfd-tile-value"><Live k="involved" /></p><Badge text="+4.2 pts" /></div>
                  </div></div>
                  <div className="pfd-tile-card"><div className="pfd-tile-inner">
                    <div className="pfd-tile-label"><IconNot className="pfd-icon" /><p>NOT INVOLVED</p><IconExpand className="pfd-tile-expand" /></div>
                    <div className="pfd-tile-value-row"><p className="pfd-tile-value"><Live k="notInvolved" /></p><Badge text="31.6%" /></div>
                  </div></div>
                </div>
                <div className="pfd-gauge" aria-hidden="true"><div className="pfd-gauge-arc">
                  <GaugeSvg />
                  <p className="pfd-gauge-value"><Live k="involvementRate" /></p>
                  <p className="pfd-gauge-sub"><span>Involvement </span><b><Live k="gaugeSub" /></b></p>
                </div></div>
              </div>
            </section>
          </div>
        </div>
      </div><i className="pfd-fade" aria-hidden="true" /></div>
    </div>
    <div className="pfd-rail" aria-label="Main bar">
      <div className="pfd-rail-top">
        <div className="pfd-rail-cell"><div className="pfd-rail-frame"><RailLogomark className="pfd-rail-logomark" /></div></div>
        <RailCell icon={RailSparkleSearch} />
        <div className="pfd-rail-divider"><RailDivider /></div>
        <div className="pfd-rail-cell"><div className="pfd-rail-frame"><RailNotification className="pfd-rail-notification" /></div></div>
        <div className="pfd-rail-cell pfd-rail-active"><div className="pfd-rail-frame"><div className="flower-icon" style={{ '--icon-scale': 10.062 / 442.986 } as React.CSSProperties}><Flower label="Agent working" /></div></div></div>
        <RailCell icon={RailIcon5} /><RailCell icon={RailIcon6} /><RailCell icon={RailIcon7} />
      </div>
      <div className="pfd-rail-bottom"><RailCell icon={RailBottom1} round /><RailCell icon={RailBottom2} round /></div>
    </div>
  </div></div>;
}

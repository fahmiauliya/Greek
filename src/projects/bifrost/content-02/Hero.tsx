import { useRef, type CSSProperties } from 'react';
import { useNearView } from '@shared/motion/useNearView';
import { createOutlined } from '@shared/outlined/Outlined';
import HeroBackground from '../hero-background/HeroBackground';
import frame from './frame.webp';
import { GLYPHS, TEXT } from './glyphs';
import '../labFrame.css';

// Bifrost motion 02, the hero (Figma Portfolio-2026, frame 225:112005, 698 × 557, with Hero
// 213:84659 drawn inside its box, 588.53 × 372.76), in code: Motion Lab's bifrost-content/motion-02
// and its frame image. The hero's background was a Rive file (Hero-bg-home.riv, "Line Wind
// Loop"); it is ../hero-background here, without the Rive player, paused while the motion is far
// away.
// Text is outlines (./glyphs), so no font loads; the lab's uppercase is written out.
const T = createOutlined(GLYPHS, TEXT);
const MONO = "'Geist Mono', ui-monospace, monospace";
const SANS = "Geist, 'DM Sans', Arial, sans-serif";
const HAIRLINE = 0.49;
const MINT = '#33c19e';

const LOGO_SVG = `<svg width="37.3" height="8.82812" viewBox="0 0 37.3 8.82812" fill="none" xmlns="http://www.w3.org/2000/svg"> <g id="Group 1171275634"> <path id="Union" d="M12.6672 0.753526C13.3841 0.753526 13.9393 0.91876 14.3322 1.24962C14.7318 1.58037 14.9317 2.01113 14.9318 2.54161C14.9318 2.9413 14.828 3.27575 14.6213 3.54454C14.4214 3.80647 14.1697 3.99285 13.8664 4.10313C14.149 4.19273 14.394 4.32727 14.6008 4.50646C14.8076 4.68567 14.9699 4.89606 15.0871 5.13731C15.2042 5.37852 15.2629 5.64764 15.2629 5.94396C15.2629 6.32987 15.1726 6.67778 14.9934 6.9879C14.821 7.29805 14.5626 7.54307 14.218 7.72228C13.8734 7.90137 13.4427 7.99081 12.926 7.99083H10.051V0.753526H12.6672ZM17.1213 7.99083H16.0256L16.0139 2.82091H17.1106L17.1213 7.99083ZM20.6379 1.70274H20.3342C20.0834 1.70278 19.9056 1.75409 19.801 1.85704C19.6964 1.95325 19.6438 2.1185 19.6438 2.35216V2.83653H20.7531V3.7545H19.6438V7.99083H18.5354V3.7545H17.8449V2.83653H18.5354V2.34142C18.5354 1.78501 18.6783 1.38658 18.9641 1.1461C19.25 0.89872 19.6475 0.775033 20.1565 0.77501H20.6379V1.70274ZM24.3635 3.96935H24.0637C23.5743 3.96935 23.2083 4.09617 22.967 4.35118C22.7258 4.59933 22.6057 4.98265 22.6057 5.49962V7.99083H21.509V2.94493H22.5637L22.5949 3.81407C22.7672 3.50396 23.0018 3.26275 23.2981 3.09044C23.6013 2.91122 23.9568 2.82091 24.3635 2.82091V3.96935ZM26.9465 2.82091C27.4173 2.82094 27.8426 2.92407 28.2219 3.1295C28.6011 3.33496 28.9051 3.62994 29.134 4.01427C29.3629 4.39866 29.4777 4.85929 29.4777 5.3961C29.4777 5.89968 29.366 6.34694 29.1438 6.7379C28.928 7.12886 28.6272 7.43737 28.2414 7.66271C27.8557 7.88137 27.4109 7.99077 26.9074 7.99083C26.4367 7.99083 26.0113 7.88852 25.632 7.68321C25.2593 7.47114 24.9618 7.16893 24.7395 6.77794C24.5236 6.3869 24.4152 5.92633 24.4152 5.3961C24.4153 4.86591 24.5269 4.40843 24.7492 4.02403C24.9781 3.63978 25.2821 3.34467 25.6613 3.13927C26.0472 2.92725 26.4757 2.82091 26.9465 2.82091ZM31.6526 2.82091C32.1876 2.82091 32.6337 2.95743 32.9904 3.22911C33.3472 3.49421 33.5455 3.88502 33.5852 4.40196H32.5744C32.548 4.17003 32.4493 3.99077 32.2776 3.86485C32.1124 3.73893 31.8973 3.67638 31.633 3.67638C31.3887 3.6764 31.1902 3.7264 31.0383 3.82579C30.8867 3.91853 30.8108 4.06068 30.8108 4.25255C30.8108 4.38494 30.8635 4.49771 30.969 4.59044C31.0746 4.67653 31.2102 4.74957 31.3752 4.80919C31.5469 4.86218 31.7255 4.91223 31.9104 4.9586C32.2473 5.03151 32.5485 5.12111 32.8127 5.22716C33.0768 5.33317 33.288 5.48234 33.4465 5.67442C33.6051 5.86663 33.6879 6.1323 33.6945 6.47032C33.6945 6.77498 33.6084 7.04317 33.4367 7.27501C33.2716 7.50035 33.0438 7.67643 32.7531 7.80235C32.4691 7.92828 32.1417 7.99083 31.7717 7.99083C31.3888 7.9908 31.0388 7.92498 30.7219 7.79259C30.4048 7.65341 30.1466 7.45752 29.9485 7.20567C29.7503 6.95386 29.6348 6.65886 29.6018 6.32091H30.6623C30.7086 6.55928 30.8306 6.75449 31.0285 6.90685C31.2267 7.05925 31.4745 7.1363 31.7717 7.13634C32.0359 7.13634 32.2511 7.08003 32.4162 6.96739C32.5814 6.84809 32.6633 6.69183 32.6633 6.49962C32.6633 6.33396 32.6076 6.2047 32.4953 6.11192C32.3897 6.01917 32.251 5.94619 32.0793 5.89317C31.9143 5.84018 31.7324 5.79425 31.5344 5.7545C31.2306 5.68162 30.9429 5.59195 30.6721 5.48595C30.4078 5.3799 30.1927 5.23403 30.0276 5.04845C29.8624 4.86287 29.7805 4.61386 29.7805 4.30235C29.7805 3.9976 29.8593 3.73585 30.0178 3.5172C30.1829 3.29192 30.4077 3.11989 30.6916 3.0006C30.9756 2.88135 31.296 2.82096 31.6526 2.82091ZM35.9973 2.82188H37.3V3.74181H35.9973V6.39903C35.9973 6.66083 36.0559 6.83677 36.1731 6.92638C36.2902 7.01594 36.473 7.06012 36.7209 7.06017H37.3V7.99083H36.4934C35.9835 7.99076 35.5903 7.86683 35.3147 7.61876C35.0392 7.37061 34.9016 6.96394 34.9016 6.39903V3.74181H34.1262V2.82188H34.9016V1.62169H35.9973V2.82188ZM26.927 3.73595C26.6196 3.73595 26.3544 3.80889 26.132 3.9547C25.9162 4.10051 25.7498 4.29953 25.632 4.55138C25.5209 4.79657 25.4651 5.07804 25.4651 5.3961C25.4651 5.76063 25.5305 6.06905 25.6613 6.32091C25.7986 6.57256 25.9782 6.76142 26.2004 6.88731C26.4228 7.01324 26.6621 7.07677 26.9172 7.07677C27.2047 7.07671 27.4597 7.00363 27.6818 6.85802C27.9107 6.71222 28.0911 6.51316 28.2219 6.26134C28.3527 6.00288 28.4182 5.71106 28.4182 5.38634C28.4182 5.05495 28.3527 4.76633 28.2219 4.5211C28.0976 4.26927 27.9237 4.07748 27.7014 3.94493C27.4791 3.80583 27.2211 3.736 26.927 3.73595ZM11.1477 7.06017H12.7297C13.1914 7.06012 13.5432 6.96021 13.7844 6.76036C14.0323 6.56046 14.1565 6.25671 14.1565 5.85021C14.1564 5.43687 14.0247 5.1301 13.7629 4.93028C13.501 4.73057 13.1492 4.63048 12.7082 4.63048H11.1477V7.06017ZM11.1477 3.72032H12.5842C12.9909 3.72032 13.2983 3.63098 13.5051 3.45177C13.7117 3.27257 13.8147 3.02073 13.8147 2.69688C13.8146 2.37306 13.7118 2.12116 13.5051 1.942C13.3052 1.76286 12.988 1.67349 12.5539 1.67345H11.1477V3.72032ZM16.5735 0.731065C16.7801 0.731126 16.9523 0.800299 17.0901 0.938096C17.2346 1.07583 17.3067 1.2443 17.3068 1.44396C17.3068 1.65067 17.2347 1.82658 17.0901 1.9713C16.9523 2.1091 16.7801 2.17827 16.5735 2.17833C16.3736 2.17833 16.2006 2.10916 16.0559 1.9713C15.9182 1.82662 15.8498 1.65057 15.8498 1.44396C15.8499 1.24441 15.9183 1.07579 16.0559 0.938096C16.2006 0.800237 16.3736 0.731065 16.5735 0.731065Z" fill="black"/> <path id="Union_2" d="M5.29688 8.82812H0V7.0625H5.29688V8.82812ZM7.0625 7.0625H5.29688V5.29688H7.0625V7.0625ZM3.53125 5.29688H1.76562V3.53125H3.53125V5.29688ZM7.0625 3.53125H5.29688V1.76562H7.0625V3.53125ZM5.29688 1.76562H0V0H5.29688V1.76562Z" fill="#33C19E"/> </g> </svg>`;
const DISCORD_SVG = `<svg width="6.86618" height="6.86618" viewBox="0 0 6.86618 6.86618" fill="none" xmlns="http://www.w3.org/2000/svg"> <g id="Frame" clip-path="url(#clip0_0_37)"> <g id="Vector"> </g> <path id="Vector_2" d="M2.46584 4.07651C2.64359 4.07651 2.78769 3.93241 2.78769 3.75466C2.78769 3.5769 2.64359 3.43281 2.46584 3.43281C2.28808 3.43281 2.14398 3.5769 2.14398 3.75466C2.14398 3.93241 2.28808 4.07651 2.46584 4.07651Z" fill="black"/> <path id="Vector_3" d="M4.39695 4.07651C4.5747 4.07651 4.7188 3.93241 4.7188 3.75466C4.7188 3.5769 4.5747 3.43281 4.39695 3.43281C4.21919 3.43281 4.0751 3.5769 4.0751 3.75466C4.0751 3.93241 4.21919 4.07651 4.39695 4.07651Z" fill="black"/> <path id="Vector_4" d="M4.11449 1.97637L4.24859 1.44988C4.26198 1.3969 4.29485 1.35092 4.34063 1.3211C4.38641 1.29128 4.44175 1.2798 4.49561 1.28895L5.46224 1.44827C5.50399 1.45505 5.54285 1.47389 5.57402 1.50249C5.60519 1.53109 5.62731 1.56818 5.63765 1.60919L6.42968 4.73036C6.44178 4.77942 6.43617 4.83118 6.41384 4.87652C6.39152 4.92186 6.35391 4.95786 6.30764 4.97818L4.51063 5.77477C4.48336 5.78715 4.45384 5.79379 4.4239 5.79429C4.39396 5.79478 4.36423 5.78912 4.33657 5.77765C4.30891 5.76618 4.28389 5.74916 4.26309 5.72762C4.24228 5.70609 4.22611 5.6805 4.2156 5.65246L3.94176 4.90979" stroke="black" stroke-width="0.429136" stroke-linecap="round" stroke-linejoin="round"/> <path id="Vector_5" d="M2.7504 1.97637L2.6163 1.44988C2.6029 1.3969 2.57004 1.35092 2.52426 1.3211C2.47848 1.29128 2.42314 1.2798 2.36928 1.28895L1.40265 1.44827C1.36089 1.45505 1.32204 1.47389 1.29087 1.50249C1.2597 1.53109 1.23758 1.56818 1.22724 1.60919L0.435211 4.72982C0.423111 4.77889 0.428718 4.83065 0.451042 4.87598C0.473367 4.92132 0.510978 4.95732 0.557246 4.97765L2.35426 5.77423C2.38152 5.78661 2.41104 5.79325 2.44099 5.79375C2.47093 5.79424 2.50065 5.78858 2.52832 5.77712C2.55598 5.76565 2.58099 5.74862 2.6018 5.72708C2.62261 5.70555 2.63877 5.67997 2.64929 5.65193L2.92313 4.90979" stroke="black" stroke-width="0.429136" stroke-linecap="round" stroke-linejoin="round"/> <path id="Vector_6" d="M2.14398 2.10032C2.56347 1.98585 2.99657 1.92891 3.43139 1.93108C3.86621 1.92891 4.29931 1.98585 4.7188 2.10032" stroke="black" stroke-width="0.429136" stroke-linecap="round" stroke-linejoin="round"/> <path id="Vector_7" d="M4.7188 4.76562C4.29931 4.88009 3.86621 4.93703 3.43139 4.93486C2.99657 4.93703 2.56347 4.88009 2.14398 4.76562" stroke="black" stroke-width="0.429136" stroke-linecap="round" stroke-linejoin="round"/> </g> <defs> <clipPath id="clip0_0_37"> <rect width="6.86618" height="6.86618" fill="white"/> </clipPath> </defs> </svg>`;
const GITHUB_SVG = `<svg width="6.86618" height="6.86618" viewBox="0 0 6.86618 6.86618" fill="none" xmlns="http://www.w3.org/2000/svg"> <g id="Frame" clip-path="url(#clip0_0_13)"> <g id="Vector"> </g> <path id="Vector_2" d="M3.21291 1.50169C3.08678 1.30431 2.91297 1.14188 2.70751 1.02938C2.50206 0.916875 2.27158 0.857933 2.03734 0.857988C1.93315 1.03813 1.87065 1.23934 1.85445 1.44681C1.83826 1.65429 1.86876 1.86276 1.94374 2.05689C1.79696 2.27304 1.71753 2.52784 1.71549 2.7891V3.00367C1.71549 3.34511 1.85113 3.67257 2.09256 3.91401C2.334 4.15544 2.66146 4.29108 3.0029 4.29108H4.29031C4.63175 4.29108 4.95921 4.15544 5.20064 3.91401C5.44208 3.67257 5.57772 3.34511 5.57772 3.00367V2.7891C5.57568 2.52784 5.49625 2.27304 5.34947 2.05689C5.42444 1.86276 5.45495 1.65429 5.43875 1.44681C5.42255 1.23934 5.36006 1.03813 5.25587 0.857988C5.02163 0.857933 4.79115 0.916875 4.58569 1.02938C4.38024 1.14188 4.20643 1.30431 4.0803 1.50169H3.21291Z" stroke="black" stroke-width="0.429136" stroke-linecap="round" stroke-linejoin="round"/> <path id="Vector_3" d="M2.7914 6.22229V5.14945C2.7914 4.92182 2.88182 4.70352 3.04278 4.54256C3.20374 4.3816 3.42204 4.29118 3.64967 4.29118C3.8773 4.29118 4.0956 4.3816 4.25656 4.54256C4.41752 4.70352 4.50794 4.92182 4.50794 5.14945V6.22229" stroke="black" stroke-width="0.429136" stroke-linecap="round" stroke-linejoin="round"/> <path id="Vector_4" d="M2.7914 5.57868H1.93312C1.70549 5.57868 1.48719 5.48826 1.32623 5.3273C1.16527 5.16634 1.07485 4.94804 1.07485 4.72041C1.07485 4.49278 0.984425 4.27447 0.823468 4.11352C0.66251 3.95256 0.444205 3.86213 0.216577 3.86213" stroke="black" stroke-width="0.429136" stroke-linecap="round" stroke-linejoin="round"/> </g> <defs> <clipPath id="clip0_0_13"> <rect width="6.86618" height="6.86618" fill="white"/> </clipPath> </defs> </svg>`;

const text = (font: string, size: number, tracking: number, color: string, weight = 400): CSSProperties => ({
  fontFamily: font,
  fontSize: size,
  letterSpacing: tracking,
  lineHeight: 1.4,
  color,
  fontWeight: weight,
  whiteSpace: 'nowrap',
});

// L-shaped corner ticks, as drawn on Figma's buttons and terminal card.
function Corners({ color, arm = 1.962, offset = 0 }: { color: string; arm?: number; offset?: number }) {
  const corners: Array<[string, string]> = [['top', 'left'], ['top', 'right'], ['bottom', 'left'], ['bottom', 'right']];
  return <>{corners.map(([vertical, horizontal]) => (
    <span key={`${vertical}${horizontal}`} style={{
      position: 'absolute',
      [vertical]: -offset,
      [horizontal]: -offset,
      width: arm,
      height: arm,
      [vertical === 'top' ? 'borderTop' : 'borderBottom']: `${HAIRLINE}px solid ${color}`,
      [horizontal === 'left' ? 'borderLeft' : 'borderRight']: `${HAIRLINE}px solid ${color}`,
      pointerEvents: 'none',
    } as CSSProperties} />
  ))}</>;
}

function Icon({ markup, size }: { markup: string; size: number }) {
  return <span style={{ display: 'block', width: size, height: size, lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: markup }} />;
}

const mintButton: CSSProperties = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1.962,
  background: MINT,
  border: `${HAIRLINE}px solid rgba(255,255,255,0.6)`,
  boxShadow: '0 0.981px 0.981px rgba(0,0,0,0.08), 0 0 2.943px rgba(72,213,151,0.4), inset 0 -0.981px 0 rgba(0,0,0,0.12), inset 0.981px 0.981px 0 rgba(255,255,255,0.3)',
  boxSizing: 'border-box',
};

function Nav() {
  return <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '9.809px 15.694px', background: '#f9f9f9', boxSizing: 'border-box' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 15.694 }}>
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 49.044, height: 13.732 }}>
        <span style={{ display: 'block', width: 37.3, height: 8.828, lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: LOGO_SVG }} />
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 15.694 }}>
        {['PERFORMANCE', 'FEATURES', 'OSS/ENTERPRISE', 'DOCS'].map(item => (
          <T key={item} k={`nav:${item}`} style={text(MONO, 6.866, 0.2746, '#8f8f8f', 500)}>{item}</T>
        ))}
      </div>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 3.924 }}>
      {[{ label: 'DISCORD', markup: DISCORD_SVG }, { label: 'GITHUB', markup: GITHUB_SVG }].map(item => (
        <span key={item.label} style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.962, padding: '1.962px 5.885px' }}>
          <Corners color="#e0e0e0" />
          <Icon markup={item.markup} size={6.866} />
          <T k={`link:${item.label}`} style={{ ...text(MONO, 6.866, 0.2746, '#292929', 600), filter: 'drop-shadow(0 0 0.49px rgba(0,0,0,0.12))' }}>{item.label}</T>
        </span>
      ))}
      <span style={{ ...mintButton, width: 59.834, height: 13.732, padding: '1.962px 5.885px' }}>
        <Corners color="#7f7f7f" />
        <T k="nav:demo" style={{ ...text(MONO, 6.866, 0.2746, '#fff', 600), filter: 'drop-shadow(0 0 0.49px rgba(0,0,0,0.12))' }}>BOOK A DEMO</T>
      </span>
    </div>
  </div>;
}

function Terminal() {
  return <div style={{ position: 'relative', width: '100%', padding: 3.924, background: 'repeating-linear-gradient(45deg, #ededed 0 0.49px, rgba(255,255,255,0.8) 0.49px 2.4px)', border: `${HAIRLINE}px solid #fff`, boxSizing: 'border-box' }}>
    <Corners color="#d5d5d5" arm={2.943} offset={HAIRLINE} />
    <div style={{ padding: 0.49, background: '#dedede', border: `${HAIRLINE}px solid #eee`, boxShadow: '0 0 3.924px 0.49px rgba(0,0,0,0.04)', boxSizing: 'border-box' }}>
      <div style={{ height: 51.987, background: '#fff', overflow: 'hidden', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 3.924, borderBottom: `${HAIRLINE}px solid #eee` }}>
          <T k="term:title" style={{ ...text(MONO, 4.904, 0.1962, '#b8b8b8'), lineHeight: '7.357px' }}>TERMINAL</T>
          <T k="term:status" style={{ ...text(MONO, 4.904, 0.1962, '#d6d6d6'), lineHeight: '7.357px' }}>RESPONSE UPDATED</T>
        </div>
        <div style={{ display: 'flex', gap: 1.962, padding: '3.924px 3.924px 1.962px' }}>
          <T k="term:comment" style={{ ...text(MONO, 4.904, 0.1962, '#177b62'), lineHeight: '7.357px' }}>/*</T>
          <T k="term:start" style={{ ...text(MONO, 4.904, 0.1962, '#177b62'), lineHeight: '7.357px' }}>START IN 30 SEC...</T>
        </div>
        <div style={{ display: 'flex', gap: 1.962, padding: '0 3.924px 3.924px' }}>
          <T k="term:prompt" style={{ ...text(MONO, 4.904, 0.1962, MINT), lineHeight: '7.357px' }}>$</T>
          <T k="term:command" style={{ ...text(MONO, 4.904, 0.1962, '#000'), lineHeight: '7.357px' }}>NPX @MAXIMHQ/BIFROST</T>
        </div>
      </div>
    </div>
  </div>;
}

const stats = [
  { label: '$LATENCY', value: '42 MS' },
  { label: '$THROUGHPUT', value: '1,300 REQ/S' },
  { label: '$MEMORY', value: '3.1 GB' },
];

function HeroContent({ live }: { live: boolean }) {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#f9f9f9' }}>
      <Nav />
      <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 19.618, padding: '49.044px 0', overflow: 'hidden', boxSizing: 'border-box' }}>
        {/* Where the Rive canvas was: the hero body below the nav, its box raised 40px. */}
        <HeroBackground live={live} style={{ inset: 0, top: -40, width: '100%', height: '100%' }} />
        <div style={{ position: 'absolute', left: 191.77, top: 133.24, width: 8.338, height: HAIRLINE, background: '#dadada' }} />
        <div style={{ position: 'absolute', left: 196.67, top: 136.67, width: 8.338, height: HAIRLINE, background: '#dadada' }} />

        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 15.694, width: 215.794 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5.885 }}>
            <T k="eyebrow" style={{ ...text(MONO, 5.885, 0.2354, '#177b62', 500), lineHeight: '7.357px' }}>[ WE’RE OPEN SOURCE ]</T>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3.924, textAlign: 'center' }}>
              <T k="title" style={{ ...text(SANS, 17.656, -0.3531, 'rgba(0,0,0,0.95)', 500), width: 201.081, margin: 0, lineHeight: 1.2, whiteSpace: 'normal' }}>
                The fastest LLM<br />Gateway in the <span style={{ fontFamily: MONO, fontWeight: 500 }}>market</span>
              </T>
              <T k="lede" style={{ ...text(SANS, 7.847, 0, '#525252'), margin: 0 }}>50x faster than LiteLLM with enterprise-grade reliability.</T>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3.924 }}>
            <span style={{ ...mintButton, padding: '3.433px 6.866px' }}>
              <Corners color="#177b62" />
              <T k="demo" style={{ ...text(MONO, 6.866, 0.2746, '#fff', 600), filter: 'drop-shadow(0 0 0.981px rgba(0,0,0,0.12))' }}>BOOK A DEMO</T>
            </span>
            <span style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.962, padding: '3.433px 6.866px', background: '#fafafa', border: `${HAIRLINE}px solid #e0e0e0`, boxSizing: 'border-box' }}>
              <Corners color="#7f7f7f" offset={HAIRLINE} />
              <T k="start" style={{ ...text(MONO, 6.866, 0.2746, '#292929', 600), filter: 'drop-shadow(0 0 0.49px rgba(0,0,0,0.12))' }}>GET STARTED</T>
            </span>
          </div>
          <Terminal />
        </div>

        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4.904, width: 588.04 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4.414 }}>
            {['[', 'OUR NUMBERS AT A GLANCE', ']'].map((part, index) => (
              <T key={index} k={`glance:${index}`} style={{ ...text(MONO, 4.904, 0.1962, '#041c15'), lineHeight: '7.357px' }}>{part}</T>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', padding: '0 207.947px', borderTop: `${HAIRLINE}px solid rgba(0,0,0,0.1)`, borderBottom: `${HAIRLINE}px solid rgba(0,0,0,0.1)`, boxSizing: 'border-box' }}>
            {stats.map((stat, index) => (
              <div key={stat.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.962, width: 57.382, padding: '5.885px 7.847px', borderLeft: `${HAIRLINE}px solid #e2e2e2`, borderRight: index === stats.length - 1 ? `${HAIRLINE}px solid #e2e2e2` : undefined, boxSizing: 'border-box' }}>
                <T k={`stat:${stat.label}`} style={text(MONO, 4.904, 0.1962, '#041c15')}>{stat.label}</T>
                <T k={`value:${stat.label}`} style={{ ...text(MONO, 5.885, 0.3531, '#177b62', 500) }}>{stat.value}</T>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The motion's frame (698 × 557): its image, and the hero in its content box. */
export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const live = useNearView(ref, false, 'focus');
  return (
    <div ref={ref} className="bifrost-lab-frame" style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#00281e' }}>
      <img src={frame} alt="" decoding="async" style={{ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%' }} />
      <div style={{ position: 'absolute', left: 55, top: 91.63, width: 588.53, height: 372.76 }}>
        <HeroContent live={live} />
      </div>
    </div>
  );
}

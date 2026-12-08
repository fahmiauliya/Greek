import type { CSSProperties } from 'react';
import toile from './assets/toile.webp';
import paper from './assets/paper.webp';
import bust from './assets/ovid-bust.webp';
import cartouche from './assets/cartouche.svg';
import innerLine from './assets/inner-line.svg';
import innerLineMask from './assets/inner-line-mask.svg';
import fleuron from './assets/fleuron.svg';
import { IconArrowUp, IconClose, IconMore, Marker, StepIcon } from './icons';
import { Cursor, cursorKind, cursorPosition, pressAmount } from './Cursor';
import { Goo } from './Goo';
import { CARD, LAUNCHER } from './layout';
import { cardMorph, cardTransform, type MorphCurves } from './morph';
import { QUESTION, T, TYPE_TIMES, clamp01, ease, enter, lerp, prog, typedCount } from './timeline';

const ANSWER_TEXT = 'Our interviews moved from strict scripts to making things together with participants. Here is how it changed:';
const ANSWER_WORDS = ANSWER_TEXT.split(' ');

const VERSIONS = [
  { meta: 'I · 2019', title: 'Script-led interviews', desc: 'A fixed guide of 40 questions.', descStyle: 'tight' },
  { meta: 'II · 2022', title: 'Guided conversation', desc: 'Open prompts, a shorter guide.', descStyle: 'inter' },
  { meta: 'III · 2025', title: 'Co-created sessions', desc: 'Participants sketch ideas with us.', descStyle: 'inter', current: true },
] as const;

const STEPS = [
  { text: 'Found 14 interview studies, 2019–2026', at: T.step1, done: T.step1Done },
  { text: 'Compared 3 versions of the method', at: T.step2, done: T.step2Done },
  { text: 'Writing how it changed, and why', at: T.step3, done: Infinity },
];

const CHIPS = ['Trace a method', 'What changed?', 'Plan a study'];

const mix = (a: number[], b: number[], p: number) => a.map((v, i) => Math.round(lerp(v, b[i], p))).join(',');

export function OvidMotion({ t, showCursor = true, curves }: { t: number; showCursor?: boolean; curves?: MorphCurves }) {
  /* ---------- open / collapse ---------- */
  const morph = cardMorph(t, curves);
  const contentFade = morph.contentOpacity;
  const cardOpen = t >= T.open + 0.32 && t < T.collapse;

  /* ---------- launcher ---------- */
  const launcherShown = morph.launcherOpacity;
  const launcherHover = prog(t, T.toLauncher + 0.65, 0.18) * (1 - prog(t, T.open, 0.1));
  const press = pressAmount(t);
  const nearLauncher = t < T.open + 0.1;
  const launcherScale = morph.launcherScale * (1 + 0.05 * launcherHover) * (nearLauncher ? 1 - press * 0.06 : 1);

  /* ---------- input + typing ---------- */
  const typed = typedCount(t);
  const typedText = QUESTION.slice(0, typed);
  const focused = t >= T.clickInput && t < T.clickSend + 0.05;
  const thinking = t >= T.clickSend + 0.05 && t < T.answer;
  const answering = t >= T.answer;
  const lastKey = typed > 0 ? TYPE_TIMES[typed - 1] : T.clickInput;
  const caretOn = focused && (t - lastKey < 0.45 || Math.floor((t - lastKey) / 0.53) % 2 === 1);
  const dark = t < T.typeStart ? 0 : prog(t, T.typeStart, 0.18);
  const stopP = prog(t, T.clickSend + 0.05, 0.16) * (1 - prog(t, T.answer, 0.16));
  const followBg = prog(t, T.answer, 0.3);
  // Typing / filled state: no fill, 10% black hairline. Fades in on the input click, out on send.
  const typingLook = prog(t, T.clickInput, 0.15) * (1 - prog(t, T.clickSend + 0.05, 0.15));
  const sendPress = t > T.toSend && t < T.clickSend + 0.3 ? press : 0;
  const sendHover = prog(t, T.toSend + 0.38, 0.12) * (1 - prog(t, T.clickSend + 0.15, 0.12));
  const closeHover = prog(t, T.toClose + 0.6, 0.14) * (1 - prog(t, T.collapse, 0.1));
  const closePress = t > T.toClose ? press : 0;

  const phEmpty = typed === 0 && t < T.clickSend ? 1 : 0;
  const phThinking = prog(t, T.clickSend + 0.1, 0.22) * (1 - prog(t, T.answer, 0.12));
  const phFollow = prog(t, T.answer + 0.14, 0.26);

  /* ---------- welcome ---------- */
  const welcomeOut = ease.outCubic(prog(t, T.welcomeOut, 0.24));
  const out = (s: { opacity: number; transform: string }, dy = -6): CSSProperties => ({
    opacity: s.opacity * (1 - welcomeOut),
    transform: `${s.transform} translateY(${welcomeOut * dy}px)`,
  });

  /* ---------- conversation ---------- */
  const bubble = prog(t, T.bubbleIn, 0.48);
  const bubbleE = ease.outQuart(bubble);
  const thinkingFade = 1 - ease.outCubic(prog(t, T.answer, 0.16));
  const spin = (t * 90) % 360;
  const shimmer = ((t * 0.75) % 1) * 100;
  const A = T.answer;
  const lineP = ease.inOutCubic(prog(t, A + 0.78, 0.6));

  const kindState = { launcherVisible: launcherShown > 0.5, cardOpen, thinking, sendActive: dark > 0.5 && !thinking };
  const cursorKindNow = cursorKind(t, cursorPosition(t), kindState);

  return (
    <div className="scene">
      <img className="toile" src={toile} alt="" />
      <div className="panel" />
      <img className="paper" src={paper} alt="" />

      {/* Liquid silhouette while the card opens / collapses */}
      <Goo m={morph} />

      {/* Collapsed launcher */}
      <button
        className="launcher"
        tabIndex={-1}
        style={{
          left: LAUNCHER.cx - LAUNCHER.r,
          top: LAUNCHER.cy - LAUNCHER.r,
          opacity: launcherShown,
          transform: `scale(${launcherScale})`,
        }}
      >
        <img src={bust} alt="" />
      </button>

      {/* Chat widget — Ovid */}
      <section
        className="card"
        style={{
          left: CARD.x,
          top: CARD.y,
          opacity: morph.cardOpacity,
          visibility: morph.cardOpacity > 0 ? 'visible' : 'hidden',
          transform: cardTransform(morph),
          transformOrigin: '50% 50%',
        }}
      >
        <img className="cartouche" src={cartouche} alt="" />
        <img className="inner-line" src={innerLine} alt="" />
        <img className="inner-line" src={innerLineMask} alt="" />

        <div className="card-content" style={{ opacity: contentFade }}>
          <header className="header" style={enter(t, T.contentIn, 0.4, 4)}>
            <div className="agent">
              <div className="avatar"><img src={bust} alt="" /></div>
              <p className="name">Ovid</p>
            </div>
            <div className="actions">
              <span className="icon-btn"><IconMore /></span>
              <span
                className="icon-btn"
                style={{
                  opacity: 0.5 + 0.5 * closeHover,
                  background: `rgba(44,71,99,${0.08 * closeHover})`,
                  transform: `scale(${1 - closePress * 0.08})`,
                }}
              >
                <IconClose />
              </span>
            </div>
          </header>

          {/* Empty state */}
          <div className="welcome">
            <img className="fleuron" src={fleuron} alt="" style={out(enter(t, T.contentIn + 0.1))} />
            <div className="welcome-text">
              <div className="headline" style={out(enter(t, T.contentIn + 0.17))}>
                <p>Every method has a past.</p>
                <p>Ask me how ours evolved.</p>
              </div>
              <p className="subline" style={out(enter(t, T.contentIn + 0.25))}>{'  See what changed, and why.'}</p>
            </div>
          </div>

          {/* Conversation */}
          <div className="conversation">
            <div className="msg-user" style={{ opacity: clamp01(bubble * 2.2), transform: `translateY(${(1 - bubbleE) * 16}px) scale(${lerp(0.94, 1, bubbleE)})` }}>
              <div className="bubble">{QUESTION}</div>
            </div>

            <div className="msg-ovid" style={enter(t, T.ovidIn, 0.4, 6)}>
              <div className="msg-content">
                {/* Thinking */}
                <div className="thinking" style={{ opacity: thinkingFade }}>
                  <p className="consulting" style={{ backgroundPosition: `${100 - shimmer}% 0` }}>Consulting the archive…</p>
                  <div className="steps">
                    {STEPS.map((s) => {
                      const d = ease.outCubic(prog(t, s.done, 0.42));
                      return (
                        <div className="step" key={s.text} style={enter(t, s.at, 0.34, 5)}>
                          <StepIcon done={d} spin={d > 0 ? 0 : spin} />
                          <p style={{ opacity: lerp(0.4, 1, d) }}>{s.text}</p>
                        </div>
                      );
                    })}
                  </div>
                  <div className="skeleton" style={enter(t, T.skeleton, 0.4, 4)}>
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="line" style={{ backgroundPosition: `${shimmer * 3 - i * 30}% 0` }} />
                    ))}
                  </div>
                </div>

                {/* Answer */}
                <div className="answer">
                  <p className="answer-text">
                    {ANSWER_WORDS.map((w, i) => (
                      <span key={i} style={{ opacity: ease.outCubic(prog(t, A + 0.2 + i * 0.026, 0.2)) }}>
                        {w}{i < ANSWER_WORDS.length - 1 ? ' ' : ''}
                      </span>
                    ))}
                  </p>
                  <div className="timeline" style={enter(t, A + 0.48, 0.45, 8)}>
                    <div className="timeline-line" style={{ height: 137 * lineP }} />
                    <div className="title-row" style={enter(t, A + 0.54, 0.35, 3)}>
                      <p className="title">Interview method</p>
                      <p className="count">3 versions</p>
                    </div>
                    <div className="versions">
                      {VERSIONS.map((v, i) => {
                        const at = A + 0.75 + i * 0.28;
                        const pop = ease.outBack(prog(t, at, 0.36), 2);
                        // "Current" pill: fades in and slides 4px from the left, no overshoot.
                        const badge = ease.outCubic(prog(t, A + 1.42, 0.3));
                        return (
                          <div className="version" key={v.meta}>
                            <div className="marker" style={{ transform: `scale(${pop})`, opacity: clamp01(pop * 3) }}>
                              <Marker current={'current' in v} />
                            </div>
                            <div className="version-text" style={enter(t, at + 0.05, 0.36, 4)}>
                              <div className="meta">
                                <p>{v.meta}</p>
                                {'current' in v && (
                                  <span className="badge" style={{ opacity: badge, transform: `translateX(${(1 - badge) * -4}px) scale(${0.92 + 0.08 * badge})`, transformOrigin: 'left center' }}>Current</span>
                                )}
                              </div>
                              <p className="v-title">{v.title}</p>
                              <p className={v.descStyle === 'tight' ? 'v-desc' : 'v-desc v-desc-inter'}>{v.desc}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <p className="source" style={enter(t, A + 1.55, 0.4, 4)}>Based on 14 studies · Field notes 2019–2026</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="chips">
            {CHIPS.map((c, i) => (
              <span className="chip" key={c} style={out(enter(t, T.contentIn + 0.3 + i * 0.05, 0.38, 5), 4)}>{c}</span>
            ))}
          </div>

          <div className="input" style={{ ...enter(t, T.contentIn + 0.34, 0.4, 5), background: `rgba(${mix([238, 239, 239], [245, 245, 245], followBg)},${1 - typingLook})`,
            boxShadow: `inset 0 0 0 1px rgba(0,0,0,${0.1 * typingLook}), 0 0 0.629px rgba(0,0,0,${0.2 * (1 - typingLook)}), 0 0.629px 1.258px rgba(0,0,0,${0.06 * (1 - typingLook)})`,
          }}>
            <div className="field">
              <p className="ph ph-tight" style={{ opacity: 0.5 * phEmpty }}>How did your interview method evolve?</p>
              <p className="ph ph-tight" style={{ opacity: 0.5 * phThinking }}>Ovid is thinking…</p>
              <p className="ph ph-inter" style={{ opacity: phFollow }}>Ask a follow-up…</p>
              <p className="typed">
                {typedText}
                <span className="caret" style={{ opacity: caretOn ? 1 : 0 }} />
              </p>
            </div>
            <div
              className="send"
              style={{
                opacity: lerp(0.2, 1, dark),
                transform: `scale(${(1 + sendHover * 0.04) * (1 - sendPress * 0.08)})`,
                ['--base' as string]: `rgb(${mix([88, 113, 140], [54, 70, 86], dark)})`,
              }}
            >
              <span className="send-icon" style={{ opacity: 1 - stopP, transform: `scale(${1 - stopP * 0.4})` }}><IconArrowUp /></span>
              <span className="stop-icon" style={{ opacity: stopP, transform: `scale(${0.6 + stopP * 0.4})` }} />
            </div>
          </div>
        </div>
      </section>

      {showCursor && <Cursor t={t} kind={cursorKindNow} />}
    </div>
  );
}

import React from "react";
import { C, FONT } from "../brand/tokens";
import { EASE } from "../brand/easing";
import { ramp } from "../lib/anim";

export type Seg = { t: string; hl?: boolean; color?: string };
export type Line = Seg[];

type Props = {
  lines: Line[];
  size: number;
  color?: string;
  rotate?: number;
  align?: "left" | "center" | "right";
  shadow?: boolean;
  lineGap?: number;
  style?: React.CSSProperties;
  /** Animation: local frame. Omit for a static (fully revealed) headline, e.g. styleframes. */
  frame?: number;
  start?: number;
  stagger?: number; // frames between words
  wordDur?: number;
  /** 0..1 exit progress: words drop out in order. */
  out?: number;
};

// Heavy italic headline with red highlight bars (V12 treatment).
// Reveal is WORD BY WORD through a mask (never character by character — that is reserved for the search bar).
export const Headline: React.FC<Props> = ({ lines, size, color = C.white, rotate = -4, align = "left", shadow, lineGap = 0.06, style, frame, start = 0, stagger = 5, wordDur = 22, out = 0 }) => {
  const textShadow = shadow ? "0 6px 28px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.35)" : undefined;
  let wordIndex = 0;
  const animated = frame !== undefined;
  const wordP = (i: number) => (animated ? ramp(frame!, start + i * stagger, start + i * stagger + wordDur, EASE.enter) : 1);

  // Each word sits in a mask; inner span rises from below. Padding keeps italic overhang/descenders unclipped.
  const Word: React.FC<{ text: string; p: number; color?: string; ts?: string }> = ({ text, p, color: c, ts }) => (
    <span style={{ display: "inline-block", overflow: "hidden", padding: "0.12em 0.12em 0.16em 0.04em", margin: "-0.12em -0.12em -0.16em -0.04em", verticalAlign: "baseline" }}>
      <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 130 + out * -130}%) skewY(${(1 - p) * 6}deg)`, opacity: Math.min(1, p * 4) * (1 - Math.max(0, out * 4 - 3)), color: c, textShadow: ts, whiteSpace: "pre" }}>{text}</span>
    </span>
  );

  const words = (t: string) => t.split(/(\s+)/).filter((w) => w.length > 0);

  return (
    <div
      style={{
        fontFamily: FONT.display, fontStyle: "italic", fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: "-0.025em", color,
        transform: `rotate(${rotate}deg)`,
        transformOrigin: align === "right" ? "100% 50%" : align === "center" ? "50% 50%" : "0% 50%",
        display: "flex", flexDirection: "column",
        alignItems: align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center",
        gap: size * lineGap, ...style,
      }}
    >
      {lines.map((line, i) => (
        <div key={i} style={{ display: "flex", alignItems: "baseline", whiteSpace: "pre" }}>
          {line.map((s, j) => {
            if (s.hl) {
              const ws = words(s.t);
              const first = wordIndex;
              wordIndex += ws.filter((w) => w.trim()).length;
              // bar leads the word by a few frames
              const barP = animated ? ramp(frame!, start + first * stagger - 4, start + first * stagger + 16, EASE.snap) : 1;
              const barOut = out > 0 ? out : 0;
              return (
                <span key={j} style={{ position: "relative", display: "inline-block", padding: "0 0.2em 0 0.14em", margin: "0 0.06em", color: C.white }}>
                  <span
                    style={{
                      position: "absolute", left: 0, right: 0, top: "8%", bottom: "-4%",
                      background: `linear-gradient(180deg, #D81C1E 0%, ${C.red} 55%, ${C.redDeep} 100%)`,
                      transform: `skewX(-10deg) scaleX(${barP * (1 - barOut)})`,
                      transformOrigin: barOut > 0 ? "100% 50%" : "0% 50%",
                      borderRadius: size * 0.06, boxShadow: "0 10px 30px rgba(166,19,21,0.35)",
                    }}
                  />
                  <span style={{ position: "relative" }}>
                    {(() => { let k = first; return ws.map((w, n) => (w.trim() ? <Word key={n} text={w} p={wordP(k++)} ts="0 2px 0 rgba(120,10,12,0.35)" /> : <span key={n}>{w}</span>)); })()}
                  </span>
                </span>
              );
            }
            return (
              <span key={j}>
                {words(s.t).map((w, n) => (w.trim() ? <Word key={n} text={w} p={wordP(wordIndex++)} color={s.color ?? color} ts={textShadow} /> : <span key={n} style={{ whiteSpace: "pre" }}>{w}</span>))}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

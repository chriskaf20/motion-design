import React from "react";
import { EASE } from "../brand/easing";
import { ramp } from "../lib/anim";
export { Frame, Mono, BrushLine } from "../styleframes/common";

// Group reveal (never per-character): a block that rises out of a mask with the house enter-ease.
export const Rise: React.FC<{ f: number; at: number; dur?: number; dist?: number; out?: number; children: React.ReactNode; style?: React.CSSProperties; inline?: boolean }> = ({ f, at, dur = 20, dist = 26, out = 0, children, style, inline }) => {
  const p = ramp(f, at, at + dur, EASE.enter);
  return (
    <div style={{ overflow: "hidden", display: inline ? "inline-block" : "block", padding: "0.1em 0.1em 0.16em", margin: "-0.1em -0.1em -0.16em", ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * dist + out * -dist}px)`, opacity: Math.min(1, p * 1.6) * (1 - out) }}>{children}</div>
    </div>
  );
};

// Splits a sentence into word groups of `n`, revealed one group after another.
export const Groups: React.FC<{ text: string; n?: number; f: number; at: number; every?: number }> = ({ text, n = 3, f, at, every = 4 }) => {
  const w = text.split(" ");
  const g: string[] = [];
  for (let i = 0; i < w.length; i += n) g.push(w.slice(i, i + n).join(" "));
  return (
    <>
      {g.map((t, i) => {
        const p = ramp(f, at + i * every, at + i * every + 14, EASE.enter);
        return (
          <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 10}px)`, filter: `blur(${(1 - p) * 4}px)`, marginRight: "0.28em" }}>{t}</span>
        );
      })}
    </>
  );
};

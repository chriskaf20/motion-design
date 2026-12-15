import React from "react";
import { C, FONT } from "../brand/tokens";

export type Seg = { t: string; hl?: boolean; color?: string };
export type Line = Seg[];

type Props = {
  lines: Line[];
  size: number;
  color?: string; // default text colour
  rotate?: number; // storyboard tilt, degrees
  align?: "left" | "center" | "right";
  shadow?: boolean; // for photographic backgrounds
  lineGap?: number;
  style?: React.CSSProperties;
};

// Heavy italic headline with a red highlight bar behind key words (V12 storyboard treatment).
export const Headline: React.FC<Props> = ({ lines, size, color = C.white, rotate = -4, align = "left", shadow, lineGap = 0.06, style }) => {
  const textShadow = shadow ? "0 6px 28px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.35)" : undefined;
  return (
    <div
      style={{
        fontFamily: FONT.display,
        fontStyle: "italic",
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: "-0.025em",
        color,
        transform: `rotate(${rotate}deg)`,
        transformOrigin: align === "right" ? "100% 50%" : align === "center" ? "50% 50%" : "0% 50%",
        display: "flex",
        flexDirection: "column",
        alignItems: align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center",
        gap: size * lineGap,
        ...style,
      }}
    >
      {lines.map((line, i) => (
        <div key={i} style={{ display: "flex", alignItems: "baseline", whiteSpace: "pre" }}>
          {line.map((s, j) =>
            s.hl ? (
              <span key={j} style={{ position: "relative", display: "inline-block", padding: "0 0.2em 0 0.14em", margin: "0 0.06em", color: C.white }}>
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: "8%",
                    bottom: "-4%",
                    background: `linear-gradient(180deg, #D81C1E 0%, ${C.red} 55%, ${C.redDeep} 100%)`,
                    transform: "skewX(-10deg)",
                    borderRadius: size * 0.06,
                    boxShadow: "0 10px 30px rgba(166,19,21,0.35)",
                  }}
                />
                <span style={{ position: "relative", textShadow: "0 2px 0 rgba(120,10,12,0.35)" }}>{s.t}</span>
              </span>
            ) : (
              <span key={j} style={{ color: s.color ?? color, textShadow }}>{s.t}</span>
            ),
          )}
        </div>
      ))}
    </div>
  );
};

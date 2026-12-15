import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT } from "../brand/tokens";
import { Grain, Vignette } from "../components/Grain";

export const Frame: React.FC<{ children: React.ReactNode; dark?: boolean; vignette?: number; grain?: number; seed?: number }> = ({ children, dark, vignette, grain, seed = 3 }) => (
  <AbsoluteFill style={{ background: dark ? C.ink : C.paper, overflow: "hidden", fontFamily: FONT.display }}>
    {children}
    <Vignette strength={vignette ?? (dark ? 0.6 : 0.16)} color={dark ? "0,0,0" : "60,40,30"} />
    <Grain opacity={grain ?? (dark ? 0.09 : 0.06)} seed={seed} />
  </AbsoluteFill>
);

// Small mono label — the production site's spec-label voice (JetBrains Mono, tracked caps).
export const Mono: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({ children, color = C.ink, size = 20, style }) => (
  <div style={{ fontFamily: FONT.mono, fontWeight: 600, fontSize: size, letterSpacing: "0.16em", textTransform: "uppercase", color, ...style }}>{children}</div>
);

// Hand-drawn style tapered brush underline (red).
export const BrushLine: React.FC<{ width: number; color?: string; style?: React.CSSProperties }> = ({ width, color = C.red, style }) => (
  <svg width={width} height={width * 0.08} viewBox="0 0 400 32" preserveAspectRatio="none" style={{ display: "block", overflow: "visible", ...style }}>
    <path d="M4 22 C 90 12, 220 6, 396 10 C 300 14, 160 20, 8 28 Z" fill={color} />
  </svg>
);

import React from "react";
import { AbsoluteFill } from "remotion";

// Deterministic film grain (seeded SVG turbulence). Pass a different seed per frame when animating.
export const Grain: React.FC<{ opacity?: number; seed?: number; blend?: React.CSSProperties["mixBlendMode"] }> = ({ opacity = 0.07, seed = 3, blend = "overlay" }) => (
  <AbsoluteFill style={{ opacity, mixBlendMode: blend, pointerEvents: "none" }}>
    <svg width="100%" height="100%">
      <filter id={`g${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#g${seed})`} />
    </svg>
  </AbsoluteFill>
);

export const Vignette: React.FC<{ strength?: number; color?: string }> = ({ strength = 0.55, color = "0,0,0" }) => (
  <AbsoluteFill
    style={{ pointerEvents: "none", background: `radial-gradient(ellipse 75% 70% at 50% 50%, rgba(${color},0) 55%, rgba(${color},${strength}) 100%)` }}
  />
);

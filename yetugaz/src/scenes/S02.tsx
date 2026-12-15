import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, NNBSP } from "../brand/tokens";
import { EASE } from "../brand/easing";
import { Headline } from "../components/Headline";
import { EV, local, ramp } from "../lib/anim";
import { Frame } from "./common";

const DUR = 120;
// Coil centre in the 1920 frame (from G2 at scale 1.06, y+40): ≈ (1240, 300) before push.
const COIL = { x: 1240, y: 300 };

// 0:02–0:04 · Problème 2 — la plaque. Still G2 + code-driven coil glow pulse, rising heat shimmer and a power cut.
// (The Veo version of this plate was rejected: it added real flames to an electric coil.)
export const S02: React.FC = () => {
  const f = useCurrentFrame();
  const off = ramp(f, local("S02", EV.s02_power_off), local("S02", EV.s02_power_off) + 10, EASE.snap);
  const push = 1.06 + 0.05 * ramp(f, 0, DUR, EASE.camera);
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.19) * Math.sin(f * 0.07 + 1);
  const glow = (0.35 + 0.25 * pulse) * (1 - off);
  return (
    <Frame dark seed={(f + 3) % 8}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="s02heat" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.045" numOctaves="2" seed="7" result="n" />
          <feOffset in="n" dy={-f * 2.2} result="m" />
          <feDisplacementMap in="SourceGraphic" in2="m" scale={10 * (1 - off)} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <AbsoluteFill style={{ transform: `scale(${push}) translateY(40px)`, transformOrigin: "65% 40%", filter: `contrast(1.04) brightness(${1 - off * 0.55})` }}>
        <Img src={staticFile("assets/generated/G2_hotplate.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        {/* heat shimmer: displaced copy, masked to the air above the coil */}
        <AbsoluteFill style={{ filter: "url(#s02heat)", maskImage: `radial-gradient(ellipse 340px 220px at ${COIL.x}px ${COIL.y - 120}px, #000 0%, transparent 100%)`, WebkitMaskImage: `radial-gradient(ellipse 340px 220px at ${COIL.x}px ${COIL.y - 120}px, #000 0%, transparent 100%)` }}>
          <Img src={staticFile("assets/generated/G2_hotplate.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
        {/* coil glow pulse */}
        <AbsoluteFill style={{ mixBlendMode: "screen", opacity: glow, background: `radial-gradient(ellipse 330px 140px at ${COIL.x}px ${COIL.y + 10}px, rgba(255,80,40,0.9) 0%, rgba(255,40,20,0.35) 45%, rgba(255,40,20,0) 100%)` }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(160deg, rgba(8,8,10,0.6) 0%, rgba(8,8,10,0) 45%)" }} />
      <div style={{ position: "absolute", left: 140, top: 150, opacity: 1 - ramp(f, DUR - 10, DUR, EASE.exit) }}>
        <Headline size={132} shadow frame={f} start={10} stagger={7} lines={[[{ t: "Marre des" }], [{ t: "plaques", hl: true }, { t: `${NNBSP}?`, color: C.red }]]} />
      </div>
    </Frame>
  );
};

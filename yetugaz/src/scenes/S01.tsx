import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { C, NNBSP } from "../brand/tokens";
import { EASE } from "../brand/easing";
import { Headline } from "../components/Headline";
import { EV, local, ramp } from "../lib/anim";
import { BrushLine, Frame } from "./common";

const DUR = 120;
// 0:00–0:02 · Problème 1 — le charbon. Video plate V1 (Veo i2v from approved still G1).
export const S01: React.FC = () => {
  const f = useCurrentFrame();
  const t = local("S01", EV.s01_text);
  const push = 1.04 + 0.05 * ramp(f, 0, DUR, EASE.camera);
  const out = ramp(f, DUR - 12, DUR, EASE.exit);
  const brush = ramp(f, t + 20, t + 44, EASE.snap);
  return (
    <Frame dark seed={f % 8}>
      <AbsoluteFill style={{ transform: `scale(${push}) translateX(-20px)`, filter: `contrast(1.06) saturate(1.05) brightness(${1 - out * 0.6})` }}>
        <OffthreadVideo src={staticFile("assets/video/V1_charcoal.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(270deg, rgba(10,8,8,0.55) 0%, rgba(10,8,8,0) 55%)" }} />
      <div style={{ position: "absolute", right: 150, top: 250, transform: `translateY(${out * -30}px)`, opacity: 1 - out }}>
        <Headline size={168} shadow align="right" frame={f} start={t} stagger={8} lines={[[{ t: "Fatigué" }, { t: `${NNBSP}?`, color: C.red }]]} />
        <div style={{ clipPath: `inset(0 ${(1 - brush) * 100}% 0 0)` }}>
          <BrushLine width={560} style={{ marginLeft: "auto", marginTop: 26, marginRight: 30, transform: "rotate(-4deg)" }} />
        </div>
      </div>
    </Frame>
  );
};

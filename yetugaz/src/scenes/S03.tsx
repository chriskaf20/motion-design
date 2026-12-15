import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, NNBSP } from "../brand/tokens";
import { EASE } from "../brand/easing";
import { Headline } from "../components/Headline";
import { IconNoFlame } from "../components/Icons";
import { EV, local, ramp } from "../lib/anim";
import { Frame } from "./common";

const DUR = 120;
const CUT = 18; // dissolve from segment A to B (locked camera hides the join)
const B_SRC = 2.3; // seconds into V3 where segment B starts (after a stray utensil leaves frame)

// 0:04–0:06 · Problème 3 — plus de gaz. V3 (Veo i2v from cleaned G3), edited A (0–0.4 s) + B (2.3–4.0 s).
export const S03: React.FC = () => {
  const f = useCurrentFrame();
  const outT = local("S03", EV.s03_flame_out);
  const push = 1.08 + 0.04 * ramp(f, 0, DUR, EASE.camera);
  const aOp = 1 - ramp(f, CUT, CUT + 6, EASE.camera);
  const icon = ramp(f, outT - 6, outT + 22, EASE.snap);
  const out = ramp(f, DUR - 12, DUR, EASE.exit);
  const vid = { width: "100%", height: "100%", objectFit: "cover" as const };
  return (
    <Frame dark seed={(f + 5) % 8}>
      <AbsoluteFill style={{ transform: `scale(${push}) translateX(-30px)`, transformOrigin: "70% 60%", filter: `contrast(1.05) brightness(${1 - out * 0.5})` }}>
        <Sequence from={CUT} layout="none">
          <AbsoluteFill><OffthreadVideo src={staticFile("assets/video/V3_gasflame.mp4")} muted trimBefore={Math.round(B_SRC * 60)} style={vid} /></AbsoluteFill>
        </Sequence>
        <Sequence durationInFrames={CUT + 6} layout="none">
          <AbsoluteFill style={{ opacity: aOp }}><OffthreadVideo src={staticFile("assets/video/V3_gasflame.mp4")} muted style={vid} /></AbsoluteFill>
        </Sequence>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(6,8,12,0.7) 0%, rgba(6,8,12,0) 55%)" }} />
      <div style={{ position: "absolute", left: 140, top: 170, display: "flex", flexDirection: "column", gap: 36, opacity: 1 - out, transform: `translateY(${out * -24}px)` }}>
        <div style={{ opacity: ramp(f, outT - 6, outT + 4), transform: `scale(${0.85 + 0.15 * icon})`, transformOrigin: "0 50%" }}>
          <IconNoFlame size={150} draw={icon} />
        </div>
        <Headline size={150} shadow frame={f} start={outT + 2} stagger={8} lines={[[{ t: "Plus de" }], [{ t: "gaz" }, { t: `${NNBSP}?`, color: C.red }]]} />
      </div>
      {/* flash into the brand world (6.0 s) */}
      <AbsoluteFill style={{ background: C.paper, opacity: ramp(f, DUR - 5, DUR, EASE.exit) }} />
    </Frame>
  );
};

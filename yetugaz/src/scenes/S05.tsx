import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { NNBSP } from "../brand/tokens";
import { EASE } from "../brand/easing";
import { Headline } from "../components/Headline";
import { LogoIgnite } from "../components/LogoIgnite";
import { PaperStage } from "../components/PaperStage";
import { Ribbon } from "../components/Ribbon";
import { ramp } from "../lib/anim";
import { Frame } from "./common";

const DUR = 180;
// 0:09–0:12 · Révélation. Ignition of the official flame on the beat drop (9.0 s), wordmark + slogan wipe, then the line.
export const S05: React.FC = () => {
  const f = useCurrentFrame();
  const white = 1 - ramp(f, 0, 14, EASE.enter); // carry-over of the S04 bloom
  const rays = ramp(f, 4, 40);
  const drift = f / DUR;
  const out = ramp(f, DUR - 12, DUR, EASE.exit);
  const rays_mask = "radial-gradient(ellipse 45% 55% at 50% 36%, #000 0%, transparent 75%)";
  return (
    <Frame seed={f % 8}>
      <PaperStage glow={1} />
      <AbsoluteFill style={{ opacity: rays * 0.9, transform: `rotate(${drift * 6}deg) scale(1.3)`, transformOrigin: "50% 36%", background: "repeating-conic-gradient(from 0deg at 50% 36%, rgba(255,255,255,0.0) 0deg 7deg, rgba(255,255,255,0.55) 9deg 11deg, rgba(255,255,255,0) 13deg 20deg)", maskImage: rays_mask, WebkitMaskImage: rays_mask }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 28% 30% at 50% 36%, rgba(200,24,26,0.10) 0%, rgba(200,24,26,0) 100%)", opacity: rays }} />
      <Ribbon x={-500 - 40 * drift} y={680 + 20 * drift} width={1100} rotate={-8 + 2 * drift} blur={2} />
      <Ribbon x={1300 + 40 * drift} y={-260 - 20 * drift} width={900} rotate={196 - 2 * drift} flip blur={4} opacity={0.85} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, display: "flex", justifyContent: "center", transform: `scale(${1 + 0.03 * drift + out * 0.04})`, opacity: 1 - out }}>
        <LogoIgnite slogan width={880} frame={f} start={0} style={{ filter: "drop-shadow(0 20px 40px rgba(166,19,21,0.18))" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center", opacity: 1 - out }}>
        <Headline size={104} color="#0F0F0F" align="center" rotate={-3} frame={f} start={62} stagger={7} lines={[[{ t: "La " }, { t: "solution", hl: true }, { t: ` est là${NNBSP}!` }]]} />
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: white }} />
    </Frame>
  );
};

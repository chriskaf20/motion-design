import React from "react";
import { AbsoluteFill } from "remotion";
import { NNBSP } from "../brand/tokens";
import { Headline } from "../components/Headline";
import { Logo } from "../components/Logo";
import { PaperStage } from "../components/PaperStage";
import { Ribbon } from "../components/Ribbon";
import { Frame } from "./common";

// 0:09–0:12 · Révélation — the official lockup with its slogan, then « La solution est là ! ».
export const S05: React.FC = () => (
  <Frame>
    <PaperStage glow={1} />
    {/* soft light rays from behind the logo */}
    <AbsoluteFill style={{ background: "repeating-conic-gradient(from 0deg at 50% 36%, rgba(255,255,255,0.0) 0deg 7deg, rgba(255,255,255,0.55) 9deg 11deg, rgba(255,255,255,0) 13deg 20deg)", maskImage: "radial-gradient(ellipse 45% 55% at 50% 36%, #000 0%, transparent 75%)", WebkitMaskImage: "radial-gradient(ellipse 45% 55% at 50% 36%, #000 0%, transparent 75%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 28% 30% at 50% 36%, rgba(200,24,26,0.10) 0%, rgba(200,24,26,0) 100%)" }} />
    <Ribbon x={-380} y={640} width={1100} rotate={-8} blur={2} />
    <Ribbon x={1300} y={-260} width={900} rotate={196} flip blur={4} opacity={0.85} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 110, display: "flex", justifyContent: "center" }}>
      <Logo variant="red-slogan" width={880} style={{ filter: "drop-shadow(0 20px 40px rgba(166,19,21,0.18))" }} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center" }}>
      <Headline size={104} color="#0F0F0F" align="center" rotate={-3} lines={[[{ t: "La " }, { t: "solution", hl: true }, { t: ` est là${NNBSP}!` }]]} />
    </div>
  </Frame>
);

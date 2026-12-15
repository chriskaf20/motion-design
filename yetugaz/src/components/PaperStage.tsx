import React from "react";
import { AbsoluteFill } from "remotion";
import { C } from "../brand/tokens";

// Light brand stage used by the "solution" half of the film: warm paper, soft top light, floor falloff.
export const PaperStage: React.FC<{ glow?: number; children?: React.ReactNode }> = ({ glow = 0.6, children }) => (
  <AbsoluteFill style={{ background: C.paper }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 50% 38%, rgba(255,255,255,${0.95 * glow}) 0%, rgba(255,255,255,0) 70%)` }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(214,208,198,0) 55%, rgba(214,208,198,0.55) 100%)" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 40% at 50% 46%, rgba(200,24,26,${0.05 * glow}) 0%, rgba(200,24,26,0) 70%)` }} />
    {children}
  </AbsoluteFill>
);

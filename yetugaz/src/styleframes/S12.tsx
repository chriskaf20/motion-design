import React from "react";
import { C, FONT } from "../brand/tokens";
import { Logo } from "../components/Logo";
import { PaperStage } from "../components/PaperStage";
import { Ribbon } from "../components/Ribbon";
import { Frame, Mono } from "./common";

// 0:29–0:30 · Signature.
export const S12: React.FC = () => (
  <Frame>
    <PaperStage glow={1} />
    <Ribbon x={-520} y={820} width={1150} rotate={-8} blur={2} />
    <Ribbon x={1280} y={-300} width={950} rotate={192} flip blur={3} opacity={0.9} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Logo variant="red" width={860} style={{ filter: "drop-shadow(0 22px 44px rgba(166,19,21,0.16))" }} />
      <div style={{ marginTop: 34, fontFamily: FONT.display, fontStyle: "italic", fontWeight: 700, fontSize: 58, color: C.ink, letterSpacing: "-0.02em" }}>
        Votre gaz, partout, <span style={{ color: C.red }}>chez vous.</span>
      </div>
      <Mono size={22} color={C.stone2} style={{ marginTop: 44 }}>yetugaz.com · +243 963 274 444</Mono>
    </div>
  </Frame>
);

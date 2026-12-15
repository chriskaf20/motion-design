import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT } from "../brand/tokens";
import { EASE } from "../brand/easing";
import { LogoIgnite } from "../components/LogoIgnite";
import { PaperStage } from "../components/PaperStage";
import { Ribbon } from "../components/Ribbon";
import { ramp } from "../lib/anim";
import { Frame, Mono, Rise } from "./common";

const DUR = 60;
const TAG: { t: string; red?: boolean }[] = [{ t: "Votre" }, { t: "gaz," }, { t: "partout," }, { t: "chez vous.", red: true }];
// 0:29–0:30 · Signature — flame ignites on the final hit, tagline by words, contact line, hold.
export const S12: React.FC = () => {
  const f = useCurrentFrame();
  const settle = ramp(f, 0, DUR, EASE.camera);
  return (
    <Frame seed={f % 8}>
      <PaperStage glow={1} />
      <Ribbon x={-520 - 20 * settle} y={820} width={1150} rotate={-8} blur={2} />
      <Ribbon x={1280 + 20 * settle} y={-300} width={950} rotate={192} flip blur={3} opacity={0.9} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${1.02 - 0.02 * settle})` }}>
        <LogoIgnite width={860} frame={f} start={0} style={{ filter: "drop-shadow(0 22px 44px rgba(166,19,21,0.16))" }} />
        <div style={{ marginTop: 34, fontFamily: FONT.display, fontStyle: "italic", fontWeight: 700, fontSize: 58, color: C.ink, letterSpacing: "-0.02em", display: "flex", gap: "0.26em" }}>
          {TAG.map((w, i) => (
            <Rise key={i} f={f} at={12 + i * 4} dur={16} dist={60} inline>
              <span style={{ color: w.red ? C.red : C.ink }}>{w.t}</span>
            </Rise>
          ))}
        </div>
        <Rise f={f} at={28} style={{ marginTop: 44 }}><Mono size={22} color={C.stone2}>yetugaz.com · +243 963 274 444</Mono></Rise>
      </div>
    </Frame>
  );
};

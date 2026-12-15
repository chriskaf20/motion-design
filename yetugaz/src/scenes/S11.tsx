import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT } from "../brand/tokens";
import { EASE } from "../brand/easing";
import { glass } from "../components/Glass";
import { PaperStage } from "../components/PaperStage";
import { Ribbon } from "../components/Ribbon";
import { VALUES } from "../styleframes/S11";
import { EV, local, ramp, springAt } from "../lib/anim";
import { Frame, Mono, Rise } from "./common";

const DUR = 120;
// 0:27–0:29 · Rapide · Fiable · Sécurisé — three tiles land on the beat, icons stroke on.
export const S11: React.FC = () => {
  const f = useCurrentFrame();
  const t = EV.s11_tiles.map((g) => local("S11", g));
  const drift = f / DUR;
  const out = ramp(f, DUR - 12, DUR, EASE.exit);
  return (
    <Frame seed={f % 8}>
      <PaperStage glow={0.8} />
      <Ribbon x={-360 - 30 * drift} y={880} width={1000} rotate={-6 + drift} blur={2} />
      <Ribbon x={1380 + 30 * drift} y={-200} width={820} rotate={190 - drift} flip blur={4} opacity={0.85} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", gap: 40, transform: `scale(${1 - 0.06 * out})`, opacity: 1 - out, filter: `blur(${out * 6}px)` }}>
        {VALUES.map(({ t: label, I, d }, i) => {
          const s = springAt(f, t[i], { damping: 13, mass: 0.6, stiffness: 150 });
          return (
            <div key={label} style={{ ...glass(36, { strong: true }), width: 480, height: 500, padding: "56px 48px", display: "flex", flexDirection: "column", justifyContent: "space-between", transform: `translateY(${(1 - s) * 90}px) rotate(${(1 - s) * (i - 1) * 3}deg)`, opacity: Math.min(1, s * 1.6) }}>
              <div style={{ width: 120, height: 120, borderRadius: 32, background: `linear-gradient(160deg, #D81C1E, ${C.redDeep})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 36px rgba(166,19,21,0.32), inset 0 1px 0 rgba(255,255,255,0.3)", transform: `scale(${springAt(f, t[i] + 4, { damping: 11, mass: 0.5, stiffness: 180 })})` }}>
                <I size={64} color={C.white} stroke={1.9} draw={ramp(f, t[i] + 8, t[i] + 26, EASE.enter)} />
              </div>
              <div>
                <Rise f={f} at={t[i] + 6} dist={90}>
                  <div style={{ fontFamily: FONT.display, fontStyle: "italic", fontWeight: 800, fontSize: 84, color: C.ink, letterSpacing: "-0.03em", lineHeight: 1 }}>{label}</div>
                </Rise>
                <Rise f={f} at={t[i] + 14} style={{ marginTop: 20 }}><Mono size={18} color={C.stone2}>{d}</Mono></Rise>
              </div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
};

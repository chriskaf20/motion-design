import React from "react";
import { C, FONT } from "../brand/tokens";
import { glass } from "../components/Glass";
import { IconBolt, IconSecure, IconShieldCheck } from "../components/Icons";
import { PaperStage } from "../components/PaperStage";
import { Ribbon } from "../components/Ribbon";
import { Frame, Mono } from "./common";

export const VALUES = [
  { t: "Rapide", I: IconBolt, d: "Livraison express" },
  { t: "Fiable", I: IconShieldCheck, d: "15 000+ foyers servis" },
  { t: "Sécurisé", I: IconSecure, d: "Paiement à la livraison" },
];

// 0:27–0:29 · Rapide · Fiable · Sécurisé.
export const S11: React.FC = () => (
  <Frame>
    <PaperStage glow={0.8} />
    <Ribbon x={-360} y={880} width={1000} rotate={-6} blur={2} />
    <Ribbon x={1380} y={-200} width={820} rotate={190} flip blur={4} opacity={0.85} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", gap: 40 }}>
      {VALUES.map(({ t, I, d }) => (
        <div key={t} style={{ ...glass(36, { strong: true }), width: 480, height: 500, padding: "56px 48px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ width: 120, height: 120, borderRadius: 32, background: `linear-gradient(160deg, #D81C1E, ${C.redDeep})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 36px rgba(166,19,21,0.32), inset 0 1px 0 rgba(255,255,255,0.3)" }}>
            <I size={64} color={C.white} stroke={1.9} />
          </div>
          <div>
            <div style={{ fontFamily: FONT.display, fontStyle: "italic", fontWeight: 800, fontSize: 84, color: C.ink, letterSpacing: "-0.03em", lineHeight: 1 }}>{t}</div>
            <Mono size={18} color={C.stone2} style={{ marginTop: 20 }}>{d}</Mono>
          </div>
        </div>
      ))}
    </div>
  </Frame>
);

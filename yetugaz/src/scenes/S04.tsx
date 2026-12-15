import React from "react";
import { C, FONT, NNBSP } from "../brand/tokens";
import { glass } from "../components/Glass";
import { IconPin, IconSearch, IconSend, IconTag, IconTruck } from "../components/Icons";
import { PaperStage } from "../components/PaperStage";
import { Ribbon } from "../components/Ribbon";
import { Frame, Mono } from "./common";

export const QUERY = `Où puis-je trouver du gaz livré à domicile${NNBSP}?`;
export const CHIPS = [
  { t: "Gaz près de chez moi", I: IconPin },
  { t: "Livraison de gaz à domicile", I: IconTruck },
  { t: "Recharge bouteille de gaz", I: IconTag },
];

// 0:06–0:09 · La recherche. The only character-by-character typing in the film.
export const S04: React.FC<{ typed?: number; caret?: boolean; chips?: number }> = ({ typed = QUERY.length, caret = true, chips = 3 }) => (
  <Frame>
    <PaperStage glow={0.7} />
    <Ribbon x={-260} y={-210} width={900} rotate={-18} blur={1.5} opacity={0.95} />
    <Ribbon x={1380} y={760} width={820} rotate={164} flip blur={3} opacity={0.9} />
    <div style={{ position: "absolute", left: 180, top: 300, width: 1560 }}>
      <Mono color={C.stone2} size={20} style={{ marginBottom: 22, marginLeft: 8 }}>Recherche</Mono>
      <div style={{ ...glass(64, { strong: true }), height: 128, display: "flex", alignItems: "center", padding: "0 20px 0 44px", gap: 28 }}>
        <IconSearch size={46} color={C.stone2} stroke={2} />
        <div style={{ flex: 1, fontFamily: FONT.display, fontWeight: 500, fontSize: 50, color: C.ink, letterSpacing: "-0.01em", whiteSpace: "pre", display: "flex", alignItems: "center" }}>
          {QUERY.slice(0, typed)}
          {caret && <span style={{ display: "inline-block", width: 4, height: 58, background: C.red, marginLeft: 6, borderRadius: 2 }} />}
        </div>
        <div style={{ width: 92, height: 92, borderRadius: 46, background: `linear-gradient(160deg, #D81C1E, ${C.redDeep})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 28px rgba(166,19,21,0.35), inset 0 1px 0 rgba(255,255,255,0.25)" }}>
          <IconSend size={40} color={C.white} stroke={2} style={{ transform: "translate(-2px, 2px)" }} />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 20, marginTop: 40, marginLeft: 92 }}>
        {CHIPS.slice(0, chips).map(({ t, I }) => (
          <div key={t} style={{ ...glass(40), height: 80, display: "flex", alignItems: "center", gap: 18, padding: "0 36px 0 26px" }}>
            <div style={{ width: 48, height: 48, borderRadius: 24, background: "rgba(200,24,26,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <I size={28} color={C.red} stroke={2} />
            </div>
            <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 32, color: C.ink, letterSpacing: "-0.01em" }}>{t}</span>
          </div>
        ))}
      </div>
    </div>
  </Frame>
);

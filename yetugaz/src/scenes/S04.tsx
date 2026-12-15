import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT } from "../brand/tokens";
import { EASE, SPRING } from "../brand/easing";
import { glass } from "../components/Glass";
import { IconSearch, IconSend } from "../components/Icons";
import { PaperStage } from "../components/PaperStage";
import { Ribbon } from "../components/Ribbon";
import { CHIPS, QUERY } from "../styleframes/S04";
import { EV, local, ramp, springAt } from "../lib/anim";
import { Frame, Mono } from "./common";

const DUR = 180;

// 0:06–0:09 · La recherche — the ONLY character-by-character typing in the film.
export const S04: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = local("S04", EV.s04_type_start);
  const rate = EV.s04_type_frames_per_char;
  const typed = Math.max(0, Math.min(QUERY.length, Math.floor((f - t0) / rate) + 1));
  const typingDone = f >= t0 + QUERY.length * rate;
  const enter = local("S04", EV.s04_enter);
  // caret: solid while typing, blinks (30-frame period) when idle
  const caretOn = (f >= t0 && !typingDone) || Math.floor(f / 15) % 2 === 0;
  const pill = ramp(f, 2, 26);
  const press = springAt(f, enter, { damping: 12, stiffness: 260, mass: 0.4 });
  const pressScale = f < enter ? 1 : 1 - 0.1 * Math.sin(Math.min(1, (f - enter) / 10) * Math.PI);
  const flash = ramp(f, enter + 6, DUR, EASE.exit);
  const rib = ramp(f, 0, 36, EASE.enter);
  return (
    <Frame seed={f % 8}>
      <PaperStage glow={0.7} />
      {/* slow push toward the send button keeps the frame alive through the read beat before Enter */}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * ramp(f, 0, 168, EASE.camera)})`, transformOrigin: "1694px 410px" }}>
      <Ribbon x={-260 - (1 - rib) * 300} y={-210 - (1 - rib) * 120} width={900} rotate={-18 + (1 - rib) * -10} blur={1.5} opacity={0.95} />
      <Ribbon x={1380 + (1 - rib) * 300} y={760 + (1 - rib) * 160} width={820} rotate={164 + (1 - rib) * 10} flip blur={3} opacity={0.9} />
      <div style={{ position: "absolute", left: 180, top: 300, width: 1560 }}>
        <div style={{ opacity: ramp(f, 8, 26) }}>
          <Mono color={C.stone2} size={20} style={{ marginBottom: 22, marginLeft: 8 }}>Recherche</Mono>
        </div>
        <div style={{ ...glass(64, { strong: true }), height: 128, display: "flex", alignItems: "center", padding: "0 20px 0 44px", gap: 28, opacity: pill, transform: `translateY(${(1 - pill) * 30}px) scale(${0.94 + 0.06 * pill})` }}>
          <IconSearch size={46} color={C.stone2} stroke={2} draw={ramp(f, 6, 30)} />
          <div style={{ flex: 1, fontFamily: FONT.display, fontWeight: 500, fontSize: 50, color: C.ink, letterSpacing: "-0.01em", whiteSpace: "pre", display: "flex", alignItems: "center" }}>
            {f >= t0 ? QUERY.slice(0, typed) : ""}
            <span style={{ display: "inline-block", width: 4, height: 58, background: C.red, marginLeft: 6, borderRadius: 2, opacity: caretOn ? 1 : 0 }} />
          </div>
          <div style={{ width: 92, height: 92, borderRadius: 46, background: `linear-gradient(160deg, #D81C1E, ${C.redDeep})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 12px 28px rgba(166,19,21,${0.35 + 0.3 * press}), inset 0 1px 0 rgba(255,255,255,0.25)`, transform: `scale(${pressScale})` }}>
            <IconSend size={40} color={C.white} stroke={2} style={{ transform: `translate(${-2 + press * 6}px, ${2 - press * 6}px)` }} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 20, marginTop: 40, marginLeft: 92 }}>
          {CHIPS.map(({ t, I }, i) => {
            const s = springAt(f, local("S04", EV.s04_chips[i]), SPRING.land);
            return (
              <div key={t} style={{ ...glass(40), height: 80, display: "flex", alignItems: "center", gap: 18, padding: "0 36px 0 26px", opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 26}px) scale(${0.92 + 0.08 * s})`, transformOrigin: "0 50%" }}>
                <div style={{ width: 48, height: 48, borderRadius: 24, background: "rgba(200,24,26,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <I size={28} color={C.red} stroke={2} draw={ramp(f, local("S04", EV.s04_chips[i]) + 4, local("S04", EV.s04_chips[i]) + 24)} />
                </div>
                <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 32, color: C.ink, letterSpacing: "-0.01em" }}>{t}</span>
              </div>
            );
          })}
        </div>
      </div>
      </div>
      {/* the send button "ignites" the brand reveal: warm bloom from the button */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 1694px 410px, rgba(255,255,255,${flash}) ${flash * 140}%, rgba(255,230,220,${flash * 0.9}) ${flash * 160}%)`, opacity: flash }} />
    </Frame>
  );
};

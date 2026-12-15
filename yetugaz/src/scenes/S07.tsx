import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, FONT } from "../brand/tokens";
import { EASE } from "../brand/easing";
import { Headline } from "../components/Headline";
import { IconCheck } from "../components/Icons";
import { KIT_ITEMS } from "../styleframes/S07";
import { EV, local, ramp, springAt } from "../lib/anim";
import { Frame, Mono, Rise } from "./common";

const DUR = 180;
const MASK = "linear-gradient(90deg, transparent 0%, #000 10%), linear-gradient(180deg, transparent 0%, #000 16%)";
// 0:16–0:19 · Kits de cuisson — official product photo slides in, checklist ticks land on the beat.
export const S07: React.FC = () => {
  const f = useCurrentFrame();
  const inP = ramp(f, 0, 26, EASE.enter);
  const push = ramp(f, 0, DUR, EASE.camera);
  const out = ramp(f, DUR - 12, DUR, EASE.exit);
  const checks = EV.s07_checks.map((g) => local("S07", g));
  return (
    <Frame vignette={0.1} seed={f % 8}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #DDD9D1 0%, #E5E2DB 60%, #EAE8E4 100%)" }} />
      <Img
        src={staticFile("assets/kits/pack-12kg-3plaques.jpg")}
        style={{
          position: "absolute", right: -60, bottom: 0, height: 980, width: 1312,
          transform: `translateX(${(1 - inP) * 380 + out * 120}px) scale(${1 + 0.04 * push})`, transformOrigin: "60% 70%",
          opacity: Math.min(1, inP * 1.4) * (1 - out),
          filter: `blur(${(1 - inP) * 6 + out * 8}px)`,
          maskImage: MASK, WebkitMaskImage: MASK, maskComposite: "intersect", WebkitMaskComposite: "source-in",
        }}
      />
      <div style={{ position: "absolute", left: 120, top: 120 }}>
        <Headline size={96} color={C.ink} rotate={-3} frame={f} start={8} stagger={6} out={out} lines={[[{ t: "Kits de cuisson" }], [{ t: "complets", hl: true }]]} />
      </div>
      <div style={{ position: "absolute", left: 132, top: 470, display: "flex", flexDirection: "column", gap: 26, opacity: 1 - out, transform: `translateX(${out * -40}px)` }}>
        {KIT_ITEMS.map((t, i) => {
          const s = springAt(f, checks[i], { damping: 13, mass: 0.6, stiffness: 160 });
          const draw = ramp(f, checks[i] + 4, checks[i] + 16, EASE.enter);
          return (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ width: 52, height: 52, borderRadius: 26, background: `linear-gradient(160deg, #D81C1E, ${C.redDeep})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 18px rgba(166,19,21,0.3)", transform: `scale(${s})` }}>
                <IconCheck size={30} color={C.white} stroke={2.6} draw={draw} />
              </div>
              <Rise f={f} at={checks[i] + 2} dur={18} dist={50}>
                <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 46, color: C.ink, letterSpacing: "-0.015em" }}>{t}</span>
              </Rise>
            </div>
          );
        })}
        <Rise f={f} at={112} style={{ marginTop: 18 }}>
          <Mono size={18} color={C.stone2}>Pack 12 kg · réchaud 3 feux</Mono>
        </Rise>
      </div>
    </Frame>
  );
};

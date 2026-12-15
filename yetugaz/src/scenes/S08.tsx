import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C } from "../brand/tokens";
import { EASE } from "../brand/easing";
import { Headline } from "../components/Headline";
import { Plate } from "../components/Plate";
import { ramp } from "../lib/anim";
import { Frame, Mono, Rise } from "./common";

const DUR = 180;
// 0:19–0:22 · Recharge et livraison à domicile — slow push on the doorstep, a warm light sweep, line from the right.
export const S08: React.FC = () => {
  const f = useCurrentFrame();
  const push = ramp(f, 0, DUR, EASE.camera);
  const inP = ramp(f, 0, 16, EASE.enter);
  const sweep = ramp(f, 10, 110, EASE.camera);
  const out = ramp(f, DUR - 12, DUR, EASE.exit);
  return (
    <Frame vignette={0.22} seed={f % 8}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${out * 80}px)`, filter: `blur(${out * 8}px)` }}>
        <Plate src="assets/generated/G4_delivery.png" scale={1.06 - 0.06 * inP + 0.06 * push} x={-24 * push} origin="40% 55%" />
        <AbsoluteFill style={{ mixBlendMode: "soft-light", background: `linear-gradient(105deg, rgba(255,214,160,0) ${sweep * 140 - 40}%, rgba(255,214,160,0.55) ${sweep * 140 - 20}%, rgba(255,214,160,0) ${sweep * 140}%)` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(270deg, rgba(244,241,236,0.55) 0%, rgba(244,241,236,0) 32%)" }} />
      </div>
      <div style={{ position: "absolute", right: 110, top: 150, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 34 }}>
        <Headline size={80} color={C.ink} rotate={-3} align="right" frame={f} start={10} stagger={6} out={out} lines={[[{ t: "Recharge" }], [{ t: "et livraison" }], [{ t: "à " }, { t: "domicile", hl: true }]]} />
        <div style={{ textAlign: "right" }}>
          <Rise f={f} at={66} out={out}><Mono size={18} color={C.ink}>Livraison express</Mono></Rise>
          <Rise f={f} at={72} out={out} style={{ marginTop: 6 }}><Mono size={18} color={C.ink}>Lubumbashi · Kolwezi</Mono></Rise>
        </div>
      </div>
    </Frame>
  );
};

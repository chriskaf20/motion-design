import React from "react";
import { C } from "../brand/tokens";
import { Headline } from "../components/Headline";
import { Plate } from "../components/Plate";
import { Frame, Mono } from "./common";

// 0:19–0:22 · Recharge et livraison à domicile.
export const S08: React.FC = () => (
  <Frame vignette={0.22}>
    <Plate src="assets/generated/G4_delivery.png" scale={1.0} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(270deg, rgba(244,241,236,0.55) 0%, rgba(244,241,236,0) 32%)" }} />
    <div style={{ position: "absolute", right: 110, top: 150, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 34 }}>
      <Headline size={80} color={C.ink} rotate={-3} align="right" lines={[[{ t: "Recharge" }], [{ t: "et livraison" }], [{ t: "à " }, { t: "domicile", hl: true }]]} />
      <Mono size={18} color={C.ink} style={{ textAlign: "right", lineHeight: 1.7 }}>
        Livraison express<br />Lubumbashi · Kolwezi
      </Mono>
    </div>
  </Frame>
);

import React from "react";
import { C, NNBSP } from "../brand/tokens";
import { Headline } from "../components/Headline";
import { IconNoFlame } from "../components/Icons";
import { Plate } from "../components/Plate";
import { Frame } from "./common";

// 0:04–0:06 · Problème 3 — plus de gaz (la flamme qui s'éteint).
export const S03: React.FC = () => (
  <Frame dark>
    <Plate src="assets/generated/G3_gasflame.png" scale={1.08} x={-30} origin="70% 60%" filter="contrast(1.05)" />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(6,8,12,0.7) 0%, rgba(6,8,12,0) 55%)" }} />
    <div style={{ position: "absolute", left: 140, top: 170, display: "flex", flexDirection: "column", gap: 36 }}>
      <IconNoFlame size={150} />
      <Headline size={150} shadow lines={[[{ t: "Plus de" }], [{ t: "gaz" }, { t: `${NNBSP}?`, color: C.red }]]} />
    </div>
  </Frame>
);

import React from "react";
import { C, NNBSP } from "../brand/tokens";
import { Headline } from "../components/Headline";
import { Plate } from "../components/Plate";
import { BrushLine, Frame } from "./common";

// 0:00–0:02 · Problème 1 — le charbon.
export const S01: React.FC = () => (
  <Frame dark>
    <Plate src="assets/generated/G1_charcoal.png" scale={1.04} x={-30} filter="contrast(1.06) saturate(1.05)" />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(270deg, rgba(10,8,8,0.55) 0%, rgba(10,8,8,0) 55%)" }} />
    <div style={{ position: "absolute", right: 150, top: 250 }}>
      <Headline size={168} shadow align="right" lines={[[{ t: "Fatigué" }, { t: `${NNBSP}?`, color: C.red }]]} />
      <BrushLine width={560} style={{ marginLeft: "auto", marginTop: 26, marginRight: 30, transform: "rotate(-4deg)" }} />
    </div>
  </Frame>
);

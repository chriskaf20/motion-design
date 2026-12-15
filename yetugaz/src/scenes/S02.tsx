import React from "react";
import { C, NNBSP } from "../brand/tokens";
import { Headline } from "../components/Headline";
import { Plate } from "../components/Plate";
import { Frame } from "./common";

// 0:02–0:04 · Problème 2 — la plaque électrique.
export const S02: React.FC = () => (
  <Frame dark>
    <Plate src="assets/generated/G2_hotplate.png" scale={1.06} y={40} filter="contrast(1.04)" />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(8,8,10,0.6) 0%, rgba(8,8,10,0) 45%)" }} />
    <div style={{ position: "absolute", left: 140, top: 150 }}>
      <Headline size={132} shadow lines={[[{ t: "Marre des" }], [{ t: "plaques", hl: true }, { t: `${NNBSP}?`, color: C.red }]]} />
    </div>
  </Frame>
);

import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FONT } from "../brand/tokens";
import { Headline } from "../components/Headline";
import { IconCheck } from "../components/Icons";
import { Frame, Mono } from "./common";

export const KIT_ITEMS = ["Réchaud", "Tuyau", "Détendeur", "Accessoires"];

// 0:16–0:19 · Kits de cuisson — official product photo (production site).
export const S07: React.FC<{ items?: number }> = ({ items = 4 }) => (
  <Frame vignette={0.1}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #DDD9D1 0%, #E5E2DB 60%, #EAE8E4 100%)" }} />
    <Img
      src={staticFile("assets/kits/pack-12kg-3plaques.jpg")}
      style={{
        position: "absolute", right: -60, bottom: 0, height: 980, width: 1312,
        maskImage: "linear-gradient(90deg, transparent 0%, #000 10%), linear-gradient(180deg, transparent 0%, #000 16%)",
        WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 10%), linear-gradient(180deg, transparent 0%, #000 16%)",
        maskComposite: "intersect",
        WebkitMaskComposite: "source-in",
      }}
    />
    <div style={{ position: "absolute", left: 120, top: 120 }}>
      <Headline size={96} color={C.ink} rotate={-3} lines={[[{ t: "Kits de cuisson" }], [{ t: "complets", hl: true }]]} />
    </div>
    <div style={{ position: "absolute", left: 132, top: 470, display: "flex", flexDirection: "column", gap: 26 }}>
      {KIT_ITEMS.slice(0, items).map((t) => (
        <div key={t} style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ width: 52, height: 52, borderRadius: 26, background: `linear-gradient(160deg, #D81C1E, ${C.redDeep})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 18px rgba(166,19,21,0.3)" }}>
            <IconCheck size={30} color={C.white} stroke={2.6} />
          </div>
          <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 46, color: C.ink, letterSpacing: "-0.015em" }}>{t}</span>
        </div>
      ))}
      <Mono size={18} color={C.stone2} style={{ marginTop: 18 }}>Pack 12 kg · réchaud 3 feux</Mono>
    </div>
  </Frame>
);

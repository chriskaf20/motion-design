import React from "react";
import { C, FONT } from "../brand/tokens";
import { DeviceScreens } from "../components/DeviceScreens";
import { glass } from "../components/Glass";
import { IconBurner, IconChat, IconFlame, IconRefill, IconTruck } from "../components/Icons";
import { Frame } from "./common";

export const TILES = [
  { t: "Commander du gaz", I: IconFlame },
  { t: "Recharge", I: IconRefill },
  { t: "Kits de cuisson", I: IconBurner },
  { t: "Livraison", I: IconTruck },
];
// The site's own pre-filled order message (production site WhatsApp link), shown in a neutral bubble.
export const ORDER_MSG = "Bonjour l’équipe Yetu Gaz, je souhaite commander ou recharger une bonbonne de gaz.";

// 0:22–0:25 · Commander depuis son téléphone — real mobile site on screen.
export const S09: React.FC<{ scrollY?: number }> = ({ scrollY = 0 }) => (
  <Frame vignette={0.2}>
    <DeviceScreens plate="G5a_phone" content={{ main: { src: "assets/web/mobile_kits.png", w: 1290, h: 2796, view: [1290, 2796], scrollY } }} />
    <div style={{ position: "absolute", left: 1180, top: 190, width: 640, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
      {TILES.map(({ t, I }) => (
        <div key={t} style={{ ...glass(28, { strong: true }), height: 190, padding: "28px 28px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: "rgba(200,24,26,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <I size={38} color={C.red} stroke={1.9} />
          </div>
          <span style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 32, color: C.ink, letterSpacing: "-0.02em", lineHeight: 1.05 }}>{t}</span>
        </div>
      ))}
    </div>
    {/* neutral order bubble — not a recreation of any messaging app */}
    <div style={{ position: "absolute", left: 1180, top: 660, width: 640, display: "flex", gap: 16, alignItems: "flex-end" }}>
      <div style={{ ...glass(28, { strong: true }), borderBottomRightRadius: 8, padding: "26px 30px", flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <IconChat size={24} color={C.red} stroke={2} />
          <span style={{ fontFamily: FONT.mono, fontSize: 16, fontWeight: 600, letterSpacing: "0.14em", color: C.stone2 }}>VOTRE MESSAGE</span>
        </div>
        <div style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: 28, lineHeight: 1.35, color: C.ink }}>{ORDER_MSG}</div>
      </div>
    </div>
  </Frame>
);

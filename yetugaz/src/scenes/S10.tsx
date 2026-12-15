import React from "react";
import { C, FONT } from "../brand/tokens";
import { DeviceScreens } from "../components/DeviceScreens";
import { Headline } from "../components/Headline";
import { Cursor } from "../components/Icons";
import { Frame, Mono } from "./common";

// 0:25–0:27 · Commandez maintenant sur yetugaz.com — real desktop + mobile site on screen.
export const S10: React.FC = () => (
  <Frame vignette={0.2}>
    <DeviceScreens
      plate="G5b_laptop"
      content={{
        laptop: { src: "assets/web/desktop_hero.png", w: 2880, h: 1800, view: [2880, 1800] },
        phone: { src: "assets/web/mobile_kits.png", w: 1290, h: 2796, view: [1290, 2796] },
      }}
    />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(244,241,236,0.75) 0%, rgba(244,241,236,0.35) 38%, rgba(244,241,236,0) 52%)" }} />
    <div style={{ position: "absolute", left: 120, top: 300, display: "flex", flexDirection: "column", gap: 40 }}>
      <Headline size={78} color={C.ink} rotate={-3} lines={[[{ t: "Commandez" }], [{ t: "maintenant sur" }]]} />
      <div style={{ display: "flex", alignItems: "center", gap: 18, transform: "rotate(-3deg)", transformOrigin: "0 50%" }}>
        <div style={{ position: "relative", padding: "18px 40px", borderRadius: 18, background: `linear-gradient(160deg, #D81C1E, ${C.redDeep})`, boxShadow: "0 18px 40px rgba(166,19,21,0.35), inset 0 1px 0 rgba(255,255,255,0.25)" }}>
          <span style={{ fontFamily: FONT.display, fontStyle: "italic", fontWeight: 800, fontSize: 84, color: C.white, letterSpacing: "-0.02em" }}>yetugaz.com</span>
          <div style={{ position: "absolute", right: -26, bottom: -40 }}><Cursor size={44} /></div>
        </div>
      </div>
      <Mono size={18} color={C.stone2} style={{ marginTop: 10 }}>Paiement à la livraison</Mono>
    </div>
  </Frame>
);

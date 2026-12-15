import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT } from "../brand/tokens";
import { EASE } from "../brand/easing";
import { DeviceScreens } from "../components/DeviceScreens";
import { glass } from "../components/Glass";
import { IconChat } from "../components/Icons";
import { ORDER_MSG, TILES } from "../styleframes/S09";
import { EV, local, ramp, springAt } from "../lib/anim";
import { Frame, Groups } from "./common";

const DUR = 180;
// 0:22–0:25 · Commander depuis son téléphone — real mobile site (kits page); a tap, then the site's own pre-filled order message lands in a neutral bubble.
export const S09: React.FC = () => {
  const f = useCurrentFrame();
  const rise = ramp(f, 0, 30, EASE.enter);
  const tiles = EV.s09_tiles.map((g) => local("S09", g));
  const tap = local("S09", EV.s09_tap);
  const bubble = local("S09", EV.s09_bubble);
  const page = ramp(f, tap - 2, tap + 22, EASE.enter);
  const press = ramp(f, tap - 4, tap, EASE.snap) * (1 - ramp(f, tap, tap + 10, EASE.enter));
  const b = springAt(f, bubble, { damping: 15, mass: 0.7, stiffness: 150 });
  const out = ramp(f, DUR - 12, DUR, EASE.exit);
  return (
    <Frame vignette={0.2} seed={f % 8}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - rise) * 80}px) scale(${1.04 - 0.04 * rise + 0.02 * ramp(f, 30, DUR, EASE.camera)})`, transformOrigin: "35% 60%", filter: `blur(${out * 8}px)` }}>
        <DeviceScreens
          plate="G5a_phone"
          content={{
            main: {
              src: "assets/web/mobile_kits.png", w: 1290, h: 2796, view: [1290, 2796],
              // touch feedback at the tap (capture px): a ripple, no invented UI
              children: (
                <div style={{ position: "absolute", left: 645 - 260, top: 1500 - 260, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(200,24,26,0.28) 0%, rgba(200,24,26,0.12) 45%, rgba(200,24,26,0) 70%)", transform: `scale(${0.2 + 0.8 * page})`, opacity: page > 0 ? (1 - page) * 1.0 + press * 0.5 : 0 }} />
              ),
            },
          }}
        />
      </div>
      <div style={{ position: "absolute", left: 1180, top: 190, width: 640, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, opacity: 1 - out }}>
        {TILES.map(({ t, I }, i) => {
          const s = springAt(f, tiles[i], { damping: 14, mass: 0.6, stiffness: 150 });
          const pr = i === 0 ? press : 0;
          return (
            <div key={t} style={{ ...glass(28, { strong: true }), height: 190, padding: "28px 28px", display: "flex", flexDirection: "column", justifyContent: "space-between", transform: `translateY(${(1 - s) * 40}px) scale(${(0.9 + 0.1 * s) * (1 - 0.05 * pr)})`, opacity: Math.min(1, s * 1.5), boxShadow: pr > 0 ? `0 0 0 ${3 * pr}px rgba(200,24,26,0.45)` : undefined }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: `rgba(200,24,26,${0.08 + 0.2 * pr})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <I size={38} color={C.red} stroke={1.9} draw={ramp(f, tiles[i] + 4, tiles[i] + 22, EASE.enter)} />
              </div>
              <span style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 32, color: C.ink, letterSpacing: "-0.02em", lineHeight: 1.05 }}>{t}</span>
            </div>
          );
        })}
      </div>
      {/* neutral order bubble — not a recreation of any messaging app */}
      <div style={{ position: "absolute", left: 1180, top: 660, width: 640, display: "flex", gap: 16, alignItems: "flex-end", opacity: Math.min(1, b * 1.5) * (1 - out), transform: `translateY(${(1 - b) * 50}px) scale(${0.92 + 0.08 * b})`, transformOrigin: "100% 100%" }}>
        <div style={{ ...glass(28, { strong: true }), borderBottomRightRadius: 8, padding: "26px 30px", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <IconChat size={24} color={C.red} stroke={2} draw={ramp(f, bubble + 2, bubble + 16)} />
            <span style={{ fontFamily: FONT.mono, fontSize: 16, fontWeight: 600, letterSpacing: "0.14em", color: C.stone2 }}>VOTRE MESSAGE</span>
          </div>
          <div style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: 28, lineHeight: 1.35, color: C.ink }}>
            <Groups text={ORDER_MSG} n={3} f={f} at={bubble + 8} every={5} />
          </div>
        </div>
      </div>
    </Frame>
  );
};

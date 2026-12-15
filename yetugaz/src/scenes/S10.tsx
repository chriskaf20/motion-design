import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT } from "../brand/tokens";
import { EASE } from "../brand/easing";
import { DeviceScreens } from "../components/DeviceScreens";
import { Headline } from "../components/Headline";
import { Cursor } from "../components/Icons";
import { EV, lerp, local, ramp, springAt } from "../lib/anim";
import { Frame, Mono, Rise } from "./common";

const DUR = 120;
// 0:25–0:27 · Commandez maintenant sur yetugaz.com — URL appears as one group (only S04 types), the cursor clicks it.
export const S10: React.FC = () => {
  const f = useCurrentFrame();
  const push = ramp(f, 0, DUR, EASE.camera);
  const click = local("S10", EV.s10_click);
  const wipe = ramp(f, 24, 44, EASE.enter);
  const glide = ramp(f, 38, click - 2, EASE.camera);
  const press = ramp(f, click - 3, click, EASE.snap) * (1 - ramp(f, click, click + 12, EASE.enter));
  const ring = ramp(f, click, click + 26, EASE.enter);
  const cur = springAt(f, 36, { damping: 20, mass: 0.6, stiffness: 140 });
  const out = ramp(f, DUR - 10, DUR, EASE.exit);
  return (
    <Frame vignette={0.2} seed={f % 8}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1.0 + 0.05 * push})`, transformOrigin: "70% 50%" }}>
        <DeviceScreens
          plate="G5b_laptop"
          content={{
            laptop: { src: "assets/web/desktop_hero.png", w: 2880, h: 1800, view: [2880, 1800] },
            phone: { src: "assets/web/mobile_kits.png", w: 1290, h: 2796, view: [1290, 2796] },
          }}
        />
      </div>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(244,241,236,0.75) 0%, rgba(244,241,236,0.35) 38%, rgba(244,241,236,0) 52%)" }} />
      <div style={{ position: "absolute", left: 120, top: 300, display: "flex", flexDirection: "column", gap: 40, opacity: 1 - out }}>
        <Headline size={78} color={C.ink} rotate={-3} frame={f} start={4} stagger={5} lines={[[{ t: "Commandez" }], [{ t: "maintenant sur" }]]} />
        <div style={{ display: "flex", alignItems: "center", gap: 18, transform: "rotate(-3deg)", transformOrigin: "0 50%" }}>
          <div style={{ position: "relative", padding: "18px 40px", borderRadius: 18, background: `linear-gradient(160deg, #D81C1E, ${C.redDeep})`, boxShadow: `0 ${18 - 10 * press}px ${40 - 16 * press}px rgba(166,19,21,0.35), inset 0 1px 0 rgba(255,255,255,0.25)`, clipPath: `inset(-60px ${(1 - wipe) * 100}% -60px -60px round 18px)`, transform: `scale(${1 - 0.035 * press})` }}>
            <span style={{ fontFamily: FONT.display, fontStyle: "italic", fontWeight: 800, fontSize: 84, color: C.white, letterSpacing: "-0.02em", display: "inline-block", transform: `translateX(${(1 - wipe) * -40}px)` }}>yetugaz.com</span>
            <div style={{ position: "absolute", inset: -4, borderRadius: 22, border: `3px solid ${C.red}`, opacity: (1 - ring) * (ring > 0 ? 1 : 0), transform: `scale(${1 + ring * 0.12})` }} />
          </div>
        </div>
        <Rise f={f} at={84} style={{ marginTop: 10 }}><Mono size={18} color={C.stone2}>Paiement à la livraison</Mono></Rise>
      </div>
      <div style={{ position: "absolute", left: lerp(1080, 640, glide), top: lerp(820, 470, glide) + Math.sin(glide * Math.PI) * -40, opacity: Math.min(1, cur * 1.5) * (1 - out), transform: `scale(${(0.8 + 0.2 * cur) * (1 - 0.12 * press)})`, transformOrigin: "0 0" }}>
        <Cursor size={44} />
      </div>
    </Frame>
  );
};

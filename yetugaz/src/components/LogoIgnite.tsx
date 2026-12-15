import React from "react";
import { Img, staticFile } from "remotion";
import { EASE } from "../brand/easing";
import { ramp, springAt } from "../lib/anim";

// Official lockup split losslessly into flame + wordmark layers (same canvas; recombination is pixel-identical).
// The flame "ignites" from its base, then the wordmark wipes in. One meaningful brand gesture.
export const LogoIgnite: React.FC<{ slogan?: boolean; width: number; frame: number; start?: number; style?: React.CSSProperties }> = ({ slogan, width, frame, start = 0, style }) => {
  const base = slogan ? "logo-red-slogan" : "logo-red";
  const f = frame - start;
  const flameS = springAt(f, 0, { damping: 11, mass: 0.5, stiffness: 160 });
  const flameBlur = (1 - ramp(f, 0, 14)) * 14;
  const flameOp = ramp(f, 0, 6);
  const wordP = ramp(f, 8, 30, EASE.enter);
  const glow = ramp(f, 0, 10) * (1 - ramp(f, 14, 60)) ;
  const h = (width * 1268) / 2560;
  return (
    <div style={{ position: "relative", width, height: h, ...style }}>
      {/* ignition bloom behind the flame (flame centre ≈ 50.8% x, 30% y of the artwork) */}
      <div style={{ position: "absolute", left: "50.8%", top: "30%", width: width * 0.9, height: width * 0.9, transform: "translate(-50%,-50%)", background: "radial-gradient(circle, rgba(255,140,90,0.55) 0%, rgba(200,24,26,0.25) 30%, rgba(200,24,26,0) 62%)", opacity: glow, pointerEvents: "none" }} />
      <Img
        src={staticFile(`assets/brand/${base}-flame.png`)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: flameOp, transform: `scale(${0.35 + 0.65 * flameS})`, transformOrigin: "47% 56%", filter: `blur(${flameBlur}px)` }}
      />
      <Img
        src={staticFile(`assets/brand/${base}-word.png`)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", clipPath: `inset(0 ${(1 - wordP) * 100}% 0 0)`, transform: `translateX(${(1 - wordP) * -18}px)` }}
      />
    </div>
  );
};

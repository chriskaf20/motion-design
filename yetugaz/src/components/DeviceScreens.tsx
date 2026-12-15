import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { quadMatrix3d } from "../lib/quad";
import screensJson from "../../public/assets/generated/screens.json";

type Quad = readonly [readonly [number, number], readonly [number, number], readonly [number, number], readonly [number, number]];
type PlateDef = { plate: string; size: number[]; screens: { id?: string; mask: string; quad: number[][] }[] };
export type PlateId = "G5a_phone" | "G5b_laptop";
const screens = screensJson as unknown as Record<PlateId, PlateDef>;

// A screen's content: a real capture of the production site, scrolled by `scrollY` (in capture px).
// `view` is the visible window in capture px (true screen aspect, e.g. 16:10 laptop, 430×932 phone).
export type ScreenContent = { src: string; w: number; h: number; view: [number, number]; scrollY?: number; children?: React.ReactNode };

const S = 1920 / 2048; // plates are 2048×1152, film is 1920×1080

/**
 * Composites real site captures into the generated device plates:
 * plate → content mapped by homography (matrix3d) → clipped by the keyed screen matte → glass reflection.
 */
export const DeviceScreens: React.FC<{ plate: PlateId; content: Record<string, ScreenContent>; reflection?: number }> = ({ plate, content, reflection = 0.16 }) => {
  const P = screens[plate];
  return (
    <AbsoluteFill>
      <Img src={staticFile(`assets/generated/${P.plate}`)} style={{ width: "100%", height: "100%" }} />
      {P.screens.map((sc, i) => {
        const id = sc.id ?? "main";
        const c = content[id];
        if (!c) return null;
        const quad = sc.quad.map(([x, y]) => [x * S, y * S] as const) as unknown as Quad;
        const [winW, winH] = c.view;
        const mask = `url(${staticFile(`assets/generated/${sc.mask}`)})`;
        return (
          <AbsoluteFill key={i} style={{ WebkitMaskImage: mask, maskImage: mask, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }}>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: winW,
                height: winH,
                overflow: "hidden",
                transformOrigin: "0 0",
                transform: quadMatrix3d(winW, winH, quad),
                background: "#fff",
              }}
            >
              <Img src={staticFile(c.src)} style={{ position: "absolute", left: 0, top: -(c.scrollY ?? 0), width: c.w, height: c.h }} />
              {c.children}
              {/* glass: soft diagonal reflection + slight edge falloff */}
              <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,${reflection}) 0%, rgba(255,255,255,0) 38%, rgba(255,255,255,0) 70%, rgba(255,255,255,${reflection * 0.4}) 100%)` }} />
              <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 40px rgba(0,0,0,0.18)" }} />
            </div>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

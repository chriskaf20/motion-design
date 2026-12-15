import React from "react";
import { Img, staticFile } from "remotion";

// The recurring red satin ribbon (generated element G7). Used as the brand-world transition carrier.
export const Ribbon: React.FC<{ x: number; y: number; width: number; rotate?: number; flip?: boolean; blur?: number; opacity?: number }> = ({ x, y, width, rotate = 0, flip, blur = 0, opacity = 1 }) => (
  <Img
    src={staticFile("assets/generated/G7_ribbon.png")}
    style={{
      position: "absolute",
      left: x,
      top: y,
      width,
      transform: `rotate(${rotate}deg) scaleX(${flip ? -1 : 1})`,
      filter: `${blur ? `blur(${blur}px) ` : ""}drop-shadow(0 24px 40px rgba(120,10,12,0.25))`,
      opacity,
    }}
  />
);

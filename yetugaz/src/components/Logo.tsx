import React from "react";
import { Img, staticFile } from "remotion";

type Variant = "red" | "red-slogan" | "white" | "white-slogan";
// Official YetuGaz artwork — never retyped or recoloured. Source PNGs are 2560×1268 with built-in margins.
export const Logo: React.FC<{ variant?: Variant; width: number; style?: React.CSSProperties }> = ({ variant = "red", width, style }) => (
  <Img src={staticFile(`assets/brand/logo-${variant}.png`)} style={{ width, height: "auto", display: "block", ...style }} />
);

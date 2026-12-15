import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

// Full-bleed photographic plate with optional grade (CSS filter) and camera offset/scale.
export const Plate: React.FC<{
  src: string;
  filter?: string;
  scale?: number;
  x?: number;
  y?: number;
  origin?: string;
}> = ({ src, filter, scale = 1, x = 0, y = 0, origin = "50% 50%" }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Img
      src={staticFile(src)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        filter,
        transform: `translate(${x}px, ${y}px) scale(${scale})`,
        transformOrigin: origin,
      }}
    />
  </AbsoluteFill>
);

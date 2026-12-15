import React from "react";
import { C } from "../brand/tokens";

// Custom line-icon set, drawn for this film on a 24-unit grid, 1.75 stroke, round caps.
// Every icon takes a `draw` (0..1) for stroke-on animation via pathLength.
type IconProps = { size: number; color?: string; stroke?: number; draw?: number; style?: React.CSSProperties };

const Svg: React.FC<IconProps & { children: React.ReactNode }> = ({ size, color = C.red, stroke = 1.75, style, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", overflow: "visible", ...style }}>
    {children}
  </svg>
);

const P: React.FC<{ d: string; draw?: number; fill?: string }> = ({ d, draw = 1, fill }) => (
  <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} fill={fill ?? "none"} />
);

export const IconSearch: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M10.5 3.5a7 7 0 1 1 0 14a7 7 0 1 1 0-14Z" />
    <P draw={p.draw} d="M15.6 15.6 20.5 20.5" />
  </Svg>
);

export const IconSend: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M21 3 10.2 13.8" />
    <P draw={p.draw} d="M21 3 14.4 21l-4.2-7.2L3 9.6 21 3Z" />
  </Svg>
);

export const IconPin: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M12 21.5s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5Z" />
    <P draw={p.draw} d="M12 7.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5Z" />
  </Svg>
);

export const IconTruck: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M2.5 6.5h11v10h-11Z" />
    <P draw={p.draw} d="M13.5 10h4.2l3.3 3.6v2.9h-7.5" />
    <P draw={p.draw} d="M6.5 16.5a1.9 1.9 0 1 1 0 3.8a1.9 1.9 0 1 1 0-3.8Z" />
    <P draw={p.draw} d="M17.2 16.5a1.9 1.9 0 1 1 0 3.8a1.9 1.9 0 1 1 0-3.8Z" />
  </Svg>
);

// Refill: circular arrows around a drop.
export const IconRefill: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3" />
    <P draw={p.draw} d="M4.5 12a7.5 7.5 0 0 1 12.8-5.3" />
    <P draw={p.draw} d="M17.6 3.2v3.6H14" />
    <P draw={p.draw} d="M6.4 20.8v-3.6H10" />
    <P draw={p.draw} d="M12 8.6c1.4 1.7 2.1 2.9 2.1 3.9a2.1 2.1 0 0 1-4.2 0c0-1 .7-2.2 2.1-3.9Z" />
  </Svg>
);

export const IconFlame: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M12 21.5c-3.9 0-6.5-2.6-6.5-6.2c0-3.4 2.4-5.4 3.9-8.3c.5 1.6 1.4 2.6 2.4 3.1c.2-2.9 1.6-5.3 3.6-6.6c-.3 3.1 1.1 4.8 2.3 6.6c.9 1.4 1.3 2.8 1.3 4.6c0 4-3.1 6.8-7 6.8Z" />
    <P draw={p.draw} d="M12 21.5c-1.8 0-3-1.2-3-2.9c0-1.6 1.2-2.6 2.2-4c.4 1 1 1.5 1.6 1.7c.3-.9.7-1.5 1.3-2c.6 1.3.9 2.3.9 3.6c0 2.1-1.3 3.6-3 3.6Z" />
  </Svg>
);

// Cooking kit: burner with pot supports.
export const IconBurner: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M3 15.5h18" />
    <P draw={p.draw} d="M5 15.5v3.5h14v-3.5" />
    <P draw={p.draw} d="M8 15.5 9 12.5h6l1 3" />
    <P draw={p.draw} d="M9.5 10c.6-.8.6-1.6 0-2.5M12 10c.6-1 .6-2 0-3.2M14.5 10c.6-.8.6-1.6 0-2.5" />
  </Svg>
);

export const IconChat: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M4 5.5h16v10.5H10l-4.5 3.8V16H4Z" />
    <P draw={p.draw} d="M8 9.5h8M8 12.5h5" />
  </Svg>
);

export const IconCheck: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M5 12.5 10 17.5 19.5 7" />
  </Svg>
);

export const IconBolt: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M13.5 2.5 5 13.5h6l-1 8 8.5-11h-6l1-8Z" />
  </Svg>
);

export const IconShieldCheck: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M12 2.8 19.5 5.6v5.8c0 4.7-3.2 8.3-7.5 9.8c-4.3-1.5-7.5-5.1-7.5-9.8V5.6Z" />
    <P draw={p.draw} d="M8.6 12.2 11 14.6 15.6 9.8" />
  </Svg>
);

// Lock inside a seal — "Sécurisé".
export const IconSecure: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M6.5 11h11v9.5h-11Z" />
    <P draw={p.draw} d="M8.8 11V8.2a3.2 3.2 0 0 1 6.4 0V11" />
    <P draw={p.draw} d="M12 14.6v2.4" />
  </Svg>
);

export const IconClock: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18Z" />
    <P draw={p.draw} d="M12 7.5V12l3 2" />
  </Svg>
);

// Crossed flame (S03): flame outline + red ring + slash.
export const IconNoFlame: React.FC<{ size: number; draw?: number; flameColor?: string }> = ({ size, draw = 1, flameColor = C.white }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", overflow: "visible" }}>
    <g stroke={flameColor} strokeWidth={2.4} transform="translate(4.2 4.2) scale(0.65)">
      <P d="M12 21.5c-3.9 0-6.5-2.6-6.5-6.2c0-3.4 2.4-5.4 3.9-8.3c.5 1.6 1.4 2.6 2.4 3.1c.2-2.9 1.6-5.3 3.6-6.6c-.3 3.1 1.1 4.8 2.3 6.6c.9 1.4 1.3 2.8 1.3 4.6c0 4-3.1 6.8-7 6.8Z" />
    </g>
    <g stroke={C.red} strokeWidth={2}>
      <P draw={draw} d="M12 1.8a10.2 10.2 0 1 1 0 20.4a10.2 10.2 0 1 1 0-20.4Z" />
      <P draw={draw} d="M4.8 4.8 19.2 19.2" />
    </g>
  </svg>
);

// Generic OS-neutral arrow cursor (no brand).
export const Cursor: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.4} viewBox="0 0 20 28" style={{ display: "block", filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.35))" }}>
    <path d="M2 2 2 22 7.2 17.4 10.6 25.4 14 24 10.7 16.2 17.8 16.2Z" fill={C.white} stroke={C.ink} strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

export const IconTag: React.FC<IconProps> = (p) => (
  <Svg {...p}>
    <P draw={p.draw} d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.7 6.7a1.4 1.4 0 0 1-2 0Z" />
    <P draw={p.draw} d="M8 6.8a1.2 1.2 0 1 1 0 2.4a1.2 1.2 0 1 1 0-2.4Z" />
  </Svg>
);

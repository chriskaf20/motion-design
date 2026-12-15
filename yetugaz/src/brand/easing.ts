import { Easing } from "remotion";
// Custom curves — the motion language of the spot.
export const EASE = {
  enter: Easing.bezier(0.16, 1, 0.3, 1), // fast-out, long settle
  exit: Easing.bezier(0.7, 0, 0.84, 0), // accelerate away
  camera: Easing.bezier(0.65, 0, 0.35, 1), // symmetric dolly
  snap: Easing.bezier(0.2, 0.9, 0.1, 1),
} as const;
export const SPRING = {
  land: { damping: 14, mass: 0.6, stiffness: 140 }, // product landings, controlled overshoot
  soft: { damping: 22, mass: 0.8, stiffness: 120 },
} as const;

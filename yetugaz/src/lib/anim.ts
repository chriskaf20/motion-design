import { Easing, interpolate, spring } from "remotion";
import { EASE } from "../brand/easing";
import TL from "../timeline.json";

export const TIMELINE = TL;
export const EV = TL.events;
export const SC = TL.scenes as unknown as Record<string, [number, number]>;
/** Global event frame → local frame inside a scene. */
export const local = (scene: keyof typeof TL.scenes, globalFrame: number) => globalFrame - SC[scene][0];

/** 0..1 progress between frames a and b with an easing (clamped). */
export const ramp = (f: number, a: number, b: number, easing: (t: number) => number = EASE.enter) =>
  interpolate(f, [a, b], [0, 1], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Spring that starts at frame `start` (0 before). */
export const springAt = (f: number, start: number, cfg: { damping?: number; mass?: number; stiffness?: number } = {}, fps = 60) =>
  f < start ? 0 : spring({ frame: f - start, fps, config: { damping: 14, mass: 0.6, stiffness: 140, ...cfg } });

/** Scene in/out envelope: fades/translates handled by callers; returns [in, out] progress. */
export const inOut = (f: number, dur: number, inLen = 14, outLen = 12) => [ramp(f, 0, inLen), ramp(f, dur - outLen, dur, EASE.exit)] as const;

export const linear = Easing.linear;

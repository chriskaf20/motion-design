import React from "react";

// Soft "premium glass" surface on light backgrounds: frosted white, hairline inner highlight, layered shadow.
export const glass = (radius: number, opts: { tint?: string; strong?: boolean } = {}): React.CSSProperties => ({
  borderRadius: radius,
  background: opts.tint ?? "linear-gradient(160deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.82) 100%)",
  boxShadow: [
    "inset 0 1px 0 rgba(255,255,255,1)",
    "inset 0 -1px 0 rgba(15,15,15,0.05)",
    "0 1px 2px rgba(15,15,15,0.06)",
    `0 ${opts.strong ? 30 : 18}px ${opts.strong ? 70 : 44}px rgba(60,40,30,${opts.strong ? 0.18 : 0.12})`,
  ].join(", "),
  border: "1px solid rgba(255,255,255,0.7)",
  backdropFilter: "blur(18px)",
});

// Dark glass for photographic backgrounds.
export const glassDark = (radius: number): React.CSSProperties => ({
  borderRadius: radius,
  background: "linear-gradient(160deg, rgba(22,21,20,0.72) 0%, rgba(15,15,15,0.55) 100%)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.14), 0 24px 60px rgba(0,0,0,0.35)",
  border: "1px solid rgba(255,255,255,0.10)",
  backdropFilter: "blur(20px)",
});

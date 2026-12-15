// YetuGaz × Atlas Africa Group — brand tokens.
// Colours sampled from the production site (yetugaz-eight.vercel.app) and the official logo.
export const C = {
  red: "#C8181A", // production-site red: accents, CTA, highlight bars
  redDeep: "#A61315",
  logoRed: "#B5191C", // official artwork only, never recoloured
  ink: "#0F0F0F",
  ink2: "#161514",
  paper: "#F4F1EC",
  paper2: "#EAE7E1",
  paper3: "#D6D0C6",
  stone: "#847D74",
  stone2: "#57534E",
  brass: "#B59247",
  white: "#FFFFFF",
  flameBlue: "#3D7BFF",
} as const;

export const FONT = {
  display: "Plus Jakarta Sans",
  mono: "JetBrains Mono",
} as const;

export const VIDEO = { width: 1920, height: 1080, fps: 60, durationInFrames: 1800 } as const;

// Layout grid: 12 columns, 96px margins, 24px gutters, 8px base.
export const GRID = { margin: 96, gutter: 24, base: 8, safeX: 96, safeY: 64 } as const;

// V12 storyboard timing (frames @60fps).
export const SCENES = [
  { id: "S01", name: "Charbon", from: 0, dur: 120 },
  { id: "S02", name: "Plaques", from: 120, dur: 120 },
  { id: "S03", name: "PlusDeGaz", from: 240, dur: 120 },
  { id: "S04", name: "Recherche", from: 360, dur: 180 },
  { id: "S05", name: "Revelation", from: 540, dur: 180 },
  { id: "S06", name: "Bouteilles", from: 720, dur: 240 },
  { id: "S07", name: "Kits", from: 960, dur: 180 },
  { id: "S08", name: "Livraison", from: 1140, dur: 180 },
  { id: "S09", name: "Mobile", from: 1320, dur: 180 },
  { id: "S10", name: "SiteWeb", from: 1500, dur: 120 },
  { id: "S11", name: "Valeurs", from: 1620, dur: 120 },
  { id: "S12", name: "Signature", from: 1740, dur: 60 },
] as const;

// French typography: narrow no-break space before ? ! : ;
export const NNBSP = " ";

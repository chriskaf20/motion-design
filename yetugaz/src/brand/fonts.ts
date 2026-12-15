import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const jakarta = [
  ["500", "normal"], ["500", "italic"],
  ["700", "normal"], ["700", "italic"],
  ["800", "normal"], ["800", "italic"],
] as const;

export const fontsReady = Promise.all([
  ...jakarta.map(([weight, style]) =>
    loadFont({
      family: "Plus Jakarta Sans",
      url: staticFile(`fonts/plus-jakarta-sans-latin-${weight}-${style}.woff2`),
      weight,
      style,
    }),
  ),
  loadFont({ family: "JetBrains Mono", url: staticFile("fonts/jetbrains-mono-latin-500-normal.woff2"), weight: "500" }),
  loadFont({ family: "JetBrains Mono", url: staticFile("fonts/jetbrains-mono-latin-600-normal.woff2"), weight: "600" }),
]);

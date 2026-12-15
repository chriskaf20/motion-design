// Renders QC stills of the animated scenes from one bundle. Usage: node tools/qc_stills.mjs out_dir "S01:0,60,119" "S02:..."
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const [outDir, ...specs] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), enableCaching: true });
for (const spec of specs) {
  const [id, frames] = spec.split(":");
  const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions: { gl: "swangle" } });
  for (const fr of frames.split(",").map(Number)) {
    const t0 = Date.now();
    await renderStill({ serveUrl, composition, frame: fr, output: path.join(outDir, `${id}_${String(fr).padStart(4, "0")}.png`), browserExecutable, chromiumOptions: { gl: "swangle" }, imageFormat: "png" });
    console.log(id, fr, `${Date.now() - t0}ms`);
  }
}

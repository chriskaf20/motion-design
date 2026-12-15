/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import fs from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// Headless Linux has no GPU: SwiftShader-ANGLE gives deterministic WebGL for the 3D cylinder scenes.
Config.setChromiumOpenGlRenderer("swangle");
// Stills/styleframes are PNG.
Config.setStillImageFormat("png");
// This render machine has no access to Remotion's browser CDN: use the preinstalled headless shell when present.
const LOCAL_SHELL = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (fs.existsSync(LOCAL_SHELL)) Config.setBrowserExecutable(LOCAL_SHELL);

import React from "react";
import { Composition, Folder, Still } from "remotion";
import "./brand/fonts";
import { Main } from "./Main";
import { SC, TIMELINE } from "./lib/anim";
import { SCENES } from "./scenes";
import { S01 } from "./styleframes/S01";
import { S02 } from "./styleframes/S02";
import { S03 } from "./styleframes/S03";
import { S04 } from "./styleframes/S04";
import { S05 } from "./styleframes/S05";
import { S06 } from "./styleframes/S06";
import { S07 } from "./styleframes/S07";
import { S08 } from "./styleframes/S08";
import { S09 } from "./styleframes/S09";
import { S10 } from "./styleframes/S10";
import { S11 } from "./styleframes/S11";
import { S12 } from "./styleframes/S12";

// Gate A — approved styleframes (kept as the visual reference for every animated scene).
const FRAMES: React.FC[] = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12];

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="YetuGaz-30s" component={Main} durationInFrames={TIMELINE.durationInFrames} fps={TIMELINE.fps} width={1920} height={1080} defaultProps={{ audio: "mix" as const }} />
    <Folder name="Scenes">
      {SCENES.map(({ id, C }) => (
        <Composition key={id} id={id} component={C} durationInFrames={SC[id][1]} fps={TIMELINE.fps} width={1920} height={1080} />
      ))}
    </Folder>
    <Folder name="Styleframes">
      {FRAMES.map((C, i) => (
        <Still key={i} id={`SF${String(i + 1).padStart(2, "0")}`} component={C} width={1920} height={1080} />
      ))}
    </Folder>
  </>
);

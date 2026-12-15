import React from "react";
import { Still } from "remotion";
import "./brand/fonts";
import { S01 } from "./scenes/S01";
import { S02 } from "./scenes/S02";
import { S03 } from "./scenes/S03";
import { S04 } from "./scenes/S04";
import { S05 } from "./scenes/S05";
import { S06 } from "./scenes/S06";
import { S07 } from "./scenes/S07";
import { S08 } from "./scenes/S08";
import { S09 } from "./scenes/S09";
import { S10 } from "./scenes/S10";
import { S11 } from "./scenes/S11";
import { S12 } from "./scenes/S12";

// Gate A — styleframes. One hero frame per scene, 1920×1080. Animation starts only after approval.
const FRAMES: React.FC[] = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12];

export const RemotionRoot: React.FC = () => (
  <>
    {FRAMES.map((C, i) => (
      <Still key={i} id={`SF${String(i + 1).padStart(2, "0")}`} component={C} width={1920} height={1080} />
    ))}
  </>
);

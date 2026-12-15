import type React from "react";
import { S01 } from "./S01";
import { S02 } from "./S02";
import { S03 } from "./S03";
import { S04 } from "./S04";
import { S05 } from "./S05";
import { S06 } from "./S06";
import { S07 } from "./S07";
import { S08 } from "./S08";
import { S09 } from "./S09";
import { S10 } from "./S10";
import { S11 } from "./S11";
import { S12 } from "./S12";

export const SCENES: { id: string; C: React.FC }[] = [
  { id: "S01", C: S01 }, { id: "S02", C: S02 }, { id: "S03", C: S03 }, { id: "S04", C: S04 },
  { id: "S05", C: S05 }, { id: "S06", C: S06 }, { id: "S07", C: S07 }, { id: "S08", C: S08 },
  { id: "S09", C: S09 }, { id: "S10", C: S10 }, { id: "S11", C: S11 }, { id: "S12", C: S12 },
];

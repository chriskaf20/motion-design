import React from "react";
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile } from "remotion";
import { SC } from "./lib/anim";
import { SCENES } from "./scenes";

// The full 30 s film: each scene placed at its timeline.json in-point. Mix bed is optional
// (props.audio = "mix" (with VO) | "noVO" | "music" | "sfx" | "vo" | "none") so silent and stem versions render from the same source.
export type MainProps = { audio: "mix" | "noVO" | "music" | "sfx" | "vo" | "none" };
const AUDIO = { mix: "audio/mix.wav", noVO: "audio/mix_noVO.wav", music: "audio/music_only.wav", sfx: "audio/sfx_only.wav", vo: "audio/vo_only.wav" } as const;

export const Main: React.FC<MainProps> = ({ audio }) => {
  const src = audio === "none" ? null : AUDIO[audio];
  const has = src !== null && getStaticFiles().some((s) => s.name === src);
  return (
    <AbsoluteFill style={{ background: "#F4F1EC" }}>
      {SCENES.map(({ id, C }) => {
        const [from, dur] = SC[id];
        return (
          <Sequence key={id} from={from} durationInFrames={dur} name={id}>
            <C />
          </Sequence>
        );
      })}
      {has && src && <Audio src={staticFile(src)} />}
    </AbsoluteFill>
  );
};

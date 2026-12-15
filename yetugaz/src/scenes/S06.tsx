import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import { C } from "../brand/tokens";
import { EASE } from "../brand/easing";
import { Bottle, StudioEnv, useCylinders } from "../components/Cylinders";
import { Headline } from "../components/Headline";
import { Plate } from "../components/Plate";
import { LINEUP } from "../styleframes/S06";
import { EV, lerp, local, ramp } from "../lib/anim";
import { Frame, Mono } from "./common";

const DUR = 240;
const PLINTH_H = 0.09;
const LABEL_X = [758, 1132, 1533];

// 0:12–0:16 · Les bouteilles — official GLB, site materials. Bottles drop onto plinths in rhythm (6 → 12 → 35 kg),
// camera dollies in and orbits slightly; real-time shadows land with each bottle.
export const S06: React.FC = () => {
  const f = useCurrentFrame();
  const make = useCylinders();
  const cam = ramp(f, 0, DUR, EASE.camera);
  const camX = lerp(-0.16, -0.30, cam);
  const camZ = lerp(3.65, 3.3, cam);
  const camY = lerp(1.04, 0.96, cam);
  const rot = lerp(-0.45, 0.2, cam);
  const out = ramp(f, DUR - 12, DUR, EASE.exit);
  const lands = EV.s06_lands.map((g) => local("S06", g));
  return (
    <Frame vignette={0.12} seed={f % 8}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${out * -90}px)`, filter: `blur(${out * 10}px)` }}>
        <Plate src="assets/generated/G6_stage.png" filter="saturate(0.95)" scale={1.02 + 0.03 * cam} x={-20 * cam} />
        <ThreeCanvas width={1920} height={1080} linear={false} flat={false} shadows camera={{ fov: 24, position: [camX, camY, camZ], near: 0.1, far: 50 }} style={{ position: "absolute", inset: 0 }}>
          <CameraRig x={camX} y={camY} z={camZ} />
          <StudioEnv intensity={0.9} />
          <ambientLight intensity={0.25} />
          <directionalLight position={[2.4, 3.2, 2.2]} intensity={2.4} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2} shadow-bias={-0.0004} shadow-radius={6} />
          <directionalLight position={[-3, 1.5, 1]} intensity={0.5} color="#FFE8D6" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[12, 12]} />
            <shadowMaterial opacity={0.22} />
          </mesh>
          {LINEUP.map((b, i) => {
            const plinthIn = ramp(f, lands[i] - 26, lands[i] - 6, EASE.enter);
            // gravity fall from above frame, touching down exactly on the land event (SFX sync), then a small decaying bounce
            const FALL = 11;
            const t = Math.min(1, Math.max(0, (f - (lands[i] - FALL)) / FALL));
            const since = f - lands[i];
            const drop = since < 0 ? 1.35 * (1 - t * t) : 0.03 * Math.exp(-since / 6) * Math.abs(Math.sin(since * 0.42));
            const visible = f >= lands[i] - FALL;
            return (
              <group key={b.size} position={[b.x, 0, 0]}>
                <mesh position={[0, (PLINTH_H / 2) * plinthIn, 0]} scale={[1, Math.max(0.001, plinthIn), 1]} castShadow receiveShadow>
                  <cylinderGeometry args={[b.size === "large" ? 0.23 : 0.21, b.size === "large" ? 0.235 : 0.215, PLINTH_H, 96]} />
                  <meshPhysicalMaterial color="#E6DFD4" roughness={0.7} clearcoat={0.1} />
                </mesh>
                {make && visible && <Bottle make={make} size={b.size} position={[0, PLINTH_H + drop, 0]} rotationY={rot - i * 0.15} />}
              </group>
            );
          })}
        </ThreeCanvas>
        <div style={{ position: "absolute", left: 120, top: 110 }}>
          <Headline size={84} color={C.ink} rotate={-3} frame={f} start={4} stagger={5} lines={[[{ t: "Des bouteilles adaptées" }], [{ t: "à tous vos " }, { t: "besoins", hl: true }]]} />
        </div>
        {LINEUP.map((b, i) => {
          const p = ramp(f, lands[i] + 4, lands[i] + 22);
          return (
            <Mono key={b.label} size={22} color={C.ink} style={{ position: "absolute", top: 932, left: LABEL_X[i] - 10 * cam, transform: `translate(-50%, ${(1 - p) * 14}px)`, opacity: p, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 10, height: 10, borderRadius: 5, background: C.red, border: `1.5px solid ${C.paper}` }} />
              {b.label}
            </Mono>
          );
        })}
      </div>
    </Frame>
  );
};

// Keeps the camera looking at the lineup while it dollies (R3F camera prop only sets initial position).
const CameraRig: React.FC<{ x: number; y: number; z: number }> = ({ x, y, z }) => {
  const { camera } = useThree();
  camera.position.set(x, y, z);
  camera.lookAt(x, 0.45, 0);
  camera.updateProjectionMatrix();
  return null;
};

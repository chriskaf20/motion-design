import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { C } from "../brand/tokens";
import { Bottle, StudioEnv, useCylinders, type Size } from "../components/Cylinders";
import { Headline } from "../components/Headline";
import { Plate } from "../components/Plate";
import { Frame, Mono } from "./common";

// Lineup: true relative sizes, left→right 6 / 12 / 35 kg.
export const LINEUP: { size: Size; x: number; label: string }[] = [
  { size: "small", x: -0.52, label: "6 KG" },
  { size: "medium", x: 0.0, label: "12 KG" },
  { size: "large", x: 0.56, label: "35 KG" },
];
const PLINTH_H = 0.09;

export const CylinderLineup: React.FC<{ rot?: number; camX?: number }> = ({ rot = -0.35, camX = 0 }) => {
  const make = useCylinders();
  return (
    <ThreeCanvas width={1920} height={1080} linear={false} flat={false} shadows camera={{ fov: 24, position: [camX - 0.24, 1.0, 3.45], near: 0.1, far: 50 }} style={{ position: "absolute", inset: 0 }} onCreated={({ camera }) => camera.lookAt(camX - 0.24, 0.45, 0)}>
      <StudioEnv intensity={0.9} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[2.4, 3.2, 2.2]} intensity={2.4} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2} shadow-bias={-0.0004} shadow-radius={6} />
      <directionalLight position={[-3, 1.5, 1]} intensity={0.5} color="#FFE8D6" />
      {/* shadow catcher floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <shadowMaterial opacity={0.22} />
      </mesh>
      {LINEUP.map((b) => (
        <group key={b.size} position={[b.x, 0, 0]}>
          <mesh position={[0, PLINTH_H / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[b.size === "large" ? 0.23 : 0.21, b.size === "large" ? 0.235 : 0.215, PLINTH_H, 96]} />
            <meshPhysicalMaterial color="#E6DFD4" roughness={0.7} clearcoat={0.1} />
          </mesh>
          {make && <Bottle make={make} size={b.size} position={[0, PLINTH_H, 0]} rotationY={rot} />}
        </group>
      ))}
    </ThreeCanvas>
  );
};

// 0:12–0:16 · Les bouteilles — official 3D model, site materials.
export const S06: React.FC = () => (
  <Frame vignette={0.12}>
    <Plate src="assets/generated/G6_stage.png" filter="saturate(0.95)" />
    <CylinderLineup rot={0} />
    <div style={{ position: "absolute", left: 120, top: 110 }}>
      <Headline size={84} color={C.ink} rotate={-3} lines={[[{ t: "Des bouteilles adaptées" }], [{ t: "à tous vos " }, { t: "besoins", hl: true }]]} />
    </div>
    {LINEUP.map((b, i) => (
      <Mono key={b.label} size={22} color={C.ink} style={{ position: "absolute", top: 932, left: [758, 1132, 1533][i], transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 10, height: 10, borderRadius: 5, background: C.red, border: `1.5px solid ${C.paper}` }} />
        {b.label}
      </Mono>
    ))}
  </Frame>
);

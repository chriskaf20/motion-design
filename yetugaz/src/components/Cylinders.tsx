import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Official YetuGaz cylinder model (production site asset) with the production site's own material spec,
// so the film's bottles match what customers see on yetugaz-eight.vercel.app.
export type Size = "small" | "medium" | "large";
const GROUP: Record<Size, string> = { small: "BOTTLE_small", medium: "BOTTLE_medium", large: "BOTTLE_large" };

const makeMaterials = (logoTex: THREE.Texture) => ({
  paint: new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#BE191B"), roughness: 0.35, metalness: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.22, reflectivity: 0.72, envMapIntensity: 1.15 }),
  brass: new THREE.MeshStandardMaterial({ color: new THREE.Color("#D4AE54"), metalness: 0.95, roughness: 0.15, envMapIntensity: 1.35 }),
  iron: new THREE.MeshStandardMaterial({ color: new THREE.Color("#222120"), metalness: 0.62, roughness: 0.44, envMapIntensity: 0.95 }),
  plastic: new THREE.MeshStandardMaterial({ color: new THREE.Color("#181817"), metalness: 0.12, roughness: 0.38, envMapIntensity: 0.85 }),
  logo: new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, alphaTest: 0.04, roughness: 0.32, metalness: 0.08, envMapIntensity: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }),
});

const assign = (root: THREE.Object3D, m: ReturnType<typeof makeMaterials>) =>
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.castShadow = true;
    o.receiveShadow = true;
    const n = o.name.toLowerCase();
    const mn: string = (o.material as THREE.Material)?.name ?? "";
    o.material = n.includes("logo") || mn.includes("LOGO") ? m.logo
      : n.includes("valve_handwheel") || mn.includes("plastic") ? m.plastic
      : n.includes("valve") || mn.includes("brass") ? m.brass
      : n.includes("pot_support") || n.includes("burner") || mn.includes("iron") ? m.iron
      : m.paint;
  });

// Loads GLB + official white logo once; returns a factory of cloned bottle groups.
export const useCylinders = () => {
  const [handle] = useState(() => delayRender("Load cylinder GLB + logo"));
  const [state, setState] = useState<{ scene: THREE.Group; mats: ReturnType<typeof makeMaterials> } | null>(null);
  useEffect(() => {
    const img = new Image();
    img.src = staticFile("assets/brand/logo-white.png");
    const imgReady = new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; });
    const glb = new GLTFLoader().loadAsync(staticFile("assets/products/bonbonnes-yetugaz.glb"));
    Promise.all([imgReady, glb]).then(([, gltf]) => {
      const cv = document.createElement("canvas");
      cv.width = 2048; cv.height = 1024;
      const ctx = cv.getContext("2d")!;
      const s = Math.min((cv.width * 0.84) / img.naturalWidth, (cv.height * 0.78) / img.naturalHeight);
      const w = img.naturalWidth * s, h = img.naturalHeight * s;
      ctx.drawImage(img, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      tex.flipY = false;
      const mats = makeMaterials(tex);
      assign(gltf.scene, mats);
      setState({ scene: gltf.scene, mats });
      continueRender(handle);
    }).catch((e) => { console.error(e); continueRender(handle); });
  }, [handle]);
  return useMemo(() => {
    if (!state) return null;
    return (size: Size) => {
      const g = state.scene.getObjectByName(GROUP[size]);
      return g ? g.clone(true) : null;
    };
  }, [state]);
};

// Neutral studio reflections (RoomEnvironment), as on the production site.
export const StudioEnv: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = intensity;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    return () => { env.dispose(); pmrem.dispose(); };
  }, [gl, scene, intensity]);
  return null;
};

export const Bottle: React.FC<{ make: (s: Size) => THREE.Object3D | null; size: Size; position?: [number, number, number]; rotationY?: number; scale?: number }> = ({ make, size, position = [0, 0, 0], rotationY = 0, scale = 1 }) => {
  const obj = useMemo(() => make(size), [make, size]);
  if (!obj) return null;
  return <primitive object={obj} position={position} rotation={[0, rotationY, 0]} scale={scale} />;
};

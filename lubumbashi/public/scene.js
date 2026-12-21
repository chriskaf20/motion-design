// Scène 3D de Lubumbashi : sol (relief + satellite + carte), bâtiments animables, cheminée, lumière.
// Tous les réglages visuels passent par l'objet U (uniforms), piloté par la timeline de main.js.
import * as THREE from './vendor/three.module.js';

const lin = (hex) => new THREE.Color(hex);   // couleurs en sRGB, converties en linéaire par three.js

export async function createScene({ W, H, container }) {
  const S = await (await fetch('data/scene.json')).json();
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1d1830');
  scene.fog = new THREE.Fog('#1d1830', 6000, 22000);
  const camera = new THREE.PerspectiveCamera(36, W / H, 5, 60000);

  // ------------------------------------------------------------------ uniforms partagés
  const U = {
    uExag: { value: 1.4 },          // exagération verticale du relief
    uRise: { value: 1 },            // 0 = empreintes à plat, 1 = bâtiments élevés (vague depuis le centre)
    uFlatH: { value: 3.5 },         // hauteur unique (étape « une hauteur pour tous »)
    uHMix: { value: 1 },            // 0 = hauteur unique, 1 = hauteurs estimées
    uOutline: { value: 0 },         // 1 = empreintes colorées (carte 2D)
    uOutlineCol: { value: lin('#b9a8ff') },
    uSat: { value: 1 },             // photo satellite (sol + toits)
    uRelief: { value: 0 },          // fond violet + courbes de niveau
    uWater: { value: 0 }, uRoads: { value: 0 },
    uReveal: { value: 1e5 }, uRevealC: { value: new THREE.Vector2(0, 0) },
    uWaterReveal: { value: 1e5 },
    uGround: { value: lin('#6f6a66') },
    uGroundLight: { value: 0 },     // sol clair « papier » (étape routes)
    uClay: { value: lin('#efebe4') },
    uHiId: { value: -1 }, uHiAmt: { value: 0 }, uHiId2: { value: -1 },
    uHiCol: { value: lin('#a58bff') },
    uGreen: { value: 0 },           // hauteurs estimées en vert (étape hauteurs)
    uGreenC: { value: new THREE.Vector2(0, 0) }, uGreenR: { value: 0 },
    uDim: { value: 0 },             // assombrit la ville (2D violette)
    uSink: { value: 0 },            // enfonce les bâtiments sous le sol (m)
  };

  // ------------------------------------------------------------------ lumière
  const sunDir = new THREE.Vector3(-0.55, 0.62, -0.56).normalize();   // soleil au nord-ouest (hémisphère sud)
  const sun = new THREE.DirectionalLight('#fff4e6', 3.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.bias = -0.00004;
  sun.shadow.normalBias = 0.5;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight('#d9defc', '#6b5f55', 0.85);
  scene.add(hemi);

  // ------------------------------------------------------------------ sol
  const terr = new Float32Array(await (await fetch('data/terrain.bin')).arrayBuffer());
  const { nx, nz, step } = S.terrain;
  const groundY = (x, z) => {   // altitude (m au-dessus du DATUM, sans exagération)
    const fx = Math.min(Math.max((x - S.x0) / step, 0), nx - 1.001), fz = Math.min(Math.max((z - S.z0) / step, 0), nz - 1.001);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const t = (a, b) => terr[b * nx + a];
    return t(i, j) * (1 - u) * (1 - v) + t(i + 1, j) * u * (1 - v) + t(i, j + 1) * (1 - u) * v + t(i + 1, j + 1) * u * v;
  };

  const texLoader = new THREE.TextureLoader();
  const loadTex = (url, srgb) => new Promise((res, rej) => texLoader.load(url, (t) => {
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 4; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    res(t);
  }, undefined, rej));

  const groundGroup = new THREE.Group(); scene.add(groundGroup);
  const seg = Math.round(S.tile / step);
  const groundMats = [];
  const tilePromises = [];
  for (let r = 0; r < S.rows; r++) for (let c = 0; c < S.cols; c++) {
    tilePromises.push((async () => {
      const [sat, map] = await Promise.all([loadTex(`data/sat_${c}_${r}.jpg`, true), loadTex(`data/map_${c}_${r}.png`, false)]);
      const g = new THREE.PlaneGeometry(S.tile, S.tile, seg, seg);
      g.rotateX(-Math.PI / 2);
      const p = g.attributes.position;
      const ox = S.x0 + (c + 0.5) * S.tile, oz = S.z0 + (r + 0.5) * S.tile;
      for (let k = 0; k < p.count; k++) {
        const x = p.getX(k) + ox, z = p.getZ(k) + oz;
        p.setXYZ(k, x, groundY(x, z), z);
      }
      // normales calculées avec une exagération moyenne
      for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) * 1.4);
      g.computeVertexNormals();
      for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) / 1.4);
      g.computeBoundingSphere(); g.boundingSphere.radius += 400;
      const m = new THREE.MeshLambertMaterial({ color: '#ffffff' });
      m.userData.tex = { sat, map };
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, U, { uSatTex: { value: sat }, uMapTex: { value: map } });
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nuniform float uExag;\nvarying vec3 vW;\nvarying float vElev;\nvarying vec2 vTUv;')
          .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position);\nvElev = position.y;\ntransformed.y = position.y * uExag;\nvTUv = uv;')
          .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', `#include <common>
uniform sampler2D uSatTex; uniform sampler2D uMapTex;
uniform float uSat, uRelief, uWater, uRoads, uReveal, uWaterReveal, uGroundLight, uDim;
uniform vec2 uRevealC; uniform vec3 uGround;
varying vec3 vW; varying float vElev; varying vec2 vTUv;
float contour(float v, float step_, float width) {
  float f = v / step_; float w = fwidth(f) * width;
  return 1.0 - smoothstep(0.0, w, abs(fract(f - 0.5) - 0.5));
}`)
          .replace('#include <color_fragment>', `#include <color_fragment>
  vec3 sat = texture2D(uSatTex, vTUv).rgb;
  vec3 mp = texture2D(uMapTex, vTUv).rgb;
  float d = distance(vW.xz, uRevealC);
  float rv = 1.0 - smoothstep(uReveal - 500.0, uReveal, d);
  float wv = 1.0 - smoothstep(uWaterReveal - 300.0, uWaterReveal, d);
  vec3 col = mix(uGround, vec3(0.78, 0.74, 0.67), uGroundLight);
  // relief : fond violet, courbes de niveau tous les 4 m (maîtresses tous les 20 m)
  float c1 = contour(vElev, 4.0, 1.0) * 0.45 + contour(vElev, 20.0, 1.6);
  vec3 rel = mix(vec3(0.045, 0.035, 0.11), vec3(0.85, 0.82, 1.0), clamp(c1, 0.0, 1.0));
  col = mix(col, rel, uRelief);
  col = mix(col, mix(vec3(0.20, 0.17, 0.15), vec3(0.11, 0.10, 0.12), uGroundLight), mp.r * uRoads * rv);
  col = mix(col, vec3(0.30, 0.25, 0.24), mp.b * uRoads * rv * 0.8);
  col = mix(col, sat * 1.18, uSat);
  vec3 water = mix(vec3(0.16, 0.42, 0.78), vec3(0.035, 0.085, 0.10), uSat);
  col = mix(col, water, mp.g * uWater * wv);
  col = mix(col, col * vec3(0.30, 0.27, 0.55), uDim);
  diffuseColor.rgb = col;`);
      };
      const mesh = new THREE.Mesh(g, m);
      mesh.receiveShadow = true;
      groundGroup.add(mesh); groundMats.push(m);
    })());
  }

  {
    const SK = 90000, n = 180;
    const g = new THREE.PlaneGeometry(SK, SK, n, n); g.rotateX(-Math.PI / 2);
    const cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2, p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k) + cx, z = p.getZ(k) + cz; p.setXYZ(k, x, groundY(x, z) - 0.5, z); }
    g.computeVertexNormals();
    const m = new THREE.MeshLambertMaterial({ color: '#ffffff' });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, { uBox: { value: new THREE.Vector4(S.x0 + 1, S.z0 + 1, S.x1 - 1, S.z1 - 1) } });
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uExag;\nvarying vec3 vW;')
        .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position);\ntransformed.y = position.y * uExag;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uSat, uRelief, uGroundLight, uDim; uniform vec3 uGround; uniform vec4 uBox; varying vec3 vW;')
        .replace('#include <color_fragment>', `#include <color_fragment>
  if (vW.x > uBox.x && vW.x < uBox.z && vW.z > uBox.y && vW.z < uBox.w) discard;
  vec3 col = mix(uGround, vec3(0.78, 0.74, 0.67), uGroundLight);
  col = mix(col, vec3(0.045, 0.035, 0.11), uRelief);
  col = mix(col, mix(vec3(0.192, 0.134, 0.078) * 1.18, fogColor, 0.45), uSat);
  col = mix(col, col * vec3(0.30, 0.27, 0.55), uDim);
  diffuseColor.rgb = col;`);
    };
    const skirt = new THREE.Mesh(g, m); skirt.receiveShadow = false; scene.add(skirt);
  }

  // ------------------------------------------------------------------ bâtiments
  const buf = await (await fetch('data/buildings.bin')).arrayBuffer();
  const bVert = `
attribute float aH; attribute vec4 aCol; attribute vec4 aInfo;
uniform float uExag, uRise, uFlatH, uHMix, uSink;
varying vec3 vRoofCol; varying float vRel; varying float vLm; varying vec3 vBW; varying float vGrowR;`;
  const bBegin = `
vec3 transformed = vec3(position);
float isTop = step(0.01, aH);
float rr = clamp((uRise * 1.25 - aInfo.x * 1.0) / 0.25, 0.0, 1.0);
rr = rr * rr * (3.0 - 2.0 * rr);
float hh = mix(uFlatH, aH, uHMix) * rr;
transformed.y = position.y * uExag - 2.0 + isTop * (hh + 3.4) - uSink;
vRel = isTop * (hh + 2.0);
vRoofCol = aCol.rgb; vLm = aCol.a * 255.0; vGrowR = aInfo.y;`;
  const bMat = new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true });
  bMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>' + bVert)
      .replace('#include <begin_vertex>', bBegin)
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvBW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uSat, uOutline, uHiId, uHiId2, uHiAmt, uGreen, uGreenR, uDim;
uniform vec3 uClay, uOutlineCol, uHiCol; uniform vec2 uGreenC;
varying vec3 vRoofCol; varying float vRel; varying float vLm; varying vec3 vBW; varying float vGrowR;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  vec3 wn = normalize(cross(dFdx(vBW), dFdy(vBW)));
  float roof = step(0.6, abs(wn.y));
  vec3 rc = pow(vRoofCol, vec3(2.2));
  vec3 wallSat = mix(vec3(0.62, 0.58, 0.52), rc, 0.25);
  vec3 col = mix(uClay, mix(wallSat, rc * 1.05, roof), uSat);
  // hauteurs estimées : teinte verte dans un rayon
  float gd = distance(vBW.xz, uGreenC);
  float gz = (1.0 - smoothstep(uGreenR - 120.0, uGreenR, gd)) * smoothstep(uGreenR - 900.0, uGreenR - 300.0, gd) * uGreen;
  col = mix(col, vec3(0.30, 0.80, 0.58), gz * (0.45 + 0.4 * roof));
  col = mix(col, col * vec3(0.30, 0.27, 0.55), uDim);
  col = mix(col, uOutlineCol, uOutline);
  float hi = max(1.0 - step(0.5, abs(vLm - uHiId)), 1.0 - step(0.5, abs(vLm - uHiId2))) * step(0.5, vLm);
  col = mix(col, uHiCol, hi * uHiAmt);
  col *= mix(1.0, mix(0.58, 1.0, smoothstep(0.0, 5.0, vRel)), (1.0 - roof) * (1.0 - uOutline));
  diffuseColor.rgb = col;`);
  };
  const bDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  bDepth.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>' + bVert)
      .replace('#include <begin_vertex>', bBegin);
  };
  const cityGroup = new THREE.Group(); scene.add(cityGroup);
  for (const e of S.chunks) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf, e.pos, e.verts * 3), 3));
    g.setAttribute('aH', new THREE.BufferAttribute(new Float32Array(buf, e.h, e.verts), 1));
    g.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(buf, e.col, e.verts * 4), 4, true));
    g.setAttribute('aInfo', new THREE.BufferAttribute(new Uint8Array(buf, e.info, e.verts * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(e.u32 ? new Uint32Array(buf, e.idx, e.tris * 3) : new Uint16Array(buf, e.idx, e.tris * 3), 1));
    const cx = S.x0 + (e.cx + 0.5) * S.chunk, cz = S.z0 + (e.cz + 0.5) * S.chunk;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, (e.y0 + e.y1) * 0.7, cz), S.chunk * 0.75 + 60);
    const mesh = new THREE.Mesh(g, bMat);
    mesh.customDepthMaterial = bDepth;
    mesh.castShadow = mesh.receiveShadow = true;
    cityGroup.add(mesh);
  }

  // ------------------------------------------------------------------ la grande cheminée (Gécamines)
  const lmk = Object.fromEntries(S.landmarks.map((l) => [l.id, l]));
  const ch = lmk[5];
  const chimney = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 6.2, 112, 40, 1, true),
    new THREE.MeshLambertMaterial({ color: '#8d7f76' }));
  shaft.position.y = 56;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(3.75, 3.9, 5, 40, 1, true), new THREE.MeshLambertMaterial({ color: '#3b3433' }));
  band.position.y = 109.5;
  const rim = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.75, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#1a1515' }));
  rim.position.y = 112;
  for (const m of [shaft, band, rim]) { m.castShadow = true; m.receiveShadow = true; chimney.add(m); }
  chimney.position.set(ch.x, 0, ch.z);
  chimney.userData.baseY = groundY(ch.x, ch.z);
  scene.add(chimney);

  await Promise.all(tilePromises);

  // ------------------------------------------------------------------ caméra orbitale
  const cam = { tx: 0, ty: 0, tz: 0, d: 3000, az: 0, el: 35, fov: 36 };
  const fogK = { n: 1.25, f: 4.2 };
  const tgt = new THREE.Vector3();
  function applyCam() {
    const el = THREE.MathUtils.degToRad(cam.el), az = THREE.MathUtils.degToRad(cam.az);
    tgt.set(cam.tx, cam.ty * U.uExag.value, cam.tz);
    camera.position.set(tgt.x + cam.d * Math.cos(el) * Math.sin(az), tgt.y + cam.d * Math.sin(el), tgt.z + cam.d * Math.cos(el) * Math.cos(az));
    // ne jamais passer sous le sol
    const gy = groundY(camera.position.x, camera.position.z) * U.uExag.value + 25;
    if (camera.position.y < gy) camera.position.y = gy;
    camera.lookAt(tgt);
    camera.fov = cam.fov;
    camera.near = Math.max(2, cam.d * 0.012);
    camera.far = Math.max(15000, cam.d * 8);
    camera.updateProjectionMatrix();
    scene.fog.near = cam.d * fogK.n; scene.fog.far = cam.d * fogK.f + 3000;
    sun.castShadow = cam.d < 5200;
    // ombres centrées sur la zone regardée
    const half = THREE.MathUtils.clamp(cam.d * 0.95, 350, 8000);
    const sc = sun.shadow.camera;
    sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half;
    sc.near = 10; sc.far = 12000; sc.updateProjectionMatrix();
    const ahead = new THREE.Vector3(tgt.x - camera.position.x, 0, tgt.z - camera.position.z).normalize().multiplyScalar(half * 0.25);
    sun.target.position.copy(tgt).add(ahead);
    sun.position.copy(sun.target.position).addScaledVector(sunDir, 6000);
    sun.target.updateMatrixWorld();
  }
  function render() {
    applyCam();
    // cheminée : suit l'exagération et la montée des bâtiments
    const rise = THREE.MathUtils.clamp((U.uRise.value * 1.25 - 0.1) / 0.25, 0, 1);
    chimney.position.y = chimney.userData.baseY * U.uExag.value - 2 - U.uSink.value * 10;
    chimney.scale.y = Math.max(0.001, rise);
    chimney.visible = rise > 0.002;
    renderer.render(scene, camera);
  }
  const v = new THREE.Vector3();
  function project(x, y, z) {
    v.set(x, y, z).project(camera);
    return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, ok: v.z < 1 && v.z > -1 };
  }
  return { THREE, S, U, cam, fogK, render, project, groundY, scene, camera, renderer, sun, hemi, lmk, chimney };
}

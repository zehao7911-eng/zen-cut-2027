import * as THREE from '../vendor/three.module.min.js';
import { createBeveledBlockGeo } from './slicer.js?v=4';

export const BOARD_Y = 0.0;

// Creates crisp architectural beveled 3D shapes for the solid 24k champagne-gold "2027" monument!
function createDigit2Shape(w = 0.42, h = 0.68, t = 0.095) {
  const s = new THREE.Shape();
  const r = w * 0.5;
  s.moveTo(-r, -h * 0.5);
  s.lineTo(r, -h * 0.5);
  s.lineTo(r, -h * 0.5 + t);
  s.lineTo(-r + t * 1.45, -h * 0.5 + t);
  s.bezierCurveTo(-r * 0.15, -h * 0.12, r * 1.05, h * 0.02, r, h * 0.25);
  s.bezierCurveTo(r, h * 0.44, r * 0.55, h * 0.5, 0, h * 0.5);
  s.bezierCurveTo(-r * 0.58, h * 0.5, -r, h * 0.41, -r, h * 0.20);
  s.lineTo(-r + t * 1.08, h * 0.20);
  s.bezierCurveTo(-r + t * 1.08, h * 0.33, -r * 0.42, h * 0.5 - t, 0, h * 0.5 - t);
  s.bezierCurveTo(r * 0.44, h * 0.5 - t, r - t * 1.08, h * 0.35, r - t * 1.08, h * 0.24);
  s.bezierCurveTo(r - t * 1.08, h * 0.08, -r * 0.35, -h * 0.06, -r, -h * 0.5 + t * 0.85);
  s.closePath();
  return s;
}

function createDigit0Shape(w = 0.44, h = 0.68, t = 0.095) {
  const s = new THREE.Shape();
  const rx = w * 0.5;
  const ry = h * 0.5;
  s.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
  const hole = new THREE.Path();
  hole.absellipse(0, 0, rx - t, ry - t * 1.08, 0, Math.PI * 2, true, 0);
  s.holes.push(hole);
  return s;
}

function createDigit7Shape(w = 0.42, h = 0.68, t = 0.095) {
  const s = new THREE.Shape();
  const r = w * 0.5;
  const hy = h * 0.5;
  s.moveTo(-r, hy);
  s.lineTo(r, hy);
  s.lineTo(r, hy - t * 0.95);
  s.lineTo(-r * 0.14, -hy);
  s.lineTo(-r * 0.14 - t * 1.15, -hy);
  s.lineTo(r - t * 1.15, hy - t);
  s.lineTo(-r, hy - t);
  s.closePath();
  return s;
}

export function createGold2027Monument(envMap) {
  const group = new THREE.Group();

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xdfa32c,
    metalness: 0.94,
    roughness: 0.18,
    emissive: 0x3b2102,
    emissiveIntensity: 0.09,
    envMap,
    envMapIntensity: 1.65,
  });

  const extrudeOpts = {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.016,
    bevelSegments: 3,
    curveSegments: 24,
  };

  const specs = [
    { shape: createDigit2Shape(0.35, 0.62, 0.084), x: -0.63 },
    { shape: createDigit0Shape(0.37, 0.62, 0.084), x: -0.21 },
    { shape: createDigit2Shape(0.35, 0.62, 0.084), x: 0.21 },
    { shape: createDigit7Shape(0.35, 0.62, 0.084), x: 0.63 },
  ];

  const digits = [];
  for (const sp of specs) {
    const geo = new THREE.ExtrudeGeometry(sp.shape, extrudeOpts);
    geo.center();
    const mesh = new THREE.Mesh(geo, goldMat);
    mesh.position.set(sp.x, 0.44, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    digits.push(mesh);
  }

  // Two-tone architectural brushed-bronze plinth with delicate ceremonial Mizuhiki vermilion lacquer inlay
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0xb98222,
    metalness: 0.90,
    roughness: 0.26,
    envMap,
    envMapIntensity: 1.35,
  });
  const plinth = new THREE.Mesh(createBeveledBlockGeo(1.70, 0.078, 0.28, 0.018, 3, false), plinthMat);
  plinth.position.set(0, 0.044, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const mizuhiki = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.012, 0.012),
    new THREE.MeshStandardMaterial({ color: 0xcf2f22, roughness: 0.36, metalness: 0.12 })
  );
  mizuhiki.position.set(0, 0.044, 0.138);
  group.add(mizuhiki);

  const dot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.024, 18),
    new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.42, metalness: 0.06 })
  );
  dot.rotation.x = Math.PI * 0.5;
  dot.position.set(0.86, 0.16, 0.085);
  group.add(dot);

  return { group, goldMat, digits };
}

// Forged Japanese Damascus Yanagiba Chef Knife (Rests gracefully on foreground cedar rest, lifts into 3/4 chef stance on drag!)
function createYanagibaKnife(tex) {
  const knife = new THREE.Group();

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, -0.022);
  bladeShape.lineTo(1.68, -0.010);
  bladeShape.quadraticCurveTo(2.08, 0.025, 2.30, 0.155);
  bladeShape.quadraticCurveTo(1.96, 0.195, 1.48, 0.185);
  bladeShape.lineTo(0, 0.175);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2,
  });
  bladeGeo.translate(-0.72, -0.08, -0.009);
  const bPos = bladeGeo.attributes.position;
  const bUv = bladeGeo.attributes.uv;
  for (let i = 0; i < bPos.count; i++) {
    const u = Math.max(0, Math.min(1, (bPos.getX(i) + 0.72) / 2.32));
    const v = Math.max(0, Math.min(1, 1.0 - (bPos.getY(i) + 0.11) / 0.24));
    bUv.setXY(i, u, v);
  }
  bUv.needsUpdate = true;

  const bladeMat = new THREE.MeshStandardMaterial({
    map: tex.damascus,
    color: 0xffffff,
    metalness: 0.90,
    roughness: 0.19,
    envMap: tex.env,
    envMapIntensity: 1.78,
  });
  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.castShadow = true;
  knife.add(blade);

  const edgeStrip = new THREE.Mesh(
    new THREE.BoxGeometry(2.02, 0.012, 0.026),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  edgeStrip.position.set(0.34, -0.092, 0);
  knife.add(edgeStrip);

  const bolster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.072, 0.19, 8),
    new THREE.MeshStandardMaterial({ color: 0x221d1a, roughness: 0.28, metalness: 0.14, envMap: tex.env })
  );
  bolster.rotation.z = Math.PI * 0.5;
  bolster.position.set(-0.81, 0.012, 0);
  knife.add(bolster);

  const ring = new THREE.Mesh(
    new THREE.CylinderGeometry(0.073, 0.073, 0.024, 8),
    new THREE.MeshStandardMaterial({ color: 0xdca12c, metalness: 0.92, roughness: 0.22, envMap: tex.env })
  );
  ring.rotation.z = Math.PI * 0.5;
  ring.position.set(-0.91, 0.012, 0);
  knife.add(ring);

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.070, 0.078, 0.72, 8),
    new THREE.MeshStandardMaterial({ map: tex.hinoki.map, color: 0xedd3ac, roughness: 0.54, metalness: 0.02 })
  );
  handle.rotation.z = Math.PI * 0.5;
  handle.position.set(-1.28, 0.012, 0);
  handle.castShadow = true;
  knife.add(handle);

  return knife;
}

// Sculpted Japanese New Year Daidai Tangerine + Twin Emerald Leaves (Perches atop Act IV Kagami Mochi & pops off on Cut 1!)
function createDaidaiTangerine(envMap) {
  const g = new THREE.Group();
  const fruitGeo = new THREE.SphereGeometry(0.145, 22, 16);
  fruitGeo.scale(1.06, 0.84, 1.06);
  const fruit = new THREE.Mesh(
    fruitGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0xea6d1c,
      roughness: 0.30,
      metalness: 0.02,
      clearcoat: 0.72,
      clearcoatRoughness: 0.22,
      envMap,
      envMapIntensity: 0.85,
    })
  );
  fruit.castShadow = true;
  g.add(fruit);

  // Calyx & slender brown stem
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.010, 0.014, 0.065, 8),
    new THREE.MeshStandardMaterial({ color: 0x4b3322, roughness: 0.82 })
  );
  stem.position.y = 0.135;
  stem.rotation.z = 0.14;
  g.add(stem);

  // Sculpted tapered dark-emerald citrus leaf
  const ls = new THREE.Shape();
  ls.moveTo(0, 0);
  ls.bezierCurveTo(0.055, 0.032, 0.125, 0.028, 0.175, 0.0);
  ls.bezierCurveTo(0.125, -0.028, 0.055, -0.032, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(ls, 8);
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x2d5e34,
    roughness: 0.36,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const leaf1 = new THREE.Mesh(leafGeo, leafMat);
  leaf1.position.set(0.01, 0.142, 0);
  leaf1.rotation.set(-0.45, 0.32, 0.22);
  g.add(leaf1);

  const leaf2 = new THREE.Mesh(leafGeo, leafMat);
  leaf2.scale.setScalar(0.72);
  leaf2.position.set(-0.005, 0.138, 0.01);
  leaf2.rotation.set(-0.35, 2.55, -0.18);
  g.add(leaf2);

  g.visible = false;
  return g;
}

// Handcrafted Botanical Winter Plum Blossom Geometry (Delicate cupped thin petals + golden stamens)
function createPlumPetalGeo() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(-0.026, 0.012, -0.036, 0.046, -0.014, 0.064);
  s.bezierCurveTo(0.0, 0.072, 0.014, 0.072, 0.014, 0.064);
  s.bezierCurveTo(0.036, 0.046, 0.026, 0.012, 0, 0);
  const geo = new THREE.ShapeGeometry(s, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = Math.sin((y / 0.07) * Math.PI) * 0.010 + (x * x) * 1.4;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createIkebanaVase(tex) {
  const g = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.23, 0.0),
    new THREE.Vector2(0.30, 0.28),
    new THREE.Vector2(0.25, 0.70),
    new THREE.Vector2(0.135, 1.06),
    new THREE.Vector2(0.155, 1.24),
    new THREE.Vector2(0.118, 1.25),
    new THREE.Vector2(0.105, 1.02),
  ];
  const vaseMat = new THREE.MeshStandardMaterial({
    color: 0x2c2927,
    bumpMap: tex.ceramicBump,
    bumpScale: 0.022,
    roughness: 0.42,
    metalness: 0.14,
    envMap: tex.env,
    envMapIntensity: 0.95,
  });
  const vase = new THREE.Mesh(new THREE.LatheGeometry(profile, 32), vaseMat);
  vase.castShadow = true;
  vase.receiveShadow = true;
  g.add(vase);

  const baseRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.232, 0.228, 0.032, 28),
    new THREE.MeshStandardMaterial({ color: 0x625447, roughness: 0.88 })
  );
  baseRing.position.y = 0.016;
  g.add(baseRing);

  const branchMat = new THREE.MeshStandardMaterial({ color: 0x453025, roughness: 0.86, metalness: 0.0 });
  const curve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 1.08, 0),
    new THREE.Vector3(0.09, 1.56, 0.05),
    new THREE.Vector3(0.42, 2.02, 0.11),
    new THREE.Vector3(0.86, 2.26, 0.07),
  ]);
  const branch1 = new THREE.Mesh(new THREE.TubeGeometry(curve1, 22, 0.020, 7, false), branchMat);
  branch1.castShadow = true;
  g.add(branch1);

  const curve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.16, 1.66, 0.06),
    new THREE.Vector3(-0.08, 2.08, 0.04),
    new THREE.Vector3(-0.24, 2.40, -0.02),
  ]);
  const branch2 = new THREE.Mesh(new THREE.TubeGeometry(curve2, 16, 0.014, 6, false), branchMat);
  g.add(branch2);

  const petalGeo = createPlumPetalGeo();
  const petalRed = new THREE.MeshStandardMaterial({ color: 0xd43829, roughness: 0.44, side: THREE.DoubleSide });
  const petalBlush = new THREE.MeshStandardMaterial({ color: 0xfff5ec, roughness: 0.40, side: THREE.DoubleSide });
  const calyxMat = new THREE.MeshStandardMaterial({ color: 0x5c2e24, roughness: 0.72 });
  const stamenMat = new THREE.MeshBasicMaterial({ color: 0xf4cf72 });
  const stamenDotGeo = new THREE.SphereGeometry(0.006, 6, 4);

  const blossoms = [
    [0.34, 1.94, 0.13, true,  0.22, -0.15, 1.48],
    [0.62, 2.15, 0.12, false, -0.18, 0.20, 1.38],
    [0.83, 2.25, 0.09, true,  0.10, -0.25, 1.28],
    [-0.10, 2.14, 0.06, false, 0.24, 0.18, 1.40],
    [-0.23, 2.38, 0.01, true, -0.16, 0.12, 1.30],
  ];
  for (const [bx, by, bz, isRed, rx, ry, sc] of blossoms) {
    const fl = new THREE.Group();
    fl.position.set(bx, by, bz);
    fl.rotation.set(rx, ry, 0);
    fl.scale.setScalar(sc);
    for (let p = 0; p < 5; p++) {
      const holder = new THREE.Group();
      holder.rotation.z = (p / 5) * Math.PI * 2;
      const pet = new THREE.Mesh(petalGeo, isRed ? petalRed : petalBlush);
      pet.rotation.x = -0.32;
      holder.add(pet);
      fl.add(holder);
    }
    for (let s = 0; s < 5; s++) {
      const sa = (s / 5) * Math.PI * 2 + 0.3;
      const tip = new THREE.Mesh(stamenDotGeo, stamenMat);
      tip.position.set(Math.cos(sa) * 0.015, Math.sin(sa) * 0.015, 0.018);
      fl.add(tip);
    }
    const calyx = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), calyxMat);
    calyx.position.z = -0.008;
    fl.add(calyx);
    g.add(fl);
  }

  const budGeo = new THREE.ConeGeometry(0.015, 0.036, 7);
  for (const [ux, uy, uz, rz] of [[0.48, 2.09, 0.09, -0.6], [0.22, 1.80, 0.08, 0.5], [-0.02, 1.98, 0.05, 0.4]]) {
    const bud = new THREE.Mesh(budGeo, petalRed);
    bud.position.set(ux, uy, uz);
    bud.rotation.z = rz;
    g.add(bud);
  }

  return g;
}

function createPorcelainCup(envMap) {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.24, 0.12),
    new THREE.Vector2(0.27, 0.42),
    new THREE.Vector2(0.28, 0.62),
    new THREE.Vector2(0.25, 0.63),
    new THREE.Vector2(0.23, 0.40),
    new THREE.Vector2(0.18, 0.09),
    new THREE.Vector2(0.0, 0.09),
  ];
  const cupMat = new THREE.MeshStandardMaterial({
    color: 0xfbf7f0,
    roughness: 0.20,
    metalness: 0.02,
    envMap,
    envMapIntensity: 0.92,
  });
  const cup = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), cupMat);
  cup.castShadow = true;
  cup.receiveShadow = true;
  g.add(cup);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.265, 0.011, 8, 32),
    new THREE.MeshStandardMaterial({ color: 0x56463a, roughness: 0.46 })
  );
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 0.625;
  g.add(rim);

  const tea = new THREE.Mesh(
    new THREE.CircleGeometry(0.242, 24),
    new THREE.MeshStandardMaterial({ color: 0x5a7c44, roughness: 0.10, metalness: 0.08, envMap, envMapIntensity: 1.25 })
  );
  tea.rotation.x = -Math.PI * 0.5;
  tea.position.y = 0.50;
  g.add(tea);

  return g;
}

export function createZenStudio(scene, tex) {
  const root = new THREE.Group();
  scene.add(root);

  // 1. Architectural Kyoto Morning Shoji Screen Backdrop (Kumiko Lattice + Swaying Bamboo Leaf Shadows + Sunrise Beams)
  const wallUniforms = {
    uTime: { value: 0 },
    uDawn: { value: 0.0 },
  };
  const wallMat = new THREE.ShaderMaterial({
    uniforms: wallUniforms,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vW;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uDawn;
      varying vec2 vUv;
      varying vec3 vW;

      float leafMask(vec2 p, vec2 c, float ang, vec2 rad) {
        vec2 d = p - c;
        float ca = cos(ang), sa = sin(ang);
        vec2 r = vec2(d.x * ca - d.y * sa, d.x * sa + d.y * ca) / rad;
        float taper = 1.0 + 0.35 * r.x * r.x;
        return smoothstep(1.0, 0.22, length(vec2(r.x, r.y * taper)));
      }

      float stemMask(vec2 p, vec2 a, vec2 b, float w) {
        vec2 pa = p - a, ba = b - a;
        float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
        return smoothstep(w, w * 0.25, length(pa - ba * h));
      }

      void main() {
        float hNorm = clamp((vW.y + 1.0) / 6.0, 0.0, 1.0);
        vec3 bot = mix(vec3(0.68, 0.61, 0.52), vec3(0.84, 0.70, 0.48), uDawn);
        vec3 mid = mix(vec3(0.86, 0.80, 0.71), vec3(1.00, 0.88, 0.66), uDawn);
        vec3 top = mix(vec3(0.79, 0.73, 0.65), vec3(0.96, 0.79, 0.56), uDawn);
        vec3 col = mix(bot, mid, smoothstep(0.0, 0.48, hNorm));
        col = mix(col, top, smoothstep(0.48, 1.0, hNorm));

        float shojiZone = smoothstep(0.55, 0.95, vW.y);
        float gx = smoothstep(0.062, 0.018, abs(fract((vW.x + 0.55) / 1.12) - 0.5));
        float gy = smoothstep(0.062, 0.018, abs(fract((vW.y - 0.15) / 0.84) - 0.5));
        float rail = smoothstep(0.095, 0.022, abs(vW.y - 0.95));
        float shojiGrid = max(max(gx, gy) * shojiZone * 0.25, rail * 0.28);

        float sway = sin(uTime * 0.42) * 0.12;
        float diag = vW.x * 0.58 + vW.y * 0.42;
        float beam1 = smoothstep(0.95, 0.0, abs(diag - (1.45 + sway)));
        float beam2 = smoothstep(0.72, 0.0, abs(diag - (2.65 + sway * 0.7)));
        float sunGlow = exp(-length((vW.xy - vec2(1.25, 2.85)) * vec2(0.42, 0.36)) * 1.15);

        float b1 = sin(uTime * 0.85) * 0.08;
        float b2 = cos(uTime * 0.65 + 1.0) * 0.06;
        vec2 wp = vW.xy;
        float bamboo = 0.0;
        bamboo = max(bamboo, stemMask(wp, vec2(2.65, 4.10), vec2(0.85 + b1, 2.05 + b2), 0.045) * 0.72);
        bamboo = max(bamboo, stemMask(wp, vec2(1.55 + b1 * 0.6, 2.88 + b2 * 0.5), vec2(0.35 + b1, 2.65 + b2), 0.032) * 0.65);
        bamboo = max(bamboo, leafMask(wp, vec2(1.18 + b1, 2.85 + b2), -0.45, vec2(0.58, 0.095)));
        bamboo = max(bamboo, leafMask(wp, vec2(0.72 + b1, 2.55 + b2), -0.18, vec2(0.52, 0.088)));
        bamboo = max(bamboo, leafMask(wp, vec2(1.48 + b1, 2.42 + b2), -0.82, vec2(0.54, 0.090)));
        bamboo = max(bamboo, leafMask(wp, vec2(0.52 + b1, 3.18 - b2),  0.32, vec2(0.46, 0.080)) * 0.85);
        bamboo = max(bamboo, leafMask(wp, vec2(1.78 - b2, 3.45 + b1), -0.58, vec2(0.56, 0.092)));
        bamboo = max(bamboo, leafMask(wp, vec2(1.12 - b2, 1.92 + b1), -0.35, vec2(0.44, 0.075)) * 0.78);
        bamboo *= shojiZone;

        col += vec3(0.24, 0.18, 0.10) * (beam1 * 0.44 + beam2 * 0.28);
        col += vec3(0.34, 0.24, 0.10) * sunGlow * (0.42 + uDawn * 0.82);
        col -= vec3(0.22, 0.17, 0.12) * shojiGrid;
        col -= vec3(0.20, 0.18, 0.14) * bamboo * 0.85;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 16), wallMat);
  wall.position.set(0, 2.2, -5.2);
  root.add(wall);

  // 2. Seamless Kyoto Limestone Countertop + Woven Natural Linen Table Runner
  const counterY = -0.34;
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.2, 10),
    new THREE.MeshStandardMaterial({
      map: tex.counter,
      color: 0xf4ede3,
      roughness: 0.90,
      metalness: 0.0,
      envMap: tex.env,
      envMapIntensity: 0.30,
    })
  );
  counter.position.set(0, counterY - 0.1, -0.8);
  counter.receiveShadow = true;
  root.add(counter);

  const runner = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.010, 2.48),
    new THREE.MeshStandardMaterial({
      map: tex.linen,
      color: 0xefe7da,
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  runner.position.set(0, counterY + 0.005, 0.06);
  runner.receiveShadow = true;
  root.add(runner);

  const boardShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.84, 2.12),
    new THREE.MeshBasicMaterial({
      color: 0x2a1f16,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
    })
  );
  boardShadow.rotation.x = -Math.PI * 0.5;
  boardShadow.position.set(0.04, counterY + 0.013, 0.06);
  root.add(boardShadow);

  // 3. Beveled Pale Hinoki Japanese Cypress Cutting Board (`Manaita`) on Twin Cedar Risers
  const boardH = 0.20;
  const boardGeo = createBeveledBlockGeo(2.60, boardH, 1.92, 0.036, 4, false);
  const boardMat = new THREE.MeshStandardMaterial({
    map: tex.hinoki.map,
    bumpMap: tex.hinoki.bumpMap,
    bumpScale: 0.010,
    color: 0xf4e3ca,
    roughness: 0.64,
    metalness: 0.01,
    envMap: tex.env,
    envMapIntensity: 0.35,
  });
  const board = new THREE.Mesh(boardGeo, boardMat);
  board.position.set(0, BOARD_Y - boardH * 0.5, 0.05);
  board.castShadow = true;
  board.receiveShadow = true;
  root.add(board);

  const riserMat = new THREE.MeshStandardMaterial({ color: 0x5c402c, roughness: 0.74, metalness: 0.02 });
  for (const rx of [-0.94, 0.94]) {
    const foot = new THREE.Mesh(createBeveledBlockGeo(0.18, 0.14, 1.58, 0.02, 2, false), riserMat);
    foot.position.set(rx, counterY + 0.075, 0.05);
    foot.castShadow = true;
    foot.receiveShadow = true;
    root.add(foot);
  }

  // Sleek Dark-Cedar Foreground Knife Rest (`Hashioki`) cradling the resting Damascus knife before first touch!
  const knifeRest = new THREE.Mesh(
    createBeveledBlockGeo(0.26, 0.052, 0.095, 0.014, 2, false),
    riserMat
  );
  knifeRest.position.set(0.32, counterY + 0.030, 1.54);
  knifeRest.rotation.y = -0.06;
  knifeRest.castShadow = true;
  knifeRest.receiveShadow = true;
  root.add(knifeRest);

  // Act-Specific Artisanal Board Accents:
  // Act I: 3 miniature translucent frost ice crystals resting near the front-left corner of the Hinoki board
  const iceCrystals = new THREE.Group();
  const miniIceMat = new THREE.MeshPhysicalMaterial({
    color: 0xbce8fc,
    roughness: 0.10,
    metalness: 0.04,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.78,
    envMap: tex.env,
    envMapIntensity: 1.5,
  });
  for (const [cx, cz, s, ry] of [[-1.02, 0.64, 0.085, 0.4], [-0.88, 0.73, 0.055, 1.2], [-1.08, 0.50, 0.048, 2.1]]) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(s, 0), miniIceMat);
    m.scale.set(1.15, 0.68, 0.92);
    m.position.set(cx, BOARD_Y + s * 0.42, cz);
    m.rotation.set(0.2, ry, 0.15);
    m.castShadow = true;
    iceCrystals.add(m);
  }
  root.add(iceCrystals);

  // Act II: Folded white Kyoto Kaishi washi offering paper + slender bamboo Kuromoji wagashi pick
  const kaishiGroup = new THREE.Group();
  const kaishiPaper = new THREE.Mesh(
    createBeveledBlockGeo(2.08, 0.008, 1.24, 0.002, 2, false),
    new THREE.MeshStandardMaterial({ color: 0xfbf7ef, roughness: 0.86, metalness: 0.0 })
  );
  kaishiPaper.position.set(0, BOARD_Y + 0.004, 0.05);
  kaishiPaper.rotation.y = 0.045;
  kaishiPaper.receiveShadow = true;
  kaishiGroup.add(kaishiPaper);

  const kuromoji = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.016, 0.92, 6),
    new THREE.MeshStandardMaterial({ color: 0xd6ba82, roughness: 0.64 })
  );
  kuromoji.rotation.set(0, 0.12, Math.PI * 0.5);
  kuromoji.position.set(0.18, BOARD_Y + 0.020, 0.76);
  kuromoji.castShadow = true;
  kaishiGroup.add(kuromoji);
  kaishiGroup.visible = false;
  root.add(kaishiGroup);

  // Act IV: Matte-black Sumi-Slate lacquer coaster + physical popping Daidai tangerine!
  const slateMatObj = new THREE.Mesh(
    createBeveledBlockGeo(1.66, 0.024, 1.42, 0.008, 2, false),
    new THREE.MeshStandardMaterial({ color: 0x282524, roughness: 0.40, metalness: 0.08, envMap: tex.env, envMapIntensity: 0.52 })
  );
  slateMatObj.position.set(0, BOARD_Y + 0.012, 0.05);
  slateMatObj.receiveShadow = true;
  slateMatObj.visible = false;
  root.add(slateMatObj);

  const daidai = createDaidaiTangerine(tex.env);
  root.add(daidai);
  const daidaiState = {
    popped: false,
    settled: true,
    vel: new THREE.Vector3(),
    angVel: new THREE.Vector3(),
  };

  // Organic Optical Light Caustic Pool on the Hinoki Board
  const causticMat = new THREE.MeshBasicMaterial({
    map: tex.caustic,
    color: 0x6cd6ff,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const causticPool = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 1.66), causticMat);
  causticPool.rotation.x = -Math.PI * 0.5;
  causticPool.position.set(-0.08, BOARD_Y + 0.004, 0.18);
  root.add(causticPool);

  // Crisp subtle vermilion knife-kiss line on the Hinoki board
  const boardMarkMat = new THREE.MeshBasicMaterial({
    color: 0xd93829,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const boardMark = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 0.026), boardMarkMat);
  boardMark.rotation.x = -Math.PI * 0.5;
  boardMark.position.set(0, BOARD_Y + 0.005, 0.05);
  root.add(boardMark);

  // 4. Minimalist Background Tea-Room Props
  const vase = createIkebanaVase(tex);
  vase.position.set(-1.06, counterY, -1.86);
  vase.scale.setScalar(0.92);
  vase.rotation.y = 0.24;
  root.add(vase);

  const cup = createPorcelainCup(tex.env);
  cup.position.set(1.09, counterY, -1.68);
  cup.scale.setScalar(0.92);
  root.add(cup);

  const steams = [];
  for (let i = 0; i < 3; i++) {
    const sm = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.mist,
        color: 0xfffaf2,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    sm.position.set(1.09, counterY + 0.66 + i * 0.26, -1.68);
    sm.scale.set(0.30, 0.38, 1);
    root.add(sm);
    steams.push({ sprite: sm, phase: i * 2.1 });
  }

  // 5. Golden Dawn Halo, Expanding Mizuhiki Aura Ring & Sweeping 24k Jewelry Glint Light for Act V "2027"!
  const dawnHaloMat = new THREE.SpriteMaterial({
    map: tex.glow,
    color: 0xffe090,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dawnHalo = new THREE.Sprite(dawnHaloMat);
  dawnHalo.position.set(0, 0.88, -0.52);
  dawnHalo.scale.set(3.4, 3.0, 1);
  root.add(dawnHalo);

  const dawnRingMat = new THREE.MeshBasicMaterial({
    color: 0xe8b948,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dawnRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 0.965, 48), dawnRingMat);
  dawnRing.position.set(0, 0.56, -0.22);
  dawnRing.visible = false;
  root.add(dawnRing);
  let ringPulse = 0;

  // Sweeping warm champagne PointLight that glides gently across the beveled 24k gold "2027" digits!
  const glintLight = new THREE.PointLight(0xfff1c4, 0.0, 5.2, 1.8);
  glintLight.position.set(0, 0.72, 1.05);
  root.add(glintLight);

  // 6. Forged Damascus Yanagiba Knife (Always tastefully present at rest on foreground cedar stand, lifts into 3/4 chef stance on aim!)
  const knife = createYanagibaKnife(tex);
  const knifeRestPos = new THREE.Vector3(-0.08, counterY + 0.105, 1.54);
  const knifeRestQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.24, Math.PI - 0.08, 0.02, 'YXZ'));
  const knifeRestScale = 0.62;
  knife.position.copy(knifeRestPos);
  knife.quaternion.copy(knifeRestQuat);
  knife.scale.setScalar(knifeRestScale);
  root.add(knife);

  // Sculpted 3D Tapered Steel Slash Crescent Arc
  const arcShape = new THREE.Shape();
  arcShape.moveTo(-2.1, 0);
  arcShape.quadraticCurveTo(0, 0.14, 2.1, 0);
  arcShape.quadraticCurveTo(0, -0.02, -2.1, 0);
  const slashRibbonMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const slashRibbon = new THREE.Mesh(new THREE.ShapeGeometry(arcShape, 18), slashRibbonMat);
  slashRibbon.visible = false;
  root.add(slashRibbon);

  // Luminous Zangeki Razor Seam Glint held cleanly during 135ms anticipation beat!
  const seamGlintMat = new THREE.MeshBasicMaterial({
    color: 0xfff4d0,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const seamGlint = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.028), seamGlintMat);
  seamGlint.visible = false;
  root.add(seamGlint);

  // 7. Ultra-Delicate Floating Kyoto Morning Sunbeam Dust Motes (Subtle Photographic Depth!)
  const dustMotes = [];
  const dustMat = new THREE.SpriteMaterial({
    map: tex.glow,
    color: 0xfff6dc,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (let i = 0; i < 24; i++) {
    const sp = new THREE.Sprite(dustMat);
    sp.position.set((Math.random() - 0.5) * 4.2, 0.2 + Math.random() * 3.4, -2.4 + Math.random() * 3.6);
    const sc = 0.032 + Math.random() * 0.044;
    sp.scale.set(sc, sc, 1);
    root.add(sp);
    dustMotes.push({
      sprite: sp,
      baseX: sp.position.x,
      baseY: sp.position.y,
      speed: 0.22 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // 8. Ambient Slow-Drifting Winter Plum Petals
  const petals = [];
  const petalGeo = new THREE.CircleGeometry(0.052, 6);
  petalGeo.scale(1.0, 0.62, 1);
  for (let i = 0; i < 22; i++) {
    const isBlush = i % 3 === 0;
    const mat = new THREE.MeshBasicMaterial({
      color: isBlush ? 0xf6c5be : 0xfff8f2,
      transparent: true,
      opacity: 0.74,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(petalGeo, mat);
    const seed = i * 1.37;
    m.position.set((Math.random() - 0.5) * 6.0, 0.4 + Math.random() * 4.2, -1.6 + Math.random() * 2.8);
    root.add(m);
    petals.push({
      mesh: m,
      vx: -0.20 - Math.random() * 0.22,
      vy: -0.26 - Math.random() * 0.20,
      seed,
      extra: i >= 8,
    });
  }

  // 9. Artisanal Particle Pool (Crystal Shards, Gold Leaf Flecks, Matcha/Yuzu/Mochi)
  const MAX_PARTICLES = 112;
  const particles = [];
  const shardGeo = new THREE.OctahedronGeometry(0.044, 0);
  const goldGeo = new THREE.PlaneGeometry(0.066, 0.046);

  const shardMats = {
    ice: new THREE.MeshPhysicalMaterial({
      color: 0xd6f4ff,
      roughness: 0.10,
      metalness: 0.06,
      transparent: true,
      opacity: 0.90,
      envMap: tex.env,
    }),
    matcha: new THREE.MeshStandardMaterial({ color: 0x366442, roughness: 0.70 }),
    yuzu: new THREE.MeshPhysicalMaterial({ color: 0xffbe38, roughness: 0.16, transparent: true, opacity: 0.88 }),
    mochi: new THREE.MeshStandardMaterial({ color: 0xfaf2e4, roughness: 0.82 }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xf6d378,
      metalness: 0.94,
      roughness: 0.18,
      side: THREE.DoubleSide,
      envMap: tex.env,
    }),
  };

  for (let i = 0; i < MAX_PARTICLES; i++) {
    const isGold = i % 3 === 0;
    const mesh = new THREE.Mesh(isGold ? goldGeo : shardGeo, isGold ? shardMats.gold : shardMats.ice);
    mesh.visible = false;
    root.add(mesh);
    particles.push({
      mesh,
      isGold,
      active: false,
      life: 0,
      maxLife: 1,
      vx: 0, vy: 0, vz: 0,
      rx: 0, ry: 0, rz: 0,
      baseScale: 1,
    });
  }

  // Knife State Machine: 'rest' | 'aim' | 'slash' | 'hidden'
  let knifeMode = 'rest';
  const knifeAim = {
    targetPos: new THREE.Vector3(0.2, 1.56, 0.88),
    targetQuat: new THREE.Quaternion(),
  };
  const knifeAnim = {
    t: 0,
    dur: 0.34,
    start: new THREE.Vector3(),
    end: new THREE.Vector3(),
    quat: new THREE.Quaternion(),
  };

  let seamLife = 0;
  let boardMarkLife = 0;
  let dawnTarget = 0;
  let dawnValue = 0;
  let causticBaseOpacity = 0.42;
  let isFinaleStage = false;

  function setDawn(target) {
    dawnTarget = Math.max(0, Math.min(1, target));
  }

  function triggerDawnRing() {
    ringPulse = 1.0;
    dawnRing.visible = true;
    dawnRing.scale.setScalar(0.55);
    dawnRingMat.opacity = 0.85;
  }

  function setActStage(mode) {
    isFinaleStage = mode === 'finale';
    iceCrystals.visible = mode === 'ice';
    kaishiGroup.visible = mode === 'matcha';
    slateMatObj.visible = mode === 'multi';

    // Reset Daidai tangerine atop Act IV Kagami Mochi
    if (mode === 'multi') {
      daidai.visible = true;
      daidai.position.set(0, BOARD_Y + 0.024 + 0.84 + 0.11, 0.05);
      daidai.rotation.set(0, 0.25, 0);
      daidaiState.popped = false;
      daidaiState.settled = true;
      daidaiState.vel.set(0, 0, 0);
      daidaiState.angVel.set(0, 0, 0);
    } else {
      daidai.visible = false;
    }

    // Hide resting foreground knife & cedar rest during Finale so the Omikuji card owns the bottom cleanly
    knifeRest.visible = !isFinaleStage;
    if (isFinaleStage) {
      if (knifeMode !== 'slash') {
        knifeMode = 'hidden';
        knife.visible = false;
      }
    } else if (knifeMode === 'hidden') {
      knifeMode = 'rest';
      knife.visible = true;
      knife.position.copy(knifeRestPos);
      knife.quaternion.copy(knifeRestQuat);
      knife.scale.setScalar(knifeRestScale);
    }

    if (mode === 'ice' || mode === 'carve2027') {
      causticMat.color.setHex(mode === 'carve2027' ? 0x8ce2ff : 0x5ccfff);
      causticBaseOpacity = 0.42;
    } else if (mode === 'yuzu') {
      causticMat.color.setHex(0xffc038);
      causticBaseOpacity = 0.56;
    } else if (mode === 'finale') {
      causticMat.color.setHex(0xffda6e);
      causticBaseOpacity = 0.48;
    } else {
      causticBaseOpacity = 0.0;
    }
    causticMat.opacity = causticBaseOpacity;
  }

  function popDaidai() {
    if (!daidai.visible || daidaiState.popped) return false;
    daidaiState.popped = true;
    daidaiState.settled = false;
    daidaiState.vel.set(0.86, 2.55, 0.22);
    daidaiState.angVel.set(3.2, 1.8, -5.8);
    return true;
  }

  // Authentic 3/4 chef Yanagiba stance: blade aligns along Z cut plane (~12° subtle bevel show so Damascus steel gleams cleanly!)
  function buildChefKnifeQuat(slashDir) {
    const dir = slashDir.clone().normalize();
    const screenRoll = Math.atan2(dir.x, -dir.y);
    const qRoll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), screenRoll);
    const qChef = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 1.78, -0.22, 'YXZ'));
    return qRoll.multiply(qChef);
  }

  function setKnifeAim(active, worldPoint = null, slashDir = null) {
    if (!active) {
      if (knifeMode === 'aim') {
        knifeMode = isFinaleStage ? 'hidden' : 'rest';
        if (isFinaleStage) knife.visible = false;
      }
      return;
    }
    if (knifeMode === 'slash') return;
    if (worldPoint && slashDir) {
      knifeMode = 'aim';
      knife.visible = true;
      const q = buildChefKnifeQuat(slashDir);
      knifeAim.targetQuat.copy(q);
      const hoverX = Math.max(-1.05, Math.min(1.05, worldPoint.x));
      knifeAim.targetPos.set(hoverX + 0.14, Math.max(1.56, Math.min(1.80, worldPoint.y + 0.94)), 0.88);
    }
  }

  function triggerKnifeSlash(worldPoint, slashDir, planeNormal, hitSuccess = true, isDivine = false) {
    const dir = slashDir.clone().normalize();
    const q = buildChefKnifeQuat(dir);
    knifeMode = 'slash';
    knifeAnim.t = 0;
    knifeAnim.quat.copy(q);
    knifeAnim.start.set(worldPoint.x + 0.12, Math.max(1.56, worldPoint.y + 0.92), 0.95);
    knifeAnim.end.set(worldPoint.x - dir.x * 0.25, BOARD_Y + 0.18, -0.35);
    knife.visible = true;
    knife.quaternion.copy(q);
    knife.scale.setScalar(0.76);

    const angleZ = Math.atan2(dir.y, dir.x);
    slashRibbon.visible = true;
    slashRibbon.position.copy(worldPoint).add(new THREE.Vector3(0, 0, 0.28));
    slashRibbon.rotation.set(0, 0, angleZ);
    slashRibbon.scale.set(1, 1, 1);
    slashRibbonMat.color.setHex(isDivine ? 0xffe08a : 0xffffff);
    slashRibbonMat.opacity = 0.95;

    if (hitSuccess) {
      seamGlint.visible = true;
      seamGlint.position.copy(worldPoint).add(new THREE.Vector3(0, 0, 0.42));
      seamGlint.rotation.set(0, 0, angleZ);
      seamGlint.scale.set(1, 1, 1);
      seamGlintMat.color.setHex(isDivine ? 0xffd76a : 0xfff8e6);
      seamGlintMat.opacity = 0.96;
      seamLife = 1.0;

      const boardAngle = Math.atan2(-dir.z, dir.x);
      boardMark.position.set(worldPoint.x, BOARD_Y + 0.005, worldPoint.z);
      boardMark.rotation.set(-Math.PI * 0.5, 0, boardAngle);
      boardMarkLife = 1.0;
    }
  }

  function spawnSliceVFX(center, slashDir, planeNormal, matKind = 'ice', tier = 'clean') {
    const isRich = tier === 'divine' || tier === 'perfect';
    const count = tier === 'divine' ? 48 : tier === 'perfect' ? 32 : 20;
    let spawned = 0;
    const tang = slashDir.clone().normalize();
    const norm = planeNormal.clone().normalize();

    for (let i = 0; i < particles.length && spawned < count; i++) {
      const p = particles[i];
      if (p.active) continue;

      const wantGold = (isRich && spawned % 2 === 0) || (matKind === 'matcha' && spawned % 3 === 0);
      if (wantGold && !p.isGold) continue;

      p.active = true;
      p.life = 0;
      p.maxLife = wantGold ? 1.05 + Math.random() * 0.78 : 0.55 + Math.random() * 0.48;
      p.mesh.visible = true;
      if (!p.isGold) {
        p.mesh.material = shardMats[matKind] || shardMats.ice;
      }

      const spreadAlong = (Math.random() - 0.5) * 1.35;
      p.mesh.position.copy(center)
        .addScaledVector(tang, spreadAlong)
        .addScaledVector(norm, (Math.random() - 0.5) * 0.12);
      p.mesh.position.y = Math.max(BOARD_Y + 0.06, p.mesh.position.y);

      const side = Math.random() < 0.5 ? 1 : -1;
      const burst = 0.85 + Math.random() * (tier === 'divine' ? 2.15 : 1.7);
      p.vx = norm.x * side * burst + tang.x * (Math.random() - 0.35) * 1.3;
      p.vy = 1.15 + Math.random() * (wantGold ? 1.95 : 2.1);
      p.vz = norm.z * side * burst + (Math.random() - 0.5) * 0.85;
      p.rx = (Math.random() - 0.5) * 10;
      p.ry = (Math.random() - 0.5) * 10;
      p.rz = (Math.random() - 0.5) * 10;
      p.baseScale = wantGold ? (0.85 + Math.random() * 0.82) : (0.55 + Math.random() * 0.82);
      p.mesh.scale.setScalar(p.baseScale);
      spawned++;
    }
  }

  function spawnDawnShimmer(center) {
    let spawned = 0;
    for (let i = 0; i < particles.length && spawned < 34; i++) {
      const p = particles[i];
      if (p.active || !p.isGold) continue;
      p.active = true;
      p.life = 0;
      p.maxLife = 1.5 + Math.random() * 1.2;
      p.mesh.visible = true;
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.25 + Math.random() * 1.15;
      p.mesh.position.set(center.x + Math.cos(ang) * rad, BOARD_Y + 0.12 + Math.random() * 0.85, center.z + Math.sin(ang) * 0.45);
      p.vx = Math.cos(ang) * (0.22 + Math.random() * 0.42);
      p.vy = 0.72 + Math.random() * 1.25;
      p.vz = (Math.random() - 0.5) * 0.32;
      p.rx = (Math.random() - 0.5) * 5;
      p.ry = (Math.random() - 0.5) * 5;
      p.rz = (Math.random() - 0.5) * 5;
      p.baseScale = 0.9 + Math.random() * 0.85;
      p.mesh.scale.setScalar(p.baseScale);
      spawned++;
    }
  }

  function update(dt, elapsed) {
    wallUniforms.uTime.value = elapsed;
    dawnValue += (dawnTarget - dawnValue) * Math.min(1, dt * 2.2);
    wallUniforms.uDawn.value = dawnValue;
    dawnHaloMat.opacity = dawnValue * (0.46 + Math.sin(elapsed * 1.6) * 0.07);
    dawnHalo.scale.set(3.2 + dawnValue * 0.65, 2.8 + dawnValue * 0.55, 1);

    // Sweeping jewelry-grade golden glint across 2027 digits on Finale!
    if (isFinaleStage) {
      glintLight.intensity += (2.4 - glintLight.intensity) * Math.min(1, dt * 3.0);
      glintLight.position.set(Math.sin(elapsed * 1.15) * 1.35, 0.65 + Math.cos(elapsed * 0.85) * 0.22, 1.05);
    } else {
      glintLight.intensity += (0.0 - glintLight.intensity) * Math.min(1, dt * 4.0);
    }

    // Expanding Mizuhiki Dawn Aura Ring
    if (ringPulse > 0) {
      ringPulse = Math.max(0, ringPulse - dt * 1.05);
      const ease = 1 - Math.pow(ringPulse, 2);
      dawnRing.scale.setScalar(0.55 + ease * 1.75);
      dawnRingMat.opacity = ringPulse * 0.72;
      if (ringPulse <= 0) dawnRing.visible = false;
    }

    if (causticBaseOpacity > 0) {
      causticMat.opacity = causticBaseOpacity * (0.88 + Math.sin(elapsed * 1.8) * 0.12);
    }

    // Popping Daidai tangerine physics on Act IV Kagami Mochi
    if (daidai.visible && daidaiState.popped && !daidaiState.settled) {
      daidaiState.vel.y -= 9.5 * dt;
      daidai.position.addScaledVector(daidaiState.vel, dt);
      daidai.rotation.x += daidaiState.angVel.x * dt;
      daidai.rotation.y += daidaiState.angVel.y * dt;
      daidai.rotation.z += daidaiState.angVel.z * dt;
      const onBoard = Math.abs(daidai.position.x) < 1.24 && Math.abs(daidai.position.z - 0.05) < 0.88;
      const fl = (onBoard ? BOARD_Y : counterY) + 0.122;
      if (daidai.position.y < fl) {
        daidai.position.y = fl;
        if (daidaiState.vel.y < -0.5) {
          daidaiState.vel.y *= -0.34;
        } else {
          daidaiState.vel.y = 0;
        }
        daidaiState.vel.x *= Math.pow(0.14, dt);
        daidaiState.vel.z *= Math.pow(0.14, dt);
        daidaiState.angVel.multiplyScalar(Math.pow(0.12, dt));
        if (daidaiState.vel.lengthSq() < 0.002) {
          daidaiState.settled = true;
        }
      }
    }

    // Floating Kyoto morning sunbeam dust motes
    for (const dm of dustMotes) {
      dm.sprite.position.x = dm.baseX + Math.sin(elapsed * dm.speed + dm.phase) * 0.18;
      dm.sprite.position.y = dm.baseY + Math.cos(elapsed * dm.speed * 0.75 + dm.phase) * 0.14;
    }

    // Rising teacup steam
    for (const s of steams) {
      const cyc = (elapsed * 0.32 + s.phase) % 1;
      s.sprite.position.set(
        1.09 + Math.sin(elapsed * 1.3 + s.phase) * 0.06,
        counterY + 0.62 + cyc * 0.82,
        -1.68
      );
      s.sprite.material.opacity = Math.sin(cyc * Math.PI) * 0.22;
      const sc = 0.24 + cyc * 0.26;
      s.sprite.scale.set(sc, sc * 1.35, 1);
    }

    // Gentle drifting winter plum blossom petals
    for (const p of petals) {
      const visAlpha = p.extra ? dawnValue : 1.0;
      p.mesh.visible = visAlpha > 0.02;
      if (!p.mesh.visible) continue;
      p.mesh.material.opacity = 0.74 * visAlpha;
      p.mesh.position.x += (p.vx + Math.sin(elapsed * 0.8 + p.seed) * 0.16) * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.rotation.x = elapsed * 1.1 + p.seed;
      p.mesh.rotation.y = elapsed * 0.8 + p.seed * 0.7;
      p.mesh.rotation.z = Math.sin(elapsed + p.seed) * 0.8;
      if (p.mesh.position.y < counterY - 0.1 || p.mesh.position.x < -3.6) {
        p.mesh.position.set(2.2 + Math.random() * 2.0, 3.6 + Math.random() * 1.5, -1.5 + Math.random() * 2.4);
      }
    }

    // Forged Damascus Knife Motion (Rest <-> Aim Hover <-> Slash Cleave)
    if (knifeMode === 'rest') {
      const k = Math.min(1, dt * 8.5);
      knife.visible = true;
      knife.position.lerp(knifeRestPos, k);
      knife.quaternion.slerp(knifeRestQuat, k);
      const sc = knife.scale.x + (knifeRestScale - knife.scale.x) * k;
      knife.scale.setScalar(sc);
    } else if (knifeMode === 'aim') {
      const k = Math.min(1, dt * 15);
      knife.visible = true;
      knife.position.lerp(knifeAim.targetPos, k);
      knife.position.y += Math.sin(elapsed * 4.2) * 0.0025;
      knife.quaternion.slerp(knifeAim.targetQuat, k);
      const sc = knife.scale.x + (0.76 - knife.scale.x) * k;
      knife.scale.setScalar(sc);
    } else if (knifeMode === 'slash') {
      knifeAnim.t += dt;
      const u = Math.min(1, knifeAnim.t / knifeAnim.dur);
      const ease = 1 - Math.pow(1 - u, 3);
      knife.position.lerpVectors(knifeAnim.start, knifeAnim.end, ease);
      knife.quaternion.copy(knifeAnim.quat);

      slashRibbonMat.opacity = Math.max(0, (1 - u) * 0.95);
      slashRibbon.scale.set(0.72 + ease * 0.55, Math.max(0.08, 1 - u * 0.88), 1);

      if (u >= 1) {
        slashRibbon.visible = false;
        knifeMode = isFinaleStage ? 'hidden' : 'rest';
        if (isFinaleStage) knife.visible = false;
      }
    }

    if (seamLife > 0) {
      seamLife = Math.max(0, seamLife - dt * 3.2);
      seamGlintMat.opacity = seamLife * 0.96;
      seamGlint.scale.set(1 + (1 - seamLife) * 0.18, Math.max(0.15, seamLife), 1);
      if (seamLife <= 0) seamGlint.visible = false;
    }

    if (boardMarkLife > 0) {
      boardMarkLife = Math.max(0, boardMarkLife - dt * 1.05);
      boardMarkMat.opacity = boardMarkLife * 0.44;
    }

    // Artisanal shard / gold leaf particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      const u = p.life / p.maxLife;
      const grav = p.isGold ? -1.35 : -6.8;
      p.vy += grav * dt;
      if (p.isGold) {
        p.vx += Math.sin(elapsed * 5 + i) * 0.9 * dt;
        p.vx *= 0.985;
        p.vy *= 0.975;
      }
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      if (p.mesh.position.y < BOARD_Y + 0.025 && Math.abs(p.mesh.position.x) < 1.32) {
        p.mesh.position.y = BOARD_Y + 0.025;
        p.vy *= -0.25;
        p.vx *= 0.72;
        p.vz *= 0.72;
      }
      p.mesh.rotation.x += p.rx * dt;
      p.mesh.rotation.y += p.ry * dt;
      p.mesh.rotation.z += p.rz * dt;
      p.mesh.scale.setScalar(p.baseScale * (1 - u * u));
    }
  }

  return {
    root,
    setDawn,
    setActStage,
    popDaidai,
    triggerDawnRing,
    setKnifeAim,
    triggerKnifeSlash,
    spawnSliceVFX,
    spawnDawnShimmer,
    update,
  };
}

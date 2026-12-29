import * as THREE from '../vendor/three.module.min.js';
import { createBeveledBlockGeo } from './slicer.js';

export const BOARD_Y = 0.0;

// Creates crisp architectural beveled 3D shapes for the solid champagne-gold "2027" monument!
function createDigit2Shape(w = 0.42, h = 0.68, t = 0.095) {
  const s = new THREE.Shape();
  const r = w * 0.5;
  // Clean geometric modern serif-editorial "2"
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

  // Deep burnished 24k Kyoto champagne gold — catches dark studio flags + crisp warm window speculars!
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xdca12c,
    metalness: 0.94,
    roughness: 0.20,
    emissive: 0x3b2102,
    emissiveIntensity: 0.08,
    envMap,
    envMapIntensity: 1.55,
  });

  const extrudeOpts = {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.020,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 24,
  };

  // Compact architectural proportions (~1.66 total width) so ALL FOUR DIGITS breathe cleanly inside 9:16 portrait!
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
    mesh.position.set(sp.x, 0.43, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    digits.push(mesh);
  }

  // Minimalist dark-bronze & brushed-gold two-tone architectural plinth uniting 2027
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0xb98222,
    metalness: 0.90,
    roughness: 0.28,
    envMap,
    envMapIntensity: 1.30,
  });
  const plinth = new THREE.Mesh(createBeveledBlockGeo(1.68, 0.072, 0.26, 0.018, 3, false), plinthMat);
  plinth.position.set(0, 0.042, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Subtle vermilion hanko accent dot beside 7
  const dot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.024, 16),
    new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.46, metalness: 0.06 })
  );
  dot.rotation.x = Math.PI * 0.5;
  dot.position.set(0.86, 0.15, 0.085);
  group.add(dot);

  return { group, goldMat, digits };
}

// Forged Japanese Damascus Yanagiba Chef Knife (glides cleanly along the exact 3D slash plane!)
function createYanagibaKnife(tex) {
  const knife = new THREE.Group();

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, -0.02);
  bladeShape.lineTo(1.68, -0.01);
  bladeShape.quadraticCurveTo(2.08, 0.02, 2.28, 0.15);
  bladeShape.quadraticCurveTo(1.96, 0.19, 1.48, 0.18);
  bladeShape.lineTo(0, 0.17);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2,
  });
  bladeGeo.translate(-0.7, -0.08, -0.009);

  const bladeMat = new THREE.MeshStandardMaterial({
    map: tex.damascus,
    color: 0xffffff,
    metalness: 0.94,
    roughness: 0.14,
    envMap: tex.env,
    envMapIntensity: 1.85,
  });
  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.castShadow = true;
  knife.add(blade);

  // Gleaming razor cutting-edge highlight strip
  const edgeStrip = new THREE.Mesh(
    new THREE.BoxGeometry(2.02, 0.012, 0.026),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  edgeStrip.position.set(0.35, -0.09, 0);
  knife.add(edgeStrip);

  // Dark ebony horn bolster ferrule
  const bolster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.072, 0.18, 8),
    new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.34, metalness: 0.12 })
  );
  bolster.rotation.z = Math.PI * 0.5;
  bolster.position.set(-0.79, 0.01, 0);
  knife.add(bolster);

  // Traditional Japanese octagonal pale Hinoki wood handle
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.070, 0.078, 0.72, 8),
    new THREE.MeshStandardMaterial({ map: tex.hinoki.map, color: 0xecd2aa, roughness: 0.56, metalness: 0.02 })
  );
  handle.rotation.z = Math.PI * 0.5;
  handle.position.set(-1.24, 0.01, 0);
  handle.castShadow = true;
  knife.add(handle);

  knife.visible = false;
  return knife;
}

// Slender Matte-Black Ceramic Ikebana Vase with Asymmetric Winter Plum Branch
function createIkebanaVase(envMap) {
  const g = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.31, 0.28),
    new THREE.Vector2(0.26, 0.68),
    new THREE.Vector2(0.14, 1.05),
    new THREE.Vector2(0.16, 1.24),
    new THREE.Vector2(0.12, 1.25),
    new THREE.Vector2(0.11, 1.02),
  ];
  const vaseMat = new THREE.MeshStandardMaterial({
    color: 0x2b2928,
    roughness: 0.58,
    metalness: 0.08,
    envMap,
    envMapIntensity: 0.65,
  });
  const vase = new THREE.Mesh(new THREE.LatheGeometry(profile, 28), vaseMat);
  vase.castShadow = true;
  vase.receiveShadow = true;
  g.add(vase);

  // Graceful asymmetric dark-wood plum branch arching inward
  const branchMat = new THREE.MeshStandardMaterial({ color: 0x4b352a, roughness: 0.85, metalness: 0.0 });
  const curve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 1.08, 0),
    new THREE.Vector3(0.10, 1.56, 0.06),
    new THREE.Vector3(0.42, 2.02, 0.12),
    new THREE.Vector3(0.88, 2.26, 0.08),
  ]);
  const branch1 = new THREE.Mesh(new THREE.TubeGeometry(curve1, 20, 0.022, 7, false), branchMat);
  branch1.castShadow = true;
  g.add(branch1);

  const curve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.16, 1.66, 0.07),
    new THREE.Vector3(-0.08, 2.08, 0.04),
    new THREE.Vector3(-0.24, 2.42, -0.02),
  ]);
  const branch2 = new THREE.Mesh(new THREE.TubeGeometry(curve2, 14, 0.015, 6, false), branchMat);
  g.add(branch2);

  // Delicate Japanese winter plum blossoms (vermilion & sunlit cream petals)
  const petalRed = new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.45, metalness: 0.02 });
  const petalCream = new THREE.MeshStandardMaterial({ color: 0xfff4ea, roughness: 0.42, metalness: 0.02 });
  const budGeo = new THREE.SphereGeometry(0.042, 10, 8);
  const buds = [
    [0.34, 1.94, 0.14, true],
    [0.62, 2.15, 0.13, false],
    [0.82, 2.24, 0.10, true],
    [0.48, 2.08, 0.08, true],
    [-0.12, 2.16, 0.06, false],
    [-0.22, 2.38, 0.0, true],
  ];
  for (const [bx, by, bz, isRed] of buds) {
    const flower = new THREE.Group();
    flower.position.set(bx, by, bz);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      const pet = new THREE.Mesh(budGeo, isRed ? petalRed : petalCream);
      pet.scale.set(1.0, 0.55, 0.85);
      pet.position.set(Math.cos(a) * 0.042, Math.sin(a) * 0.042, 0.01);
      flower.add(pet);
    }
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xf4cf76 })
    );
    core.position.z = 0.025;
    flower.add(core);
    g.add(flower);
  }
  return g;
}

// Handcrafted White Porcelain Yunomi Teacup with Warm Sencha & Delicate Rising Steam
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
    color: 0xfaf5ee,
    roughness: 0.22,
    metalness: 0.02,
    envMap,
    envMapIntensity: 0.9,
  });
  const cup = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), cupMat);
  cup.castShadow = true;
  cup.receiveShadow = true;
  g.add(cup);

  // Subtle dark-iron glaze rim
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.265, 0.012, 8, 28),
    new THREE.MeshStandardMaterial({ color: 0x5c4c40, roughness: 0.48 })
  );
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 0.625;
  g.add(rim);

  // Warm Uji green tea surface inside
  const tea = new THREE.Mesh(
    new THREE.CircleGeometry(0.242, 24),
    new THREE.MeshStandardMaterial({ color: 0x62804a, roughness: 0.12, metalness: 0.08, envMap, envMapIntensity: 1.2 })
  );
  tea.rotation.x = -Math.PI * 0.5;
  tea.position.y = 0.50;
  g.add(tea);

  return g;
}

export function createZenStudio(scene, tex) {
  const root = new THREE.Group();
  scene.add(root);

  // 1. Sunlit Kyoto Morning Shoji Washi Wall Backdrop (diagonal soft morning light beams!)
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
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uDawn;
      varying vec2 vUv;
      void main() {
        // Linear-space warm Kyoto washi cream gradient (renders silky cream after ACES + gamma)
        vec3 bot = mix(vec3(0.68, 0.60, 0.50), vec3(0.82, 0.69, 0.48), uDawn);
        vec3 mid = mix(vec3(0.86, 0.79, 0.69), vec3(0.99, 0.88, 0.68), uDawn);
        vec3 top = mix(vec3(0.79, 0.73, 0.65), vec3(0.96, 0.80, 0.60), uDawn);
        vec3 col = mix(bot, mid, smoothstep(0.0, 0.52, vUv.y));
        col = mix(col, top, smoothstep(0.52, 1.0, vUv.y));

        // Subtle architectural Shoji window dappled diagonal sunlight shafts!
        float diag = vUv.x * 0.85 + vUv.y * 0.52;
        float sway = sin(uTime * 0.35) * 0.012;
        float beam1 = smoothstep(0.18, 0.0, abs(diag - (0.76 + sway)));
        float beam2 = smoothstep(0.14, 0.0, abs(diag - (1.06 + sway * 0.7)));
        float sunGlow = exp(-length((vUv - vec2(0.74, 0.74)) * vec2(1.4, 1.1)) * 2.1);

        // Ultra-faint shoji wooden Kumiko mullion grid shadow on far right wall
        float gridX = smoothstep(0.975, 1.0, abs(sin((vUv.x + 0.08) * 18.0)));
        float gridY = smoothstep(0.980, 1.0, abs(sin((vUv.y + 0.04) * 14.0)));
        float lattice = max(gridX, gridY) * smoothstep(0.28, 0.85, vUv.x) * 0.045;

        col += vec3(0.22, 0.17, 0.10) * (beam1 * 0.42 + beam2 * 0.28);
        col += vec3(0.30, 0.22, 0.10) * sunGlow * (0.48 + uDawn * 0.75);
        col -= vec3(0.08, 0.07, 0.06) * lattice;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 16), wallMat);
  wall.position.set(0, 2.2, -5.2);
  root.add(wall);

  // 2. Matte Warm Architectural Plaster Countertop
  const counterY = -0.34;
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.2, 10),
    new THREE.MeshStandardMaterial({
      map: tex.counter,
      color: 0xf4ede3,
      roughness: 0.88,
      metalness: 0.0,
      envMap: tex.env,
      envMapIntensity: 0.35,
    })
  );
  counter.position.set(0, counterY - 0.1, -0.8);
  counter.receiveShadow = true;
  root.add(counter);

  // 3. Beveled Pale Hinoki Japanese Cypress Cutting Board (`Manaita`) on Twin Cedar Risers
  // Sculpted specifically for 9:16 portrait composition so beveled corners & props breathe inside the viewport!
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

  // Two recessed dark cedar riser feet supporting the Hinoki board
  const riserMat = new THREE.MeshStandardMaterial({ color: 0x5c402c, roughness: 0.74, metalness: 0.02 });
  for (const rx of [-0.94, 0.94]) {
    const foot = new THREE.Mesh(createBeveledBlockGeo(0.18, 0.14, 1.58, 0.02, 2, false), riserMat);
    foot.position.set(rx, counterY + 0.07, 0.05);
    foot.castShadow = true;
    foot.receiveShadow = true;
    root.add(foot);
  }

  // Optional Sumi-Slate Lacquer Offering Mat (shown subtly on Act IV Kagami Mochi for crisp ivory figure-ground contrast!)
  const slateMatObj = new THREE.Mesh(
    createBeveledBlockGeo(1.66, 0.024, 1.42, 0.008, 2, false),
    new THREE.MeshStandardMaterial({ color: 0x2c2927, roughness: 0.42, metalness: 0.08, envMap: tex.env, envMapIntensity: 0.5 })
  );
  slateMatObj.position.set(0, BOARD_Y + 0.012, 0.05);
  slateMatObj.receiveShadow = true;
  slateMatObj.visible = false;
  root.add(slateMatObj);

  // Subtle recessed knife-groove scar glow line that briefly shimmers along the Hinoki board on each cut!
  const boardMarkMat = new THREE.MeshBasicMaterial({
    color: 0xd93829,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const boardMark = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.030), boardMarkMat);
  boardMark.rotation.x = -Math.PI * 0.5;
  boardMark.position.set(0, BOARD_Y + 0.004, 0.05);
  root.add(boardMark);

  // 4. Minimalist Background Tea-Room Props (Framed Poetically Inside 9:16 Portrait!)
  const vase = createIkebanaVase(tex.env);
  vase.position.set(-1.06, counterY, -1.86);
  vase.scale.setScalar(0.92);
  vase.rotation.y = 0.24;
  root.add(vase);

  const cup = createPorcelainCup(tex.env);
  cup.position.set(1.09, counterY, -1.68);
  cup.scale.setScalar(0.92);
  root.add(cup);

  // Delicate rising steam sprites above the porcelain teacup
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

  // 5. Golden Dawn Halo behind Act V "2027" Monument
  const dawnHaloMat = new THREE.SpriteMaterial({
    map: tex.glow,
    color: 0xffe092,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dawnHalo = new THREE.Sprite(dawnHaloMat);
  dawnHalo.position.set(0, 1.05, -0.55);
  dawnHalo.scale.set(4.6, 4.6, 1);
  root.add(dawnHalo);

  // 6. Forged Damascus Yanagiba Knife + Crisp Razor Slash Light Ribbon
  const knife = createYanagibaKnife(tex);
  root.add(knife);

  const slashRibbonMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const slashRibbon = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.14), slashRibbonMat);
  slashRibbon.visible = false;
  root.add(slashRibbon);

  // 7. Ambient Slow-Drifting Winter Plum Petals (always serene, intensifies on 2027 dawn!)
  const petals = [];
  const petalGeo = new THREE.CircleGeometry(0.055, 6);
  petalGeo.scale(1.0, 0.62, 1);
  for (let i = 0; i < 18; i++) {
    const isBlush = i % 3 === 0;
    const mat = new THREE.MeshBasicMaterial({
      color: isBlush ? 0xf6c5be : 0xfff8f2,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(petalGeo, mat);
    const seed = i * 1.37;
    m.position.set((Math.random() - 0.5) * 6.5, 0.4 + Math.random() * 4.5, -1.8 + Math.random() * 3.2);
    root.add(m);
    petals.push({
      mesh: m,
      vx: -0.22 - Math.random() * 0.24,
      vy: -0.28 - Math.random() * 0.22,
      seed,
      extra: i >= 8, // extra petals appear softly during 2027 dawn reveal!
    });
  }

  // 8. Restrained Artisanal Particle Pool (Crystal Ice Shards, Gold Leaf Flecks, Frost Mist)
  const MAX_PARTICLES = 90;
  const particles = [];
  const shardGeo = new THREE.OctahedronGeometry(0.048, 0);
  const goldGeo = new THREE.PlaneGeometry(0.065, 0.045);

  const shardMats = {
    ice: new THREE.MeshPhysicalMaterial({
      color: 0xe6f8ff,
      roughness: 0.12,
      metalness: 0.05,
      transmission: 0.45,
      transparent: true,
      opacity: 0.9,
      envMap: tex.env,
    }),
    matcha: new THREE.MeshStandardMaterial({ color: 0x3b6a48, roughness: 0.72 }),
    yuzu: new THREE.MeshPhysicalMaterial({ color: 0xffbf3c, roughness: 0.18, transparent: true, opacity: 0.88 }),
    mochi: new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.85 }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xf6d378,
      metalness: 0.92,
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

  // Knife & slash ribbon animation state
  const knifeAnim = {
    active: false,
    t: 0,
    dur: 0.36,
    start: new THREE.Vector3(),
    end: new THREE.Vector3(),
    dir: new THREE.Vector3(1, 0, 0),
    normal: new THREE.Vector3(0, 1, 0),
  };

  let boardMarkLife = 0;
  let dawnTarget = 0;
  let dawnValue = 0;

  function setDawn(target) {
    dawnTarget = Math.max(0, Math.min(1, target));
  }

  function triggerKnifeSlash(worldPoint, slashDir, planeNormal) {
    const dir = slashDir.clone().normalize();
    const norm = planeNormal.clone().normalize();

    knifeAnim.active = true;
    knifeAnim.t = 0;
    knifeAnim.start.copy(worldPoint).addScaledVector(dir, -2.55).addScaledVector(new THREE.Vector3(0, 0, 1), 0.32);
    knifeAnim.end.copy(worldPoint).addScaledVector(dir, 2.55).addScaledVector(new THREE.Vector3(0, 0, 1), 0.32);
    knifeAnim.dir.copy(dir);
    knifeAnim.normal.copy(norm);
    knife.visible = true;

    // Orient knife cleanly along the swipe direction
    const angleZ = Math.atan2(dir.y, dir.x);
    knife.rotation.set(0.18, 0, angleZ);

    // Orient razor slash light ribbon along the exact cut plane
    slashRibbon.visible = true;
    slashRibbon.position.copy(worldPoint).add(new THREE.Vector3(0, 0, 0.22));
    slashRibbon.rotation.set(0, 0, angleZ);
    slashRibbon.scale.set(1, 1, 1);
    slashRibbonMat.opacity = 0.92;

    // Crisp subtle vermilion blade-kiss line on the Hinoki board
    const boardAngle = Math.atan2(-dir.z, dir.x);
    boardMark.position.set(worldPoint.x, BOARD_Y + 0.004, worldPoint.z);
    boardMark.rotation.set(-Math.PI * 0.5, 0, boardAngle);
    boardMarkLife = 1.0;
  }

  function spawnSliceVFX(center, slashDir, planeNormal, matKind = 'ice', perfect = false) {
    const count = perfect ? 34 : 20;
    let spawned = 0;
    const tang = slashDir.clone().normalize();
    const norm = planeNormal.clone().normalize();

    for (let i = 0; i < particles.length && spawned < count; i++) {
      const p = particles[i];
      if (p.active) continue;

      const wantGold = (perfect && spawned % 2 === 0) || (matKind === 'matcha' && spawned % 3 === 0);
      if (wantGold && !p.isGold) continue;

      p.active = true;
      p.life = 0;
      p.maxLife = wantGold ? 0.95 + Math.random() * 0.65 : 0.55 + Math.random() * 0.45;
      p.mesh.visible = true;
      if (!p.isGold) {
        p.mesh.material = shardMats[matKind] || shardMats.ice;
      }

      const spreadAlong = (Math.random() - 0.5) * 1.45;
      p.mesh.position.copy(center)
        .addScaledVector(tang, spreadAlong)
        .addScaledVector(norm, (Math.random() - 0.5) * 0.14);
      p.mesh.position.y = Math.max(BOARD_Y + 0.06, p.mesh.position.y);

      const side = Math.random() < 0.5 ? 1 : -1;
      const burst = 0.9 + Math.random() * 1.75;
      p.vx = norm.x * side * burst + tang.x * (Math.random() - 0.35) * 1.4;
      p.vy = 1.15 + Math.random() * (wantGold ? 1.8 : 2.1);
      p.vz = norm.z * side * burst + (Math.random() - 0.5) * 0.9;
      p.rx = (Math.random() - 0.5) * 10;
      p.ry = (Math.random() - 0.5) * 10;
      p.rz = (Math.random() - 0.5) * 10;
      p.baseScale = wantGold ? (0.85 + Math.random() * 0.75) : (0.55 + Math.random() * 0.85);
      p.mesh.scale.setScalar(p.baseScale);
      spawned++;
    }
  }

  function spawnDawnShimmer(center) {
    let spawned = 0;
    for (let i = 0; i < particles.length && spawned < 28; i++) {
      const p = particles[i];
      if (p.active || !p.isGold) continue;
      p.active = true;
      p.life = 0;
      p.maxLife = 1.4 + Math.random() * 1.1;
      p.mesh.visible = true;
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.35 + Math.random() * 1.25;
      p.mesh.position.set(center.x + Math.cos(ang) * rad, BOARD_Y + 0.15 + Math.random() * 0.9, center.z + Math.sin(ang) * 0.5);
      p.vx = Math.cos(ang) * (0.25 + Math.random() * 0.45);
      p.vy = 0.75 + Math.random() * 1.25;
      p.vz = (Math.random() - 0.5) * 0.35;
      p.rx = (Math.random() - 0.5) * 5;
      p.ry = (Math.random() - 0.5) * 5;
      p.rz = (Math.random() - 0.5) * 5;
      p.baseScale = 0.9 + Math.random() * 0.8;
      p.mesh.scale.setScalar(p.baseScale);
      spawned++;
    }
  }

  function update(dt, elapsed) {
    wallUniforms.uTime.value = elapsed;
    dawnValue += (dawnTarget - dawnValue) * Math.min(1, dt * 2.2);
    wallUniforms.uDawn.value = dawnValue;
    dawnHaloMat.opacity = dawnValue * (0.58 + Math.sin(elapsed * 1.6) * 0.08);
    dawnHalo.scale.setScalar(4.4 + dawnValue * 0.9 + Math.sin(elapsed * 1.4) * 0.15);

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
      p.mesh.material.opacity = 0.72 * visAlpha;
      p.mesh.position.x += (p.vx + Math.sin(elapsed * 0.8 + p.seed) * 0.16) * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.rotation.x = elapsed * 1.1 + p.seed;
      p.mesh.rotation.y = elapsed * 0.8 + p.seed * 0.7;
      p.mesh.rotation.z = Math.sin(elapsed + p.seed) * 0.8;
      if (p.mesh.position.y < counterY - 0.1 || p.mesh.position.x < -3.8) {
        p.mesh.position.set(2.4 + Math.random() * 2.2, 3.6 + Math.random() * 1.6, -1.6 + Math.random() * 2.6);
      }
    }

    // Knife slash sweep + razor light ribbon decay
    if (knifeAnim.active) {
      knifeAnim.t += dt;
      const u = Math.min(1, knifeAnim.t / knifeAnim.dur);
      // Fast razor ease-out glide
      const ease = 1 - Math.pow(1 - u, 3);
      knife.position.lerpVectors(knifeAnim.start, knifeAnim.end, ease);
      knife.scale.setScalar(u < 0.75 ? 1.0 : Math.max(0.01, (1 - u) / 0.25));

      slashRibbonMat.opacity = Math.max(0, (1 - u) * 0.92);
      slashRibbon.scale.set(0.65 + ease * 0.65, Math.max(0.06, 1 - u * 0.88), 1);

      if (u >= 1) {
        knifeAnim.active = false;
        knife.visible = false;
        slashRibbon.visible = false;
      }
    }

    if (boardMarkLife > 0) {
      boardMarkLife = Math.max(0, boardMarkLife - dt * 1.15);
      boardMarkMat.opacity = boardMarkLife * 0.42;
    }

    // Update artisanal shard / gold leaf particles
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
      const grav = p.isGold ? -1.4 : -6.8;
      p.vy += grav * dt;
      if (p.isGold) {
        p.vx += Math.sin(elapsed * 5 + i) * 0.9 * dt;
        p.vx *= 0.985;
        p.vy *= 0.975;
      }
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      if (p.mesh.position.y < BOARD_Y + 0.025 && Math.abs(p.mesh.position.x) < 2.05) {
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

  function setSlateVisible(vis) {
    slateMatObj.visible = !!vis;
  }

  return {
    root,
    setDawn,
    setSlateVisible,
    triggerKnifeSlash,
    spawnSliceVFX,
    spawnDawnShimmer,
    update,
  };
}

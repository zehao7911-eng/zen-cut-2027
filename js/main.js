import * as THREE from '../vendor/three.module.min.js';
import { createZenCutTextures } from './textures.js';
import { EditorialPostFX } from './postfx.js';
import { ZenAudio } from './audio.js';
import {
  createBeveledBlockGeo,
  createMochiCushionGeo,
  sliceConvexGeometry,
} from './slicer.js';
import { BOARD_Y, createZenStudio, createGold2027Monument } from './studio.js';

const STORAGE_KEY = 'zen_cut_2027_fortunes_v1';

const FORTUNES = [
  { seal: '大吉', text: '"A clean cut parts the old year; clear morning light follows."' },
  { seal: '大吉', text: '"Still hands carve quiet brilliance from winter ice."' },
  { seal: '中吉', text: '"What is pared away makes room for golden beginnings."' },
  { seal: '大吉', text: '"Like first plum blossoms in snow, your 2027 opens crisp and bright."' },
  { seal: '中吉', text: '"Precision in small rituals shapes an effortless year ahead."' },
  { seal: '吉',   text: '"Warm hinoki, cool crystal, and unhurried days await you in 2027."' },
];

const ACTS = [
  {
    roman: 'I',
    title: 'FAREWELL 2026',
    badge: '50 : 50',
    hint: 'SWIPE DOWN TO PART 2026 IN HALF',
    matKind: 'ice',
    mode: 'ratio',
    targetRatio: 50,
    cutsNeeded: 1,
    guide: { a: [0.0, 1.38, 0.52], b: [0.0, -0.14, 0.52] },
  },
  {
    roman: 'II',
    title: 'UJI MATCHA',
    badge: '30 : 70',
    hint: 'EYE THE GOLDEN 30 : 70 RATIO CUT',
    matKind: 'matcha',
    mode: 'ratio',
    targetRatio: 30,
    cutsNeeded: 1,
    guide: { a: [-0.37, 1.24, 0.52], b: [-0.37, -0.14, 0.52] },
  },
  {
    roman: 'III',
    title: 'YUZU AMBER',
    badge: '45° CUT',
    hint: 'SLICE A CLEAN 45° DIAGONAL',
    matKind: 'yuzu',
    mode: 'diagonal',
    targetAngle: 45,
    cutsNeeded: 1,
    guide: { a: [-0.76, 1.36, 0.52], b: [0.76, -0.04, 0.52] },
  },
  {
    roman: 'IV',
    title: 'KAGAMI MOCHI',
    badge: '3 CUTS',
    hint: 'FREE-SLICE INTO 4+ SILKY PIECES',
    matKind: 'mochi',
    mode: 'multi',
    cutsNeeded: 3,
    guide: { a: [-0.62, 1.12, 0.48], b: [0.64, -0.02, 0.48] },
  },
  {
    roman: 'V',
    title: 'CARVE 2027',
    badge: '3 CARVES',
    hint: 'SHEAR OFF THE ICE TO UNVEIL 2027',
    matKind: 'ice',
    mode: 'carve2027',
    cutsNeeded: 3,
    guide: { a: [-0.68, 1.42, 0.54], b: [-0.48, -0.10, 0.54] },
  },
];

// DOM References
const canvas = document.getElementById('game-canvas');
const guideCanvas = document.getElementById('guide-canvas');
const gCtx = guideCanvas.getContext('2d');
const actNumEl = document.getElementById('act-num');
const actTitleEl = document.getElementById('act-title');
const precisionPill = document.getElementById('precision-pill');
const precisionVal = document.getElementById('precision-val');
const muteBtn = document.getElementById('mute-btn');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');
const stampPop = document.getElementById('stamp-pop');
const stampSeal = document.getElementById('stamp-seal');
const stampRatio = document.getElementById('stamp-ratio');
const stampGrade = document.getElementById('stamp-grade');
const bottomBar = document.getElementById('bottom-bar');
const goalBadge = document.getElementById('goal-badge');
const goalText = document.getElementById('goal-text');
const actDots = Array.from(document.querySelectorAll('#act-dots .dot'));
const resultPanel = document.getElementById('result-panel');
const omiSeal = document.getElementById('omi-seal');
const omiFortune = document.getElementById('omi-fortune');
const omiMarks = Array.from(document.querySelectorAll('#omi-stars .mark'));
const statPrecision = document.getElementById('stat-precision');
const statPerfects = document.getElementById('stat-perfects');
const statCollection = document.getElementById('stat-collection');
const replayBtn = document.getElementById('replay-btn');

// Three.js Renderer, Scene & Editorial Camera
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // PostFX handles ACES + sRGB gamma!

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xefe5d6);

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 60);
const camHomePos = new THREE.Vector3(0, 3.15, 7.25);
const camHomeLook = new THREE.Vector3(0, 0.56, 0);
const camPos = camHomePos.clone();
const camLook = camHomeLook.clone();
const camTargetPos = camHomePos.clone();
const camTargetLook = camHomeLook.clone();

// Kyoto Morning Softbox Lighting Rig (Balanced Architectural Contrast!)
const hemiLight = new THREE.HemisphereLight(0xfff8ec, 0xb8a38a, 0.64);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff0d4, 1.48);
sunLight.position.set(4.6, 7.2, 4.4);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 20;
sunLight.shadow.camera.left = -4.2;
sunLight.shadow.camera.right = 4.2;
sunLight.shadow.camera.top = 4.2;
sunLight.shadow.camera.bottom = -4.2;
sunLight.shadow.bias = -0.0006;
sunLight.shadow.radius = 2.6;
scene.add(sunLight);

const rimLight = new THREE.DirectionalLight(0xc2e2ff, 0.72);
rimLight.position.set(-5.0, 4.2, -2.8);
scene.add(rimLight);

const tex = createZenCutTextures(renderer);
scene.environment = tex.env;

const studio = createZenStudio(scene, tex);
const audio = new ZenAudio();
const postFX = new EditorialPostFX(renderer, window.innerWidth, window.innerHeight);

// Materials Factory for Each Sculpted Culinary/Crystal Material
function createMaterialSet(kind, isActV = false) {
  if (kind === 'ice') {
    const outer = new THREE.MeshPhysicalMaterial({
      map: tex.iceClear,
      color: isActV ? 0x8cd2f2 : 0xb8e2f6,
      roughness: isActV ? 0.06 : 0.12,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: isActV ? 0.34 : 0.78,
      depthWrite: !isActV,
      envMap: tex.env,
      envMapIntensity: 1.65,
    });
    const inner = new THREE.MeshPhysicalMaterial({
      map: tex.iceClear,
      color: isActV ? 0xc4ecff : 0xdaf2ff,
      roughness: 0.04,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: isActV ? 0.44 : 0.86,
      depthWrite: !isActV,
      envMap: tex.env,
      envMapIntensity: 1.9,
    });
    const front2026 = new THREE.MeshPhysicalMaterial({
      map: tex.ice2026,
      color: 0xeaf6fc,
      roughness: 0.12,
      metalness: 0.03,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.88,
      envMap: tex.env,
      envMapIntensity: 1.45,
    });
    return [outer, inner, front2026];
  }

  if (kind === 'matcha') {
    const outer = new THREE.MeshStandardMaterial({
      map: tex.matcha,
      color: 0xffffff,
      roughness: 0.50,
      metalness: 0.05,
      envMap: tex.env,
      envMapIntensity: 0.72,
    });
    const inner = new THREE.MeshPhysicalMaterial({
      map: tex.matcha,
      color: 0xdaf2df,
      roughness: 0.22,
      metalness: 0.04,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
      envMap: tex.env,
      envMapIntensity: 1.05,
    });
    return [outer, inner];
  }

  if (kind === 'yuzu') {
    const outer = new THREE.MeshPhysicalMaterial({
      map: tex.yuzu,
      color: 0xffd268,
      roughness: 0.12,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.86,
      emissive: 0x7c4200,
      emissiveIntensity: 0.18,
      envMap: tex.env,
      envMapIntensity: 1.45,
    });
    const inner = new THREE.MeshPhysicalMaterial({
      map: tex.yuzu,
      color: 0xffe596,
      roughness: 0.06,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.92,
      emissive: 0x8f5200,
      emissiveIntensity: 0.22,
      envMap: tex.env,
      envMapIntensity: 1.75,
    });
    return [outer, inner];
  }

  // Silky Ivory Kagami-Mochi with Warm Golden Sweet-Chestnut Center Sheen
  const outer = new THREE.MeshPhysicalMaterial({
    map: tex.mochi,
    color: 0xfffdf9,
    roughness: 0.62,
    metalness: 0.0,
    clearcoat: 0.18,
    clearcoatRoughness: 0.55,
    envMap: tex.env,
    envMapIntensity: 0.55,
  });
  const inner = new THREE.MeshPhysicalMaterial({
    color: 0xf7e6be,
    roughness: 0.26,
    metalness: 0.04,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
    envMap: tex.env,
    envMapIntensity: 0.9,
  });
  return [outer, inner];
}

// Game State
const activeGroup = new THREE.Group();
scene.add(activeGroup);

const monument2027 = createGold2027Monument(tex.env);
monument2027.group.visible = false;
scene.add(monument2027.group);

let actIdx = 0;
let phase = 'playing'; // 'playing' | 'settling' | 'finale' | 'result'
let pieces = []; // { mesh, vel, angVel, sliceable, dropped, enterT, matSet }
let actCutsDone = 0;
let actScores = [];
let perfectCount = 0;
let totalRunSlices = 0;
let settleTimer = 0;
let stampTimer = 0;
let hitStopTimer = 0;
let slowMoTimer = 0;
let shakeAmt = 0;
let bumpTimeout = null;
let sealTimeouts = [];
let hasEverSliced = false;

const fx = { gold: 0, slash: 0 };

// Pointer Drag State
let dragging = false;
let dragStart = { x: 0, y: 0 };
let dragCurr = { x: 0, y: 0 };
let completedSlash = null; // { x1, y1, x2, y2, life }

// Reusable corner vectors for exact world-space bounding-box floor settling
const _corners = Array.from({ length: 8 }, () => new THREE.Vector3());

function getWorldMinY(mesh) {
  const geo = mesh.geometry;
  if (!geo.boundingBox) geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const min = bb.min;
  const max = bb.max;
  _corners[0].set(min.x, min.y, min.z);
  _corners[1].set(min.x, min.y, max.z);
  _corners[2].set(min.x, max.y, min.z);
  _corners[3].set(min.x, max.y, max.z);
  _corners[4].set(max.x, min.y, min.z);
  _corners[5].set(max.x, min.y, max.z);
  _corners[6].set(max.x, max.y, min.z);
  _corners[7].set(max.x, max.y, max.z);
  mesh.updateMatrixWorld(true);
  let lowest = Infinity;
  for (let i = 0; i < 8; i++) {
    _corners[i].applyMatrix4(mesh.matrixWorld);
    if (_corners[i].y < lowest) lowest = _corners[i].y;
  }
  return lowest;
}

function clearPieces() {
  for (const p of pieces) {
    activeGroup.remove(p.mesh);
    if (p.mesh.geometry) p.mesh.geometry.dispose();
  }
  pieces = [];
}

function spawnPiece(geo, mats, pos, { sliceable = true, enterDrop = true } = {}) {
  const mesh = new THREE.Mesh(geo, mats);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.position.copy(pos);
  activeGroup.add(mesh);

  // Align flush on BOARD_Y (or sumi-slate mat on Act IV) initially
  const baseFloor = ACTS[actIdx].mode === 'multi' ? BOARD_Y + 0.024 : BOARD_Y;
  const minY = getWorldMinY(mesh);
  mesh.position.y += (baseFloor - minY);
  const restY = mesh.position.y;
  if (enterDrop) {
    mesh.position.y = restY + 0.55;
    mesh.scale.setScalar(0.92);
  }

  const piece = {
    mesh,
    mats,
    vel: new THREE.Vector3(0, enterDrop ? -1.4 : 0, 0),
    angVel: new THREE.Vector3(0, 0, 0),
    sliceable,
    enterT: enterDrop ? 0 : 1,
    restY,
    settled: !enterDrop,
  };
  pieces.push(piece);
  return piece;
}

function updateHUD() {
  const act = ACTS[actIdx];
  actNumEl.textContent = `ACT ${act.roman} / V`;
  actTitleEl.textContent = act.title;
  goalBadge.textContent = act.badge;
  goalText.textContent = act.hint;

  if (act.mode === 'multi' && actCutsDone > 0 && actCutsDone < act.cutsNeeded) {
    const rem = act.cutsNeeded - actCutsDone;
    goalBadge.textContent = `${rem} LEFT`;
    goalText.textContent = `SLICE AGAIN · ${pieces.length} PIECES ON BOARD`;
  } else if (act.mode === 'carve2027' && actCutsDone > 0 && actCutsDone < act.cutsNeeded) {
    const rem = act.cutsNeeded - actCutsDone;
    goalBadge.textContent = `${rem} LEFT`;
    goalText.textContent = rem === 1 ? 'FINAL CUT TO FREE 2027' : 'SHEAR ANOTHER ICE SLAB AWAY';
  }

  if (actScores.length === 0) {
    precisionVal.textContent = '—';
  } else {
    const avg = Math.round(actScores.reduce((a, b) => a + b, 0) / actScores.length);
    precisionVal.textContent = `${avg}%`;
  }

  actDots.forEach((dot, i) => {
    dot.classList.toggle('done', i < actIdx);
    dot.classList.toggle('active', i === actIdx);
  });
}

function bumpPrecisionPill() {
  precisionPill.classList.add('bump');
  if (bumpTimeout) clearTimeout(bumpTimeout);
  bumpTimeout = setTimeout(() => precisionPill.classList.remove('bump'), 260);
}

function showStamp(sealChar, ratioText, gradeText, holdSec = 1.45) {
  stampSeal.textContent = sealChar;
  stampRatio.textContent = ratioText;
  stampGrade.textContent = gradeText;
  stampPop.classList.add('show');
  stampTimer = holdSec;
}

function hideStamp() {
  stampPop.classList.remove('show');
  stampTimer = 0;
}

function loadAct(index) {
  actIdx = index;
  actCutsDone = 0;
  phase = 'playing';
  settleTimer = 0;
  clearPieces();
  hideStamp();
  bottomBar.classList.remove('hidden');

  const act = ACTS[actIdx];
  const isV = act.mode === 'carve2027';
  const mats = createMaterialSet(act.matKind, isV);

  studio.setSlateVisible(act.mode === 'multi');
  monument2027.group.visible = isV;
  if (isV) {
    monument2027.group.position.set(0, BOARD_Y + 0.01, 0.05);
    monument2027.group.scale.setScalar(0.94);
    monument2027.group.rotation.set(0, 0, 0);
    monument2027.goldMat.emissiveIntensity = 0.08;
  }

  studio.setDawn(actIdx * 0.14);

  if (actIdx === 0) {
    // Act I: Frosted Glacial 2026 Ice Block (front face carries crisp vermilion 2026!)
    const geo = createBeveledBlockGeo(1.68, 1.06, 0.92, 0.058, 5, true);
    spawnPiece(geo, mats, new THREE.Vector3(0, 0.53, 0.05));
  } else if (actIdx === 1) {
    // Act II: Deep Kyoto Uji-Matcha Yokan Slab flecked with gold leaf
    const geo = createBeveledBlockGeo(1.86, 0.86, 0.94, 0.045, 5, false);
    spawnPiece(geo, mats, new THREE.Vector3(0, 0.43, 0.05));
  } else if (actIdx === 2) {
    // Act III: Luminous Sunlit Yuzu-Honey Amber Prism
    const geo = createBeveledBlockGeo(1.48, 1.24, 0.92, 0.062, 5, false);
    spawnPiece(geo, mats, new THREE.Vector3(0, 0.62, 0.05));
  } else if (actIdx === 3) {
    // Act IV: Silky Ivory Kagami-Mochi Cushion on Dark Sumi-Slate Coaster
    const geo = createMochiCushionGeo(0.90, 0.84, 0.84);
    spawnPiece(geo, mats, new THREE.Vector3(0, 0.44, 0.05));
  } else {
    // Act V: Crystal-Clear Ice Monolith Visibly Encasing Solid-Gold 2027 Monument!
    const geo = createBeveledBlockGeo(2.08, 1.18, 0.96, 0.058, 5, false);
    spawnPiece(geo, mats, new THREE.Vector3(0, 0.59, 0.05));
  }

  camTargetPos.copy(camHomePos);
  camTargetLook.copy(camHomeLook);
  updateHUD();
}

function startNewCeremony() {
  sealTimeouts.forEach((t) => clearTimeout(t));
  sealTimeouts = [];
  resultPanel.classList.remove('open');
  resultPanel.hidden = true;
  omiMarks.forEach((m) => m.classList.remove('lit'));
  actScores = [];
  perfectCount = 0;
  totalRunSlices = 0;
  loadAct(0);
}

// Converts screen pixel coords -> NDC
function screenToNDC(x, y) {
  const rect = canvas.getBoundingClientRect();
  return new THREE.Vector2(
    ((x - rect.left) / rect.width) * 2 - 1,
    -((y - rect.top) / rect.height) * 2 + 1
  );
}

function projectToGuideCanvas(worldVec) {
  const p = worldVec.clone().project(camera);
  const w = guideCanvas.clientWidth;
  const h = guideCanvas.clientHeight;
  return { x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h };
}

// Executes a real 3D plane cut from screen drag A -> B
function performSlash(x1, y1, x2, y2) {
  if (phase !== 'playing') return;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const distPx = Math.hypot(dx, dy);
  if (distPx < 36) return;

  audio.ensure();
  audio.startMusic();

  const ndcA = screenToNDC(x1, y1);
  const ndcB = screenToNDC(x2, y2);

  const worldA = new THREE.Vector3(ndcA.x, ndcA.y, 0.5).unproject(camera);
  const worldB = new THREE.Vector3(ndcB.x, ndcB.y, 0.5).unproject(camera);
  const dirA = worldA.sub(camera.position).normalize();
  const dirB = worldB.sub(camera.position).normalize();

  const planeOrigin = camera.position.clone();
  const planeNormal = new THREE.Vector3().crossVectors(dirA, dirB);
  if (planeNormal.lengthSq() < 1e-10) return;
  planeNormal.normalize();

  // Compute approximate world slash center & direction at the board depth (z ~ 0.05)
  const midDir = dirA.clone().add(dirB).normalize();
  const tBoard = (0.05 - camera.position.z) / (midDir.z || -1);
  const worldMid = camera.position.clone().addScaledVector(midDir, Math.max(2, Math.min(10, tBoard)));
  const slashDir3D = dirB.clone().sub(dirA).normalize();

  const act = ACTS[actIdx];
  const invMat = new THREE.Matrix4();
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const localN = new THREE.Vector3();

  let anySliced = false;
  let lastSplitInfo = null;
  const nextPieces = [];

  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    if (!piece.sliceable) {
      nextPieces.push(piece);
      continue;
    }

    piece.mesh.updateMatrixWorld(true);
    invMat.copy(piece.mesh.matrixWorld).invert();

    // Transform 3 plane points into local space -> exact scale/rotation-invariant local normal!
    p0.copy(planeOrigin).applyMatrix4(invMat);
    p1.copy(planeOrigin).add(dirA).applyMatrix4(invMat);
    p2.copy(planeOrigin).add(dirB).applyMatrix4(invMat);
    localN.subVectors(p1, p0).cross(p2.clone().sub(p0));
    if (localN.lengthSq() < 1e-10) {
      nextPieces.push(piece);
      continue;
    }
    localN.normalize();

    const res = sliceConvexGeometry(piece.mesh.geometry, p0, localN, 1);
    if (!res) {
      nextPieces.push(piece);
      continue;
    }

    anySliced = true;
    const worldCutPos = res.cutCentroid.clone().applyMatrix4(piece.mesh.matrixWorld);
    lastSplitInfo = {
      posVol: res.posVol,
      negVol: res.negVol,
      worldCutPos,
    };

    const mats = piece.mats;
    const worldPosPos = res.posOffset.clone().applyMatrix4(piece.mesh.matrixWorld);
    const worldNegPos = res.negOffset.clone().applyMatrix4(piece.mesh.matrixWorld);
    const origQuat = piece.mesh.quaternion.clone();

    // Remove original unsplit mesh
    activeGroup.remove(piece.mesh);
    piece.mesh.geometry.dispose();

    // Determine which half is smaller for Act V carving (carved slab flies off, main crystal stays!)
    const posIsSmaller = res.posVol < res.negVol;
    const isFinalCarve = act.mode === 'carve2027' && (actCutsDone + 1 >= act.cutsNeeded);

    const makeHalf = (geo, worldPos, sign, isCarvedSlab) => {
      const m = new THREE.Mesh(geo, mats);
      m.position.copy(worldPos);
      m.quaternion.copy(origQuat);
      m.castShadow = true;
      m.receiveShadow = true;
      activeGroup.add(m);

      // Tactile Zangeki Tofu separation velocity!
      const horizN = new THREE.Vector3(planeNormal.x, 0, planeNormal.z);
      if (horizN.lengthSq() < 0.04) horizN.set(1, 0, 0);
      horizN.normalize();

      const sepMag = isFinalCarve ? 2.85 : (isCarvedSlab ? 2.15 : (act.mode === 'carve2027' ? 0.02 : 0.78));
      const vel = horizN.clone().multiplyScalar(sign * sepMag);

      // Diagonal slide gravity assist: upper half slides along diagonal cut face!
      if (Math.abs(planeNormal.y) > 0.30 && planeNormal.y * sign > 0 && !isFinalCarve) {
        const slideDir = new THREE.Vector3(planeNormal.x * sign, -0.35, 0).normalize();
        vel.addScaledVector(slideDir, 0.95);
        vel.y += 0.38;
      } else {
        vel.y += isCarvedSlab || isFinalCarve ? 1.15 : (act.mode === 'carve2027' ? 0.02 : 0.32);
      }

      const angMag = isFinalCarve ? 2.5 : (isCarvedSlab ? 2.2 : (act.mode === 'carve2027' ? 0.04 : 0.65));
      const angVel = new THREE.Vector3(
        (Math.random() - 0.5) * angMag * 0.45,
        (Math.random() - 0.5) * angMag * 0.35,
        -sign * (0.45 + Math.random() * 0.55) * angMag
      );

      // In Act V, non-final cuts keep only the larger crystal piece steady over 2027 while carved slabs fade cleanly away!
      let canSliceNext = act.mode === 'multi';
      if (act.mode === 'carve2027') {
        canSliceNext = !isFinalCarve && !isCarvedSlab;
      }

      // Clone materials individually for pieces that will dissolve smoothly so they never affect remaining active ice!
      const shouldFade = act.mode === 'carve2027' && (isCarvedSlab || isFinalCarve);
      const useMats = shouldFade ? mats.map((mt) => mt.clone()) : mats;
      m.material = useMats;

      const pObj = {
        mesh: m,
        mats: useMats,
        vel,
        angVel,
        sliceable: canSliceNext,
        fadeOut: shouldFade,
        fadeLife: 1.0,
        enterT: 1,
        restY: BOARD_Y,
        settled: false,
      };
      nextPieces.push(pObj);
    };

    if (act.mode === 'carve2027' && !isFinalCarve) {
      makeHalf(res.posGeo, worldPosPos, 1, posIsSmaller);
      makeHalf(res.negGeo, worldNegPos, -1, !posIsSmaller);
    } else {
      makeHalf(res.posGeo, worldPosPos, 1, false);
      makeHalf(res.negGeo, worldNegPos, -1, false);
    }
  }

  // Always animate the Damascus knife & visual cut line even on a near-miss,
  // but only advance the ceremony if a real 3D mesh was cleanly cut!
  completedSlash = { x1, y1, x2, y2, life: 1.0 };
  audio.bladeDraw();
  studio.triggerKnifeSlash(lastSplitInfo ? lastSplitInfo.worldCutPos : worldMid, slashDir3D, planeNormal);

  if (!anySliced) {
    showStamp('空', 'MISSED BLOCK', act.mode === 'carve2027' ? 'FOLLOW THE DASHED GUIDE' : 'SWIPE THROUGH THE BLOCK', 0.95);
    return;
  }

  hasEverSliced = true;
  pieces = nextPieces;
  actCutsDone++;
  totalRunSlices++;

  // Tactile Hit-Stop, Razor Screen Flash & Subtle Camera Punch
  hitStopTimer = 0.052;
  fx.slash = 0.85;
  shakeAmt = 0.042;

  // Evaluate Cut Craftsmanship!
  const angleDeg = Math.abs(Math.atan2(dy, dx) * (180 / Math.PI));
  const normAngle = angleDeg > 90 ? 180 - angleDeg : angleDeg; // 0 = horiz, 45 = diag, 90 = vert
  const totalVol = lastSplitInfo.posVol + lastSplitInfo.negVol;
  const pctA = (lastSplitInfo.posVol / totalVol) * 100;
  const pctB = 100 - pctA;

  let actPrecision = 88;
  let isPerfect = false;
  let sealChar = '美';
  let ratioText = `${pctA.toFixed(1)}% : ${pctB.toFixed(1)}%`;
  let gradeText = 'CLEAN CUT';

  if (act.mode === 'ratio') {
    const minor = Math.min(pctA, pctB);
    const target = act.targetRatio;
    const err = Math.abs(minor - target);
    actPrecision = Math.round(Math.max(58, Math.min(100, 100 - err * 1.95)));
    if (err <= 4.8) {
      isPerfect = true;
      sealChar = '極';
      gradeText = target === 50 ? 'PERFECT BALANCE' : 'PERFECT GOLDEN RATIO';
    } else if (err <= 10.5) {
      sealChar = '匠';
      gradeText = 'MASTER PRECISION';
    } else {
      sealChar = '美';
      gradeText = 'CLEAN SPLIT';
    }
    showStamp(sealChar, ratioText, gradeText, 1.55);
    completeAct(actPrecision, isPerfect);
  } else if (act.mode === 'diagonal') {
    const angErr = Math.abs(normAngle - act.targetAngle);
    const balErr = Math.abs(pctA - 50);
    actPrecision = Math.round(Math.max(60, Math.min(100, 100 - angErr * 1.45 - balErr * 0.55)));
    ratioText = `${normAngle.toFixed(1)}°  ·  ${pctA.toFixed(0)}:${pctB.toFixed(0)}`;
    if (angErr <= 9.5 && balErr <= 13) {
      isPerfect = true;
      sealChar = '極';
      gradeText = 'PERFECT 45° DIAGONAL';
    } else if (angErr <= 18.5) {
      sealChar = '匠';
      gradeText = 'SHARP DIAGONAL';
    } else {
      sealChar = '美';
      gradeText = 'CITRUS CLEAVE';
    }
    showStamp(sealChar, ratioText, gradeText, 1.55);
    completeAct(actPrecision, isPerfect);
  } else if (act.mode === 'multi') {
    const count = pieces.length;
    if (actCutsDone < act.cutsNeeded) {
      showStamp('斬', `CUT ${actCutsDone} / ${act.cutsNeeded}`, `${count} SILKY PIECES`, 0.92);
      audio.sliceMaterial(act.matKind, false);
      studio.spawnSliceVFX(lastSplitInfo.worldCutPos, slashDir3D, planeNormal, act.matKind, false);
      updateHUD();
      return;
    } else {
      actPrecision = count >= 6 ? 100 : count === 5 ? 95 : count === 4 ? 89 : 80;
      isPerfect = count >= 5;
      sealChar = isPerfect ? '極' : '匠';
      gradeText = isPerfect ? 'MASTER MULTI-CUT' : 'CRISP KAGAMI MOCHI';
      showStamp(sealChar, `${count} PIECES`, gradeText, 1.5);
      completeAct(actPrecision, isPerfect);
    }
  } else if (act.mode === 'carve2027') {
    if (actCutsDone < act.cutsNeeded) {
      studio.setDawn(0.56 + actCutsDone * 0.14);
      monument2027.goldMat.emissiveIntensity = 0.28 + actCutsDone * 0.10;
      showStamp('彫', `CARVE ${actCutsDone} / ${act.cutsNeeded}`, '2027 EMERGING', 0.95);
      audio.sliceMaterial('ice', true);
      studio.spawnSliceVFX(lastSplitInfo.worldCutPos, slashDir3D, planeNormal, 'ice', true);
      updateHUD();
      return;
    } else {
      // CLIMAX: Final crystal ice slab cleaved clean away — unveil solid-gold 2027 in Kyoto morning dawn!
      actPrecision = 100;
      isPerfect = true;
      actScores.push(actPrecision);
      perfectCount++;
      updateHUD();
      bumpPrecisionPill();

      // Ensure EVERY remaining ice piece dissolves swiftly away so 2027 is 100% unobstructed!
      for (const p of pieces) {
        if (!p.fadeOut) {
          p.fadeOut = true;
          p.fadeLife = 1.0;
          p.mats = p.mats.map((mt) => mt.clone());
          p.mesh.material = p.mats;
        }
      }

      slowMoTimer = 0.48;
      fx.gold = 0.72;
      studio.setDawn(1.0);
      audio.sliceMaterial('ice', true);
      audio.reveal2027();
      studio.spawnSliceVFX(new THREE.Vector3(0, 0.72, 0.05), slashDir3D, planeNormal, 'ice', true);
      studio.spawnDawnShimmer(new THREE.Vector3(0, 0.65, 0.05));
      showStamp('祝', '2027 UNVEILED', 'HAPPY NEW YEAR', 1.15);

      phase = 'finale';
      settleTimer = 1.22;
      bottomBar.classList.add('hidden');
      // Keep portrait-safe distance so ALL FOUR gold digits ("2027") breathe cleanly in upper half!
      camTargetPos.set(0, camHomePos.y - 0.55, camHomePos.z - 0.12);
      camTargetLook.set(0, 0.02, 0.05);
      return;
    }
  }

  audio.sliceMaterial(act.matKind, isPerfect);
  if (isPerfect) {
    fx.gold = 0.52;
    setTimeout(() => audio.hankoStamp(), 90);
  }
  studio.spawnSliceVFX(lastSplitInfo.worldCutPos, slashDir3D, planeNormal, act.matKind, isPerfect);
}

function completeAct(score, isPerfect) {
  actScores.push(score);
  if (isPerfect) perfectCount++;
  updateHUD();
  bumpPrecisionPill();
  // Ensure stamp fades out cleanly BEFORE next Act arrives
  stampTimer = Math.min(stampTimer, 1.15);
  phase = 'settling';
  settleTimer = 1.45;
}

function loadCollectedFortunes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveCollectedFortune(idx) {
  const list = loadCollectedFortunes();
  if (!list.includes(idx)) list.push(idx);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
  return list.length;
}

function openOmikujiResult() {
  phase = 'result';
  hideStamp();

  const avg = actScores.length
    ? Math.round(actScores.reduce((a, b) => a + b, 0) / actScores.length)
    : 92;
  const sealsEarned = avg >= 92 ? 3 : avg >= 82 ? 2 : 1;

  // Deterministic-variety collectible 2027 fortune slip
  const collectedBefore = loadCollectedFortunes();
  let chosenIdx = collectedBefore.length < FORTUNES.length
    ? FORTUNES.findIndex((_, i) => !collectedBefore.includes(i))
    : Math.floor(Math.random() * FORTUNES.length);
  if (chosenIdx < 0) chosenIdx = 0;

  const totalCollected = saveCollectedFortune(chosenIdx);
  const fortune = FORTUNES[chosenIdx];

  omiSeal.textContent = sealsEarned === 3 ? '大吉' : sealsEarned === 2 ? '中吉' : fortune.seal;
  omiFortune.textContent = fortune.text;
  statPrecision.textContent = `${avg}%`;
  statPerfects.textContent = `${perfectCount} / ${ACTS.length}`;
  statCollection.textContent = `${totalCollected} / ${FORTUNES.length}`;

  resultPanel.hidden = false;
  requestAnimationFrame(() => resultPanel.classList.add('open'));

  omiMarks.forEach((m) => m.classList.remove('lit'));
  for (let i = 0; i < sealsEarned; i++) {
    const tid = setTimeout(() => {
      omiMarks[i].classList.add('lit');
      audio.sealTick(i);
    }, 280 + i * 220);
    sealTimeouts.push(tid);
  }
}

// Pointer Events (Works Seamlessly for Touch & Mouse!)
canvas.addEventListener('pointerdown', (e) => {
  if (phase !== 'playing') return;
  audio.ensure();
  audio.startMusic();
  canvas.setPointerCapture(e.pointerId);
  dragging = true;
  dragStart = { x: e.clientX, y: e.clientY };
  dragCurr = { x: e.clientX, y: e.clientY };
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  dragCurr = { x: e.clientX, y: e.clientY };
});

function finishPointer(e) {
  if (!dragging) return;
  dragging = false;
  dragCurr = { x: e.clientX, y: e.clientY };
  performSlash(dragStart.x, dragStart.y, dragCurr.x, dragCurr.y);
}

canvas.addEventListener('pointerup', finishPointer);
canvas.addEventListener('pointercancel', () => { dragging = false; });

muteBtn.addEventListener('click', () => {
  audio.ensure();
  const muted = audio.toggleMute();
  iconSoundOn.toggleAttribute('hidden', muted);
  iconSoundOff.toggleAttribute('hidden', !muted);
  muteBtn.setAttribute('aria-pressed', String(muted));
});

replayBtn.addEventListener('click', () => {
  audio.ensure();
  audio.hankoStamp();
  startNewCeremony();
});

// 2D Editorial Guide & Live Razor Aim Line Renderer
function drawGuideOverlay(elapsed, dt) {
  const w = guideCanvas.clientWidth;
  const h = guideCanvas.clientHeight;
  gCtx.clearRect(0, 0, w, h);

  // 1. Subtle animated whisper guide while playing & not dragging
  if (phase === 'playing' && !dragging) {
    const act = ACTS[actIdx];
    let gA = act.guide.a;
    let gB = act.guide.b;
    // Update guide line dynamically for Act V's 3 carving planes based on the ACTUAL remaining sliceable crystal piece!
    if (act.mode === 'carve2027') {
      const targetPiece = pieces.find((p) => p.sliceable);
      const cx = targetPiece ? targetPiece.mesh.position.x : 0;
      if (actCutsDone === 0) {
        gA = [cx - 0.68, 1.42, 0.56];
        gB = [cx - 0.48, -0.10, 0.56];
      } else if (actCutsDone === 1) {
        gA = [cx + 0.52, 1.42, 0.56];
        gB = [cx + 0.36, -0.10, 0.56];
      } else {
        // Final cleave ALWAYS runs cleanly through the live center of the remaining crystal block!
        gA = [cx, 1.46, 0.56];
        gB = [cx, -0.12, 0.56];
      }
    } else if (act.mode === 'multi') {
      if (actCutsDone === 1) {
        gA = [0.74, 1.24, 0.52];
        gB = [-0.74, -0.04, 0.52];
      } else if (actCutsDone === 2) {
        gA = [-0.95, 0.56, 0.52];
        gB = [0.95, 0.56, 0.52];
      }
    }

    const pA = projectToGuideCanvas(new THREE.Vector3(...gA));
    const pB = projectToGuideCanvas(new THREE.Vector3(...gB));

    const alpha = hasEverSliced ? 0.34 : 0.52;
    gCtx.save();
    gCtx.strokeStyle = `rgba(217, 56, 41, ${alpha})`;
    gCtx.lineWidth = 1.5;
    gCtx.setLineDash([5, 6]);
    gCtx.lineDashOffset = -elapsed * 18;
    gCtx.beginPath();
    gCtx.moveTo(pA.x, pA.y);
    gCtx.lineTo(pB.x, pB.y);
    gCtx.stroke();

    // Gentle gliding ink bead along the guide trajectory
    const cycle = (elapsed * 0.58) % 1;
    const ease = cycle < 0.72 ? (cycle / 0.72) : 1;
    const beadAlpha = cycle < 0.72 ? Math.sin((cycle / 0.72) * Math.PI) : 0;
    const bx = pA.x + (pB.x - pA.x) * ease;
    const by = pA.y + (pB.y - pA.y) * ease;

    gCtx.setLineDash([]);
    gCtx.fillStyle = `rgba(217, 56, 41, ${beadAlpha * 0.85})`;
    gCtx.beginPath();
    gCtx.arc(bx, by, 4.2, 0, Math.PI * 2);
    gCtx.fill();

    gCtx.strokeStyle = `rgba(217, 56, 41, ${beadAlpha * 0.36})`;
    gCtx.lineWidth = 1.25;
    gCtx.beginPath();
    gCtx.arc(bx, by, 9.5, 0, Math.PI * 2);
    gCtx.stroke();
    gCtx.restore();
  }

  // 2. Live Razor Precision Line while Dragging
  if (dragging) {
    const dx = dragCurr.x - dragStart.x;
    const dy = dragCurr.y - dragStart.y;
    const len = Math.hypot(dx, dy);
    if (len > 8) {
      const ux = dx / len;
      const uy = dy / len;
      // Extend subtly past finger endpoints like an architectural caliper line
      const ext = 26;
      const sx = dragStart.x - ux * ext;
      const sy = dragStart.y - uy * ext;
      const ex = dragCurr.x + ux * ext;
      const ey = dragCurr.y + uy * ext;

      gCtx.save();
      gCtx.strokeStyle = 'rgba(255, 252, 245, 0.78)';
      gCtx.lineWidth = 4.5;
      gCtx.lineCap = 'round';
      gCtx.beginPath();
      gCtx.moveTo(sx, sy);
      gCtx.lineTo(ex, ey);
      gCtx.stroke();

      gCtx.strokeStyle = '#d93829';
      gCtx.lineWidth = 1.8;
      gCtx.beginPath();
      gCtx.moveTo(sx, sy);
      gCtx.lineTo(ex, ey);
      gCtx.stroke();

      // Delicate endpoint rings
      gCtx.fillStyle = '#d93829';
      gCtx.beginPath();
      gCtx.arc(dragStart.x, dragStart.y, 3.2, 0, Math.PI * 2);
      gCtx.arc(dragCurr.x, dragCurr.y, 3.8, 0, Math.PI * 2);
      gCtx.fill();

      // Live angle whisper for Act III Diagonal Cut
      if (ACTS[actIdx].mode === 'diagonal' && len > 28) {
        const ang = Math.abs(Math.atan2(dy, dx) * (180 / Math.PI));
        const deg = Math.round(ang > 90 ? 180 - ang : ang);
        const mx = (dragStart.x + dragCurr.x) * 0.5 + 16;
        const my = (dragStart.y + dragCurr.y) * 0.5 - 12;
        gCtx.font = '600 12px Georgia, serif';
        gCtx.fillStyle = Math.abs(deg - 45) <= 9 ? '#d93829' : '#241e19';
        gCtx.fillText(`${deg}°`, mx, my);
      }
      gCtx.restore();
    }
  }

  // 3. Fading Razor Brush Flash on Completed Cut
  if (completedSlash) {
    completedSlash.life -= dt * 2.8;
    if (completedSlash.life <= 0) {
      completedSlash = null;
    } else {
      const a = completedSlash.life;
      gCtx.save();
      gCtx.strokeStyle = `rgba(255, 255, 255, ${a * 0.92})`;
      gCtx.lineWidth = 5 * a;
      gCtx.lineCap = 'round';
      gCtx.beginPath();
      gCtx.moveTo(completedSlash.x1, completedSlash.y1);
      gCtx.lineTo(completedSlash.x2, completedSlash.y2);
      gCtx.stroke();

      gCtx.strokeStyle = `rgba(217, 56, 41, ${a * 0.65})`;
      gCtx.lineWidth = 1.6;
      gCtx.beginPath();
      gCtx.moveTo(completedSlash.x1, completedSlash.y1);
      gCtx.lineTo(completedSlash.x2, completedSlash.y2);
      gCtx.stroke();
      gCtx.restore();
    }
  }
}

// Responsive Resize (Strictly Tuned for Mobile 9:16 Portrait & Compact 360x640!)
function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  postFX.resize(Math.floor(w * dpr), Math.floor(h * dpr));

  guideCanvas.width = Math.floor(w * dpr);
  guideCanvas.height = Math.floor(h * dpr);
  gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const aspect = w / h;
  camera.aspect = aspect;
  // Calibrated for 9:16 portrait (390x844 & 360x640) so Hinoki board corners, Ikebana vase, teacup & gold 2027 all breathe cleanly!
  const narrowBoost = aspect < 0.60 ? (0.60 - aspect) * 4.4 : 0;
  camHomePos.set(0, 3.22 + narrowBoost * 0.48, 7.62 + narrowBoost * 1.85);
  if (phase === 'finale' || phase === 'result') {
    camTargetPos.set(0, camHomePos.y - 0.55, camHomePos.z - 0.14);
  } else {
    camTargetPos.copy(camHomePos);
  }
  camera.updateProjectionMatrix();
}

window.addEventListener('resize', onResize);

// Piece Physics Settling & Act Progression Loop
let lastTime = performance.now();
let elapsed = 0;

function tick(now) {
  requestAnimationFrame(tick);
  const rawDt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (hitStopTimer > 0) {
    hitStopTimer -= rawDt;
    drawGuideOverlay(elapsed, rawDt);
    postFX.render(scene, camera, fx, false);
    return;
  }

  let timeScale = 1.0;
  if (slowMoTimer > 0) {
    slowMoTimer = Math.max(0, slowMoTimer - rawDt);
    timeScale = 0.42 + (1 - slowMoTimer / 0.58) * 0.58;
  }

  const dt = rawDt * timeScale;
  elapsed += dt;

  // Decay post-FX pulses & camera shake
  fx.slash = Math.max(0, fx.slash - rawDt * 3.4);
  fx.gold = Math.max(phase === 'finale' || phase === 'result' ? 0.22 : 0, fx.gold - rawDt * 0.72);
  shakeAmt = Math.max(0, shakeAmt - rawDt * 0.18);

  if (stampTimer > 0) {
    stampTimer -= rawDt;
    if (stampTimer <= 0) hideStamp();
  }

  // Update physical sliced pieces on the Hinoki cutting board
  for (let i = pieces.length - 1; i >= 0; i--) {
    const p = pieces[i];
    if (p.fadeOut) {
      p.fadeLife -= rawDt * 1.35;
      if (p.fadeLife <= 0) {
        activeGroup.remove(p.mesh);
        if (p.mesh.geometry) p.mesh.geometry.dispose();
        p.mats.forEach((mt) => mt.dispose());
        pieces.splice(i, 1);
        continue;
      }
      const a = Math.max(0, p.fadeLife);
      p.mats.forEach((mt) => { mt.opacity = Math.min(mt.opacity, 0.44 * a); });
    }

    if (p.enterT < 1) {
      p.enterT = Math.min(1, p.enterT + dt * 4.5);
      const ease = 1 - Math.pow(1 - p.enterT, 3);
      p.mesh.position.y = p.restY + (1 - ease) * 0.55;
      p.mesh.scale.setScalar(0.92 + ease * 0.08);
      if (p.enterT >= 1) {
        p.vel.set(0, 0, 0);
        p.settled = true;
      }
      continue;
    }

    if (p.settled) continue;

    p.vel.y -= 9.2 * dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.rotation.x += p.angVel.x * dt;
    p.mesh.rotation.y += p.angVel.y * dt;
    p.mesh.rotation.z += p.angVel.z * dt;

    // Floor boundary: Hinoki cutting board (y = 0) or lower plaster counter (y = -0.34)
    const onBoard = Math.abs(p.mesh.position.x) < 1.44 && Math.abs(p.mesh.position.z - 0.05) < 1.02;
    const floorY = onBoard ? (ACTS[actIdx].mode === 'multi' ? BOARD_Y + 0.024 : BOARD_Y) : -0.34;
    const minY = getWorldMinY(p.mesh);

    if (minY < floorY) {
      p.mesh.position.y += (floorY - minY);
      if (p.vel.y < -0.45) {
        p.vel.y *= -0.18;
      } else {
        p.vel.y = 0;
      }
      const damp = Math.pow(0.06, dt);
      p.vel.x *= damp;
      p.vel.z *= damp;
      p.angVel.multiplyScalar(Math.pow(0.04, dt));

      if (p.vel.lengthSq() < 0.0008 && p.angVel.lengthSq() < 0.002) {
        p.vel.set(0, 0, 0);
        p.angVel.set(0, 0, 0);
        p.settled = true;
      }
    }
  }

  // Subtle majestic golden shimmer on the unveiled 2027 monument!
  if (monument2027.group.visible) {
    if (phase === 'finale' || phase === 'result') {
      const targetScale = 0.98;
      monument2027.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, rawDt * 2.8));
      monument2027.group.position.y += (BOARD_Y + 0.12 - monument2027.group.position.y) * Math.min(1, rawDt * 2.6);
      monument2027.group.rotation.y = Math.sin(elapsed * 0.72) * 0.14;
      monument2027.goldMat.emissiveIntensity = 0.12 + Math.sin(elapsed * 2.2) * 0.03;
    }
  }

  // Act transition timers
  if (phase === 'settling') {
    settleTimer -= rawDt;
    if (settleTimer <= 0) {
      loadAct(actIdx + 1);
    }
  } else if (phase === 'finale') {
    settleTimer -= rawDt;
    if (settleTimer <= 0) {
      openOmikujiResult();
    }
  }

  // Smooth Camera Motion + Subtle Breath & Razor Micro-Shake
  camPos.lerp(camTargetPos, Math.min(1, rawDt * 3.8));
  camLook.lerp(camTargetLook, Math.min(1, rawDt * 3.8));
  const sx = (Math.random() - 0.5) * shakeAmt;
  const sy = (Math.random() - 0.5) * shakeAmt;
  camera.position.set(
    camPos.x + Math.sin(elapsed * 0.45) * 0.045 + sx,
    camPos.y + Math.cos(elapsed * 0.38) * 0.025 + sy,
    camPos.z
  );
  camera.lookAt(camLook);

  studio.update(dt, elapsed);
  drawGuideOverlay(elapsed, rawDt);
  postFX.render(scene, camera, fx, false);
}

// Read-only state hook for automated QA inspection
window.__ZEN_STATE__ = () => ({
  actIdx,
  actTitle: ACTS[actIdx]?.title,
  phase,
  pieceCount: pieces.length,
  actCutsDone,
  totalRunSlices,
  actScores: [...actScores],
  perfectCount,
});

onResize();
loadAct(0);
requestAnimationFrame(tick);

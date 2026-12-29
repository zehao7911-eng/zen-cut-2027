import * as THREE from '../vendor/three.module.min.js';
import { createZenCutTextures } from './textures.js?v=4';
import { EditorialPostFX } from './postfx.js?v=4';
import { ZenAudio } from './audio.js?v=4';
import {
  createBeveledBlockGeo,
  createFacetedCrystalGeo,
  createMochiCushionGeo,
  sliceConvexGeometry,
} from './slicer.js?v=4';
import { BOARD_Y, createZenStudio, createGold2027Monument } from './studio.js?v=4';

const STORAGE_FORTUNES = 'zen_cut_2027_fortunes_v1';
const STORAGE_BEST = 'zen_cut_2027_best_v1';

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
const stampDelta = document.getElementById('stamp-delta');
const stampGrade = document.getElementById('stamp-grade');
const stampMeter = document.getElementById('stamp-meter');
const stampMeterFill = document.getElementById('stamp-meter-fill');
const stampMeterTarget = document.getElementById('stamp-meter-target');
const bottomBar = document.getElementById('bottom-bar');
const goalBadge = document.getElementById('goal-badge');
const goalText = document.getElementById('goal-text');
const actDots = Array.from(document.querySelectorAll('#act-dots .dot'));
const resultPanel = document.getElementById('result-panel');
const omiSeal = document.getElementById('omi-seal');
const omiRank = document.getElementById('omi-rank');
const omiNewBest = document.getElementById('omi-new-best');
const omiFortune = document.getElementById('omi-fortune');
const omiMarks = Array.from(document.querySelectorAll('#omi-stars .mark'));
const omiActCells = Array.from(document.querySelectorAll('#omi-acts .ab-cell'));
const statPrecision = document.getElementById('stat-precision');
const statBest = document.getElementById('stat-best');
const statCollection = document.getElementById('stat-collection');
const replayBtn = document.getElementById('replay-btn');

// Three.js Renderer, Scene & Editorial Camera
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xefe5d6);

const BASE_FOV = 38;
const camera = new THREE.PerspectiveCamera(BASE_FOV, window.innerWidth / window.innerHeight, 0.1, 60);
const camHomePos = new THREE.Vector3(0, 3.22, 7.62);
const camHomeLook = new THREE.Vector3(0, 0.56, 0);
const camPos = camHomePos.clone();
const camLook = camHomeLook.clone();
const camTargetPos = camHomePos.clone();
const camTargetLook = camHomeLook.clone();
let fovKick = 0;

// Kyoto Morning Softbox Lighting Rig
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

// Materials Factory for Each Sculpted Culinary / Crystal Material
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
      emissive: isActV ? 0x16425e : 0x000000,
      emissiveIntensity: 0,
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
    const outer = new THREE.MeshPhysicalMaterial({
      map: tex.matcha,
      color: 0xffffff,
      roughness: 0.38,
      metalness: 0.05,
      clearcoat: 0.36,
      clearcoatRoughness: 0.24,
      envMap: tex.env,
      envMapIntensity: 0.85,
    });
    const inner = new THREE.MeshPhysicalMaterial({
      map: tex.matcha,
      color: 0xe0f5e5,
      roughness: 0.16,
      metalness: 0.04,
      clearcoat: 0.72,
      clearcoatRoughness: 0.12,
      envMap: tex.env,
      envMapIntensity: 1.15,
    });
    return [outer, inner];
  }

  if (kind === 'yuzu') {
    const outer = new THREE.MeshPhysicalMaterial({
      map: tex.yuzu,
      color: 0xffd268,
      roughness: 0.10,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.86,
      emissive: 0x7c4200,
      emissiveIntensity: 0.18,
      envMap: tex.env,
      envMapIntensity: 1.5,
    });
    const inner = new THREE.MeshPhysicalMaterial({
      map: tex.yuzu,
      color: 0xffe69c,
      roughness: 0.05,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 0.92,
      emissive: 0x8f5200,
      emissiveIntensity: 0.24,
      envMap: tex.env,
      envMapIntensity: 1.8,
    });
    return [outer, inner];
  }

  // Silky Ivory Kagami-Mochi Exterior + Concentric Golden Sweet-Chestnut (Kuri-Kinton) Fresh-Cut Inner Heart!
  const outer = new THREE.MeshPhysicalMaterial({
    map: tex.mochi,
    color: 0xfffdf9,
    roughness: 0.62,
    metalness: 0.0,
    clearcoat: 0.18,
    clearcoatRoughness: 0.52,
    envMap: tex.env,
    envMapIntensity: 0.55,
  });
  const inner = new THREE.MeshPhysicalMaterial({
    map: tex.mochiCore,
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.62,
    clearcoatRoughness: 0.18,
    envMap: tex.env,
    envMapIntensity: 0.95,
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
let pieces = [];
let actCutsDone = 0;
let actScores = [];
let actTiers = [];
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
let trophyPulse = 0;

const fx = { gold: 0, slash: 0 };

// Pointer Drag State
let dragging = false;
let dragStart = { x: 0, y: 0 };
let dragCurr = { x: 0, y: 0 };
let completedSlash = null;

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

function getActFloorY(mode) {
  if (mode === 'multi') return BOARD_Y + 0.024;
  if (mode === 'matcha') return BOARD_Y + 0.008;
  return BOARD_Y;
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

  const act = ACTS[actIdx];
  const baseFloor = getActFloorY(act.mode === 'multi' ? 'multi' : act.matKind);
  const minY = getWorldMinY(mesh);
  mesh.position.y += (baseFloor - minY);
  const restY = mesh.position.y;
  if (enterDrop) {
    mesh.position.y = restY + 0.52;
    mesh.scale.setScalar(0.92);
  }

  const piece = {
    mesh,
    mats,
    vel: new THREE.Vector3(0, enterDrop ? -1.4 : 0, 0),
    angVel: new THREE.Vector3(0, 0, 0),
    sliceable,
    partDelay: 0,
    partSoundPlayed: true,
    fadeOut: false,
    fadeLife: 1,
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

function showStamp(sealChar, ratioText, gradeText, { holdSec = 1.45, deltaText = null, meterPct = null, targetPct = null, divine = false } = {}) {
  stampSeal.textContent = sealChar;
  stampRatio.textContent = ratioText;
  stampGrade.textContent = gradeText;
  stampPop.classList.toggle('divine', !!divine);

  if (deltaText) {
    stampDelta.textContent = deltaText;
    stampDelta.hidden = false;
  } else {
    stampDelta.hidden = true;
  }

  if (meterPct !== null && targetPct !== null) {
    stampMeterFill.style.width = `${Math.max(4, Math.min(96, meterPct))}%`;
    stampMeterTarget.style.left = `${Math.max(4, Math.min(96, targetPct))}%`;
    stampMeter.hidden = false;
  } else {
    stampMeter.hidden = true;
  }

  stampPop.classList.add('show');
  stampTimer = holdSec;
}

function hideStamp() {
  stampPop.classList.remove('show');
  stampPop.classList.remove('divine');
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

  studio.setActStage(isV ? 'carve2027' : (act.mode === 'multi' ? 'multi' : act.matKind));
  monument2027.group.visible = isV;
  if (isV) {
    monument2027.group.position.set(0, BOARD_Y + 0.01, 0.05);
    monument2027.group.scale.setScalar(0.94);
    monument2027.group.rotation.set(0, 0, 0);
    monument2027.goldMat.emissiveIntensity = 0.09;
  }

  studio.setDawn(actIdx * 0.14);

  if (actIdx === 0) {
    const geo = createBeveledBlockGeo(1.68, 1.06, 0.92, 0.058, 5, true);
    spawnPiece(geo, mats, new THREE.Vector3(0, 0.53, 0.05), { enterDrop: totalRunSlices > 0 });
  } else if (actIdx === 1) {
    const geo = createBeveledBlockGeo(1.86, 0.86, 0.94, 0.045, 5, false);
    spawnPiece(geo, mats, new THREE.Vector3(0, 0.43, 0.05));
  } else if (actIdx === 2) {
    // Act III: Sculpted Octagonal Emerald-Cut Sunlit Yuzu-Amber Crystal Gem!
    const geo = createFacetedCrystalGeo(1.52, 1.26, 0.94, 0.24);
    spawnPiece(geo, mats, new THREE.Vector3(0, 0.63, 0.05));
  } else if (actIdx === 3) {
    const geo = createMochiCushionGeo(0.90, 0.84, 0.84);
    spawnPiece(geo, mats, new THREE.Vector3(0, 0.44, 0.05));
  } else {
    // Act V: Sculpted Faceted Glacial Monolith Visibly Encasing Solid 24k Gold 2027!
    const geo = createFacetedCrystalGeo(2.12, 1.22, 0.98, 0.20);
    spawnPiece(geo, mats, new THREE.Vector3(0, 0.61, 0.05));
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
  actTiers = [];
  perfectCount = 0;
  totalRunSlices = 0;
  loadAct(0);
}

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

function screenDragToWorldRay(x1, y1, x2, y2) {
  const ndcA = screenToNDC(x1, y1);
  const ndcB = screenToNDC(x2, y2);
  const worldA = new THREE.Vector3(ndcA.x, ndcA.y, 0.5).unproject(camera);
  const worldB = new THREE.Vector3(ndcB.x, ndcB.y, 0.5).unproject(camera);
  const dirA = worldA.sub(camera.position).normalize();
  const dirB = worldB.sub(camera.position).normalize();
  const midDir = dirA.clone().add(dirB).normalize();
  const tBoard = (0.05 - camera.position.z) / (midDir.z || -1);
  const worldMid = camera.position.clone().addScaledVector(midDir, Math.max(2, Math.min(11, tBoard)));
  const slashDir3D = dirB.clone().sub(dirA).normalize();
  return { dirA, dirB, worldMid, slashDir3D };
}

// Executes a real 3D plane cut from screen drag A -> B with 110ms Zangeki seam-glint choreography!
function performSlash(x1, y1, x2, y2) {
  if (phase !== 'playing') return;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const distPx = Math.hypot(dx, dy);
  if (distPx < 36) return;

  audio.ensure();
  audio.startMusic();

  const { dirA, dirB, worldMid, slashDir3D } = screenDragToWorldRay(x1, y1, x2, y2);
  const planeOrigin = camera.position.clone();
  const planeNormal = new THREE.Vector3().crossVectors(dirA, dirB);
  if (planeNormal.lengthSq() < 1e-10) return;
  planeNormal.normalize();

  const act = ACTS[actIdx];
  const invMat = new THREE.Matrix4();
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const localN = new THREE.Vector3();

  let anySliced = false;
  let lastSplitInfo = null;
  const nextPieces = [];
  const zangekiDelay = act.mode === 'multi' ? 0.055 : 0.135;

  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    if (!piece.sliceable) {
      nextPieces.push(piece);
      continue;
    }

    piece.mesh.updateMatrixWorld(true);
    invMat.copy(piece.mesh.matrixWorld).invert();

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

    activeGroup.remove(piece.mesh);
    piece.mesh.geometry.dispose();

    const posIsSmaller = res.posVol < res.negVol;
    const isFinalCarve = act.mode === 'carve2027' && (actCutsDone + 1 >= act.cutsNeeded);

    const makeHalf = (geo, worldPos, sign, isCarvedSlab, playSeamSound) => {
      const m = new THREE.Mesh(geo, mats);
      // Hairline initial kiss offset along planeNormal so the Zangeki cut seam visibly opens cleanly!
      m.position.copy(worldPos).addScaledVector(planeNormal, sign * 0.008);
      m.quaternion.copy(origQuat);
      m.castShadow = true;
      m.receiveShadow = true;
      activeGroup.add(m);

      const horizN = new THREE.Vector3(planeNormal.x, 0, planeNormal.z);
      if (horizN.lengthSq() < 0.04) horizN.set(1, 0, 0);
      horizN.normalize();

      const sepMag = isFinalCarve ? 2.85 : (isCarvedSlab ? 2.15 : (act.mode === 'carve2027' ? 0.02 : 0.82));
      const vel = horizN.clone().multiplyScalar(sign * sepMag);

      // Authentic Zangeki diagonal slide: upper diagonal wedge glides smoothly down the 45° plane!
      if (Math.abs(planeNormal.y) > 0.28 && planeNormal.y * sign > 0 && !isFinalCarve) {
        const slideDir = new THREE.Vector3(planeNormal.x * sign, -0.32, 0).normalize();
        vel.addScaledVector(slideDir, 1.05);
        vel.y += 0.28;
      } else {
        vel.y += isCarvedSlab || isFinalCarve ? 1.15 : (act.mode === 'carve2027' ? 0.02 : 0.26);
      }

      const angMag = isFinalCarve ? 2.5 : (isCarvedSlab ? 2.2 : (act.mode === 'carve2027' ? 0.04 : 0.62));
      const angVel = new THREE.Vector3(
        (Math.random() - 0.5) * angMag * 0.42,
        (Math.random() - 0.5) * angMag * 0.32,
        -sign * (0.45 + Math.random() * 0.55) * angMag
      );

      let canSliceNext = act.mode === 'multi';
      if (act.mode === 'carve2027') {
        canSliceNext = !isFinalCarve && !isCarvedSlab;
      }

      const shouldFade = act.mode === 'carve2027' && (isCarvedSlab || isFinalCarve);
      const useMats = shouldFade ? mats.map((mt) => mt.clone()) : mats;
      m.material = useMats;

      const pObj = {
        mesh: m,
        mats: useMats,
        vel,
        angVel,
        sliceable: canSliceNext,
        partDelay: isCarvedSlab || isFinalCarve ? 0.05 : zangekiDelay,
        partSoundPlayed: !playSeamSound,
        fadeOut: shouldFade,
        fadeLife: 1.0,
        enterT: 1,
        restY: BOARD_Y,
        settled: false,
      };
      nextPieces.push(pObj);
    };

    if (act.mode === 'carve2027' && !isFinalCarve) {
      makeHalf(res.posGeo, worldPosPos, 1, posIsSmaller, true);
      makeHalf(res.negGeo, worldNegPos, -1, !posIsSmaller, false);
    } else {
      makeHalf(res.posGeo, worldPosPos, 1, false, true);
      makeHalf(res.negGeo, worldNegPos, -1, false, false);
    }
  }

  completedSlash = { x1, y1, x2, y2, life: 1.0 };
  audio.bladeDraw();

  if (!anySliced) {
    studio.triggerKnifeSlash(worldMid, slashDir3D, planeNormal, false, false);
    showStamp('空', 'MISSED BLOCK', act.mode === 'carve2027' ? 'FOLLOW THE DASHED GUIDE' : 'SWIPE THROUGH THE BLOCK', { holdSec: 0.95 });
    return;
  }

  hasEverSliced = true;
  pieces = nextPieces;
  actCutsDone++;
  totalRunSlices++;

  // Tactile Hit-Stop, Razor Screen Flash, FOV Micro-Punch & Subtle Camera Shake!
  hitStopTimer = 0.054;
  fx.slash = 0.88;
  shakeAmt = 0.045;
  fovKick = -1.75;

  // Evaluate Cut Craftsmanship across 4 Tiers (神 DIVINE / 極 PERFECT / 匠 MASTER / 美 CLEAN)
  const angleDeg = Math.abs(Math.atan2(dy, dx) * (180 / Math.PI));
  const normAngle = angleDeg > 90 ? 180 - angleDeg : angleDeg;
  const totalVol = lastSplitInfo.posVol + lastSplitInfo.negVol;
  const pctA = (lastSplitInfo.posVol / totalVol) * 100;
  const pctB = 100 - pctA;

  let actPrecision = 88;
  let tier = 'clean'; // 'clean' | 'master' | 'perfect' | 'divine'
  let sealChar = '美';
  let ratioText = `${pctA.toFixed(1)}% : ${pctB.toFixed(1)}%`;
  let gradeText = 'CLEAN CUT';
  let deltaText = null;
  let meterPct = null;
  let targetPct = null;

  if (act.mode === 'ratio') {
    const minor = Math.min(pctA, pctB);
    const target = act.targetRatio;
    const err = Math.abs(minor - target);
    actPrecision = Math.round(Math.max(58, Math.min(100, 100 - err * 1.95)));
    deltaText = `Δ ${err.toFixed(1)}%`;
    meterPct = minor;
    targetPct = target;

    if (err <= 1.8) {
      tier = 'divine';
      actPrecision = 100;
      sealChar = '神';
      gradeText = target === 50 ? 'DIVINE SYMMETRY' : 'DIVINE GOLDEN RATIO';
    } else if (err <= 4.8) {
      tier = 'perfect';
      sealChar = '極';
      gradeText = target === 50 ? 'PERFECT BALANCE' : 'PERFECT GOLDEN RATIO';
    } else if (err <= 10.5) {
      tier = 'master';
      sealChar = '匠';
      gradeText = 'MASTER PRECISION';
    } else {
      tier = 'clean';
      sealChar = '美';
      gradeText = 'CLEAN SPLIT';
    }
    studio.triggerKnifeSlash(lastSplitInfo.worldCutPos, slashDir3D, planeNormal, true, tier === 'divine');
    showStamp(sealChar, ratioText, gradeText, { holdSec: 1.55, deltaText, meterPct, targetPct, divine: tier === 'divine' });
    completeAct(actPrecision, tier);
  } else if (act.mode === 'diagonal') {
    const angErr = Math.abs(normAngle - act.targetAngle);
    const balErr = Math.abs(pctA - 50);
    actPrecision = Math.round(Math.max(60, Math.min(100, 100 - angErr * 1.45 - balErr * 0.52)));
    ratioText = `${normAngle.toFixed(1)}° · ${pctA.toFixed(0)}:${pctB.toFixed(0)}`;
    deltaText = `Δ ${angErr.toFixed(1)}°`;
    meterPct = Math.min(96, Math.max(4, (normAngle / 90) * 100));
    targetPct = 50;

    if (angErr <= 3.5 && balErr <= 7.5) {
      tier = 'divine';
      actPrecision = 100;
      sealChar = '神';
      gradeText = 'DIVINE 45° BLADE';
    } else if (angErr <= 9.5 && balErr <= 13) {
      tier = 'perfect';
      sealChar = '極';
      gradeText = 'PERFECT 45° DIAGONAL';
    } else if (angErr <= 18.5) {
      tier = 'master';
      sealChar = '匠';
      gradeText = 'SHARP DIAGONAL';
    } else {
      tier = 'clean';
      sealChar = '美';
      gradeText = 'CITRUS CLEAVE';
    }
    studio.triggerKnifeSlash(lastSplitInfo.worldCutPos, slashDir3D, planeNormal, true, tier === 'divine');
    showStamp(sealChar, ratioText, gradeText, { holdSec: 1.55, deltaText, meterPct, targetPct, divine: tier === 'divine' });
    completeAct(actPrecision, tier);
  } else if (act.mode === 'multi') {
    if (studio.popDaidai()) audio.daidaiPop();
    const count = pieces.length;
    if (actCutsDone < act.cutsNeeded) {
      studio.triggerKnifeSlash(lastSplitInfo.worldCutPos, slashDir3D, planeNormal, true, false);
      showStamp('斬', `CUT ${actCutsDone} / ${act.cutsNeeded}`, `${count} SILKY PIECES`, { holdSec: 0.90 });
      audio.sliceMaterial(act.matKind, 'clean');
      studio.spawnSliceVFX(lastSplitInfo.worldCutPos, slashDir3D, planeNormal, act.matKind, 'clean');
      updateHUD();
      return;
    } else {
      if (count >= 6) {
        tier = 'divine';
        actPrecision = 100;
        sealChar = '神';
        gradeText = 'DIVINE MULTI-CUT';
      } else if (count === 5) {
        tier = 'perfect';
        actPrecision = 96;
        sealChar = '極';
        gradeText = 'MASTER MULTI-CUT';
      } else if (count === 4) {
        tier = 'master';
        actPrecision = 90;
        sealChar = '匠';
        gradeText = 'CRISP KAGAMI MOCHI';
      } else {
        tier = 'clean';
        actPrecision = 82;
        sealChar = '美';
        gradeText = 'CLEAN MOCHI';
      }
      studio.triggerKnifeSlash(lastSplitInfo.worldCutPos, slashDir3D, planeNormal, true, tier === 'divine');
      showStamp(sealChar, `${count} PIECES`, gradeText, { holdSec: 1.50, divine: tier === 'divine' });
      completeAct(actPrecision, tier);
    }
  } else if (act.mode === 'carve2027') {
    if (actCutsDone < act.cutsNeeded) {
      studio.setDawn(0.56 + actCutsDone * 0.14);
      monument2027.goldMat.emissiveIntensity = 0.18 + actCutsDone * 0.08;
      studio.triggerKnifeSlash(lastSplitInfo.worldCutPos, slashDir3D, planeNormal, true, false);
      showStamp('彫', `CARVE ${actCutsDone} / ${act.cutsNeeded}`, '2027 EMERGING', { holdSec: 0.92 });
      audio.sliceMaterial('ice', 'perfect');
      studio.spawnSliceVFX(lastSplitInfo.worldCutPos, slashDir3D, planeNormal, 'ice', 'perfect');
      updateHUD();
      return;
    } else {
      // CLIMAX: Unveil solid 24k gold 2027 in Kyoto morning dawn!
      actPrecision = 100;
      tier = 'divine';
      actScores.push(actPrecision);
      actTiers.push(tier);
      perfectCount++;
      updateHUD();
      bumpPrecisionPill();

      for (const p of pieces) {
        if (!p.fadeOut) {
          p.fadeOut = true;
          p.fadeLife = 1.0;
          p.mats = p.mats.map((mt) => mt.clone());
          p.mesh.material = p.mats;
        }
      }

      slowMoTimer = 0.52;
      fx.gold = 0.74;
      studio.setDawn(1.0);
      studio.setActStage('finale');
      studio.triggerDawnRing();
      studio.triggerKnifeSlash(new THREE.Vector3(0, 0.72, 0.05), slashDir3D, planeNormal, true, true);
      audio.sliceMaterial('ice', 'divine');
      audio.reveal2027();
      studio.spawnSliceVFX(new THREE.Vector3(0, 0.72, 0.05), slashDir3D, planeNormal, 'ice', 'divine');
      studio.spawnDawnShimmer(new THREE.Vector3(0, 0.65, 0.05));
      showStamp('祝', '2027 UNVEILED', 'HAPPY NEW YEAR', { holdSec: 1.12, divine: true });

      phase = 'finale';
      settleTimer = 1.22;
      bottomBar.classList.add('hidden');
      camTargetPos.set(0, camHomePos.y - 0.55, camHomePos.z - 0.14);
      camTargetLook.set(0, 0.02, 0.05);
      return;
    }
  }

  audio.sliceMaterial(act.matKind, tier);
  if (tier === 'divine') {
    // Cinematic brief slow-mo golden sheen for Divine precision cuts!
    slowMoTimer = 0.28;
    fovKick = -2.35;
    fx.gold = 0.64;
    setTimeout(() => audio.hankoStamp(), 95);
  } else if (tier === 'perfect') {
    fx.gold = 0.46;
    setTimeout(() => audio.hankoStamp(), 95);
  }
  studio.spawnSliceVFX(lastSplitInfo.worldCutPos, slashDir3D, planeNormal, act.matKind, tier);
}

function completeAct(score, tier) {
  actScores.push(score);
  actTiers.push(tier);
  if (tier === 'divine' || tier === 'perfect') perfectCount++;
  updateHUD();
  bumpPrecisionPill();
  stampTimer = Math.min(stampTimer, 1.18);
  phase = 'settling';
  settleTimer = 1.48;
}

function loadCollectedFortunes() {
  try {
    const raw = localStorage.getItem(STORAGE_FORTUNES);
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
    localStorage.setItem(STORAGE_FORTUNES, JSON.stringify(list));
  } catch { /* ignore */ }
  return list.length;
}

function loadBestPrecision() {
  try {
    return Number(localStorage.getItem(STORAGE_BEST)) || 0;
  } catch {
    return 0;
  }
}

function saveBestPrecision(val) {
  try {
    localStorage.setItem(STORAGE_BEST, String(val));
  } catch { /* ignore */ }
}

function openOmikujiResult() {
  phase = 'result';
  hideStamp();

  const avg = actScores.length
    ? Math.round(actScores.reduce((a, b) => a + b, 0) / actScores.length)
    : 92;
  const sealsEarned = avg >= 94 ? 3 : avg >= 84 ? 2 : 1;

  const prevBest = loadBestPrecision();
  const isNewBest = avg > prevBest;
  const bestVal = Math.max(prevBest, avg);
  if (isNewBest) saveBestPrecision(bestVal);

  const collectedBefore = loadCollectedFortunes();
  let chosenIdx = collectedBefore.length < FORTUNES.length
    ? FORTUNES.findIndex((_, i) => !collectedBefore.includes(i))
    : Math.floor(Math.random() * FORTUNES.length);
  if (chosenIdx < 0) chosenIdx = 0;

  const totalCollected = saveCollectedFortune(chosenIdx);
  const fortune = FORTUNES[chosenIdx];

  const rankTitle = avg >= 95
    ? 'GRAND MASTER'
    : avg >= 90
      ? 'KYOTO BLADE'
      : avg >= 82
        ? 'ZEN ARTISAN'
        : 'FIRST DAWN';

  omiSeal.textContent = sealsEarned === 3 ? '大吉' : sealsEarned === 2 ? '中吉' : fortune.seal;
  omiRank.textContent = rankTitle;
  omiNewBest.hidden = !isNewBest;
  omiFortune.textContent = fortune.text;
  statPrecision.textContent = `${avg}%`;
  statBest.textContent = `${bestVal}%`;
  statCollection.textContent = `${totalCollected} / ${FORTUNES.length}`;

  // Populate 5-Act craftsmanship breakdown ribbon
  omiActCells.forEach((cell, i) => {
    const sc = actScores[i] ?? 100;
    const t = actTiers[i] || 'perfect';
    cell.querySelector('b').textContent = `${sc}%`;
    cell.classList.toggle('divine', t === 'divine');
  });

  resultPanel.hidden = false;
  requestAnimationFrame(() => resultPanel.classList.add('open'));

  omiMarks.forEach((m) => m.classList.remove('lit'));
  for (let i = 0; i < sealsEarned; i++) {
    const tid = setTimeout(() => {
      omiMarks[i].classList.add('lit');
      audio.sealTick(i);
    }, 260 + i * 210);
    sealTimeouts.push(tid);
  }
}

// Pointer Events (Live 3D Damascus Knife Tracking While Aiming + Tactile Chime on Tapping Unveiled 2027!)
canvas.addEventListener('pointerdown', (e) => {
  if (phase === 'result') {
    audio.ensure();
    audio.trophyChime();
    studio.triggerDawnRing();
    studio.spawnDawnShimmer(new THREE.Vector3(0, 0.62, 0.05));
    trophyPulse = 1.0;
    fx.gold = Math.max(fx.gold, 0.42);
    return;
  }
  if (phase !== 'playing') return;
  audio.ensure();
  audio.startMusic();
  audio.aimStart();
  canvas.setPointerCapture(e.pointerId);
  dragging = true;
  dragStart = { x: e.clientX, y: e.clientY };
  dragCurr = { x: e.clientX, y: e.clientY };
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  dragCurr = { x: e.clientX, y: e.clientY };
  const len = Math.hypot(dragCurr.x - dragStart.x, dragCurr.y - dragStart.y);
  if (len > 16) {
    const { worldMid, slashDir3D } = screenDragToWorldRay(dragStart.x, dragStart.y, dragCurr.x, dragCurr.y);
    studio.setKnifeAim(true, worldMid, slashDir3D);
  }
});

function finishPointer(e) {
  if (!dragging) return;
  dragging = false;
  studio.setKnifeAim(false);
  dragCurr = { x: e.clientX, y: e.clientY };
  performSlash(dragStart.x, dragStart.y, dragCurr.x, dragCurr.y);
}

canvas.addEventListener('pointerup', finishPointer);
canvas.addEventListener('pointercancel', () => {
  dragging = false;
  studio.setKnifeAim(false);
});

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

// 2D Editorial Guide & Live Razor Caliper Renderer
function drawGuideOverlay(elapsed, dt) {
  const w = guideCanvas.clientWidth;
  const h = guideCanvas.clientHeight;
  gCtx.clearRect(0, 0, w, h);

  // 1. Subtle animated whisper guide while playing & not dragging
  if (phase === 'playing' && !dragging) {
    const act = ACTS[actIdx];
    let gA = act.guide.a;
    let gB = act.guide.b;
    if (act.mode === 'carve2027') {
      const targetPiece = pieces.find((p) => p.sliceable);
      const cx = targetPiece ? targetPiece.mesh.position.x : 0;
      if (actCutsDone === 0) {
        gA = [cx - 0.68, 1.42, 0.54];
        gB = [cx - 0.48, -0.10, 0.54];
      } else if (actCutsDone === 1) {
        gA = [cx + 0.52, 1.42, 0.54];
        gB = [cx + 0.36, -0.10, 0.54];
      } else {
        gA = [cx, 1.46, 0.54];
        gB = [cx, -0.12, 0.54];
      }
    } else if (act.mode === 'multi') {
      if (actCutsDone === 1) {
        gA = [0.64, 1.12, 0.48];
        gB = [-0.62, -0.02, 0.48];
      } else if (actCutsDone === 2) {
        gA = [-0.88, 0.52, 0.48];
        gB = [0.88, 0.52, 0.48];
      }
    }

    const pA = projectToGuideCanvas(new THREE.Vector3(...gA));
    const pB = projectToGuideCanvas(new THREE.Vector3(...gB));

    const alpha = hasEverSliced ? 0.36 : 0.54;
    gCtx.save();
    gCtx.strokeStyle = `rgba(217, 56, 41, ${alpha})`;
    gCtx.lineWidth = 1.5;
    gCtx.setLineDash([5, 6]);
    gCtx.lineDashOffset = -elapsed * 18;
    gCtx.beginPath();
    gCtx.moveTo(pA.x, pA.y);
    gCtx.lineTo(pB.x, pB.y);
    gCtx.stroke();

    const cycle = (elapsed * 0.58) % 1;
    const ease = cycle < 0.72 ? (cycle / 0.72) : 1;
    const beadAlpha = cycle < 0.72 ? Math.sin((cycle / 0.72) * Math.PI) : 0;
    const bx = pA.x + (pB.x - pA.x) * ease;
    const by = pA.y + (pB.y - pA.y) * ease;

    gCtx.setLineDash([]);
    gCtx.fillStyle = `rgba(217, 56, 41, ${beadAlpha * 0.85})`;
    gCtx.beginPath();
    gCtx.arc(bx, by, 4.0, 0, Math.PI * 2);
    gCtx.fill();

    gCtx.strokeStyle = `rgba(217, 56, 41, ${beadAlpha * 0.36})`;
    gCtx.lineWidth = 1.25;
    gCtx.beginPath();
    gCtx.arc(bx, by, 9.5, 0, Math.PI * 2);
    gCtx.stroke();
    gCtx.restore();
  }

  // 2. Live Razor Architectural Caliper Line while Dragging
  if (dragging) {
    const dx = dragCurr.x - dragStart.x;
    const dy = dragCurr.y - dragStart.y;
    const len = Math.hypot(dx, dy);
    if (len > 8) {
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;
      const ext = 28;
      const sx = dragStart.x - ux * ext;
      const sy = dragStart.y - uy * ext;
      const ex = dragCurr.x + ux * ext;
      const ey = dragCurr.y + uy * ext;

      gCtx.save();
      gCtx.strokeStyle = 'rgba(255, 252, 245, 0.80)';
      gCtx.lineWidth = 4.6;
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

      // Delicate perpendicular craftsman alignment ticks at midpoint
      const mx = (dragStart.x + dragCurr.x) * 0.5;
      const my = (dragStart.y + dragCurr.y) * 0.5;
      gCtx.strokeStyle = 'rgba(217, 56, 41, 0.65)';
      gCtx.lineWidth = 1.2;
      gCtx.beginPath();
      gCtx.moveTo(mx - nx * 8, my - ny * 8);
      gCtx.lineTo(mx + nx * 8, my + ny * 8);
      gCtx.stroke();

      gCtx.fillStyle = '#d93829';
      gCtx.beginPath();
      gCtx.arc(dragStart.x, dragStart.y, 3.2, 0, Math.PI * 2);
      gCtx.arc(dragCurr.x, dragCurr.y, 3.8, 0, Math.PI * 2);
      gCtx.fill();

      // Live angle caliper readout for Act III Diagonal Cut
      if (ACTS[actIdx].mode === 'diagonal' && len > 28) {
        const ang = Math.abs(Math.atan2(dy, dx) * (180 / Math.PI));
        const deg = Math.round(ang > 90 ? 180 - ang : ang);
        const isSweet = Math.abs(deg - 45) <= 4;
        gCtx.font = '700 13px Georgia, serif';
        gCtx.fillStyle = isSweet ? '#d93829' : '#241e19';
        gCtx.fillText(`${deg}°`, mx + 16, my - 10);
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
      gCtx.strokeStyle = `rgba(255, 255, 255, ${a * 0.94})`;
      gCtx.lineWidth = 5 * a;
      gCtx.lineCap = 'round';
      gCtx.beginPath();
      gCtx.moveTo(completedSlash.x1, completedSlash.y1);
      gCtx.lineTo(completedSlash.x2, completedSlash.y2);
      gCtx.stroke();

      gCtx.strokeStyle = `rgba(217, 56, 41, ${a * 0.68})`;
      gCtx.lineWidth = 1.6;
      gCtx.beginPath();
      gCtx.moveTo(completedSlash.x1, completedSlash.y1);
      gCtx.lineTo(completedSlash.x2, completedSlash.y2);
      gCtx.stroke();
      gCtx.restore();
    }
  }
}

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

  // Decay post-FX pulses, FOV kick & camera shake
  fx.slash = Math.max(0, fx.slash - rawDt * 3.4);
  fx.gold = Math.max(phase === 'finale' || phase === 'result' ? 0.20 : 0, fx.gold - rawDt * 0.72);
  shakeAmt = Math.max(0, shakeAmt - rawDt * 0.18);
  if (Math.abs(fovKick) > 0.01) {
    fovKick += (0 - fovKick) * Math.min(1, rawDt * 9.5);
    camera.fov = BASE_FOV + fovKick;
    camera.updateProjectionMatrix();
  }

  if (stampTimer > 0) {
    stampTimer -= rawDt;
    if (stampTimer <= 0) hideStamp();
  }

  const curAct = ACTS[actIdx];

  // Update physical sliced pieces with 110ms Zangeki seam-hold -> clean parting physics!
  for (let i = pieces.length - 1; i >= 0; i--) {
    const p = pieces[i];

    // Gentle luminous crystalline pulse on remaining sliceable Act V slab so player spots it effortlessly!
    if (curAct.mode === 'carve2027' && p.sliceable && actCutsDone > 0 && p.mats[0]) {
      p.mats[0].emissiveIntensity = 0.06 + Math.sin(elapsed * 4.2) * 0.05;
    }

    if (p.fadeOut) {
      p.fadeLife -= rawDt * 1.38;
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
      p.mesh.position.y = p.restY + (1 - ease) * 0.52;
      p.mesh.scale.setScalar(0.92 + ease * 0.08);
      if (p.enterT >= 1) {
        p.vel.set(0, 0, 0);
        p.settled = true;
      }
      continue;
    }

    // Hold still during Zangeki razor anticipation pause, then chime & part cleanly!
    if (p.partDelay > 0) {
      p.partDelay -= rawDt;
      if (p.partDelay <= 0 && !p.partSoundPlayed) {
        p.partSoundPlayed = true;
        audio.seamPart();
      }
      continue;
    }

    if (p.settled) continue;

    p.vel.y -= 9.2 * dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.rotation.x += p.angVel.x * dt;
    p.mesh.rotation.y += p.angVel.y * dt;
    p.mesh.rotation.z += p.angVel.z * dt;

    const onBoard = Math.abs(p.mesh.position.x) < 1.32 && Math.abs(p.mesh.position.z - 0.05) < 0.96;
    const floorY = onBoard ? getActFloorY(curAct.mode === 'multi' ? 'multi' : curAct.matKind) : -0.34;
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

  // Majestic golden shimmer + interactive tap pulse on the unveiled 2027 monument
  if (monument2027.group.visible) {
    if (trophyPulse > 0) trophyPulse = Math.max(0, trophyPulse - rawDt * 3.2);
    if (phase === 'finale' || phase === 'result') {
      const targetScale = 0.98 + Math.sin(trophyPulse * Math.PI) * 0.065;
      monument2027.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, rawDt * 4.5));
      monument2027.group.position.y += (BOARD_Y + 0.12 - monument2027.group.position.y) * Math.min(1, rawDt * 2.6);
      monument2027.group.rotation.y = Math.sin(elapsed * 0.72) * 0.14;
      monument2027.goldMat.emissiveIntensity = 0.12 + Math.sin(elapsed * 2.2) * 0.03 + trophyPulse * 0.16;
    }
  }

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

window.__ZEN_STATE__ = () => ({
  actIdx,
  actTitle: ACTS[actIdx]?.title,
  phase,
  pieceCount: pieces.length,
  actCutsDone,
  totalRunSlices,
  actScores: [...actScores],
  actTiers: [...actTiers],
  perfectCount,
});

onResize();
loadAct(0);
requestAnimationFrame(tick);

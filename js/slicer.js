import * as THREE from '../vendor/three.module.min.js';

const EPS = 1e-5;

// Builds a smooth beveled convex rectangular block with clean upright UVs on all 6 faces.
// Group 0 = all faces (or non-front faces when separateFrontGroup = true).
// Group 2 = front (+Z) face only when separateFrontGroup = true (so "2026" appears crisply on front only!).
export function createBeveledBlockGeo(w, h, d, bevel = 0.055, segs = 5, separateFrontGroup = false) {
  const box = new THREE.BoxGeometry(w, h, d, segs, segs, segs);
  const geo = box.toNonIndexed();
  box.dispose();

  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const hx = w * 0.5;
  const hy = h * 0.5;
  const hz = d * 0.5;
  const r = Math.min(bevel, hx * 0.35, hy * 0.35, hz * 0.35);
  const ix = hx - r;
  const iy = hy - r;
  const iz = hz - r;

  const v = new THREE.Vector3();
  const c = new THREE.Vector3();
  const dir = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    c.set(
      Math.max(-ix, Math.min(ix, v.x)),
      Math.max(-iy, Math.min(iy, v.y)),
      Math.max(-iz, Math.min(iz, v.z))
    );
    dir.subVectors(v, c);
    if (dir.lengthSq() > 1e-10) {
      dir.normalize();
      pos.setXYZ(i, c.x + dir.x * r, c.y + dir.y * r, c.z + dir.z * r);
      nor.setXYZ(i, dir.x, dir.y, dir.z);
    }
  }

  // Reassign groups: BoxGeometry non-indexed has 6 equal faces: +X(0), -X(1), +Y(2), -Y(3), +Z(4), -Z(5)
  const vertsPerFace = pos.count / 6;
  geo.clearGroups();
  if (separateFrontGroup) {
    // 0..3 -> group 0, 4 (+Z front) -> group 2, 5 (-Z back) -> group 0
    geo.addGroup(0, vertsPerFace * 4, 0);
    geo.addGroup(vertsPerFace * 4, vertsPerFace, 2);
    geo.addGroup(vertsPerFace * 5, vertsPerFace, 0);
  } else {
    geo.addGroup(0, pos.count, 0);
  }

  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

// Sculpted Octagonal Emerald-Cut Faceted Crystal Prism (Strictly Convex — slices cleanly at ANY angle for Act III Yuzu Gem & Act V 2027 Monolith!)
export function createFacetedCrystalGeo(w, h, d, chamfer = 0.22) {
  const hx = w * 0.5;
  const hy = h * 0.5;
  const hz = d * 0.5;
  const c = Math.min(chamfer, hx * 0.42, hy * 0.42, hz * 0.42);

  // Build an extruded octagonal front-to-back crystal silhouette with crisp beveled crown & base!
  const shape = new THREE.Shape();
  shape.moveTo(-hx + c, -hy);
  shape.lineTo(hx - c, -hy);
  shape.lineTo(hx, -hy + c);
  shape.lineTo(hx, hy - c);
  shape.lineTo(hx - c, hy);
  shape.lineTo(-hx + c, hy);
  shape.lineTo(-hx, hy - c);
  shape.lineTo(-hx, -hy + c);
  shape.closePath();

  const bevelSize = c * 0.42;
  const bevelThick = c * 0.42;
  const innerDepth = Math.max(0.12, d - bevelThick * 2);

  const raw = new THREE.ExtrudeGeometry(shape, {
    depth: innerDepth,
    bevelEnabled: true,
    bevelThickness: bevelThick,
    bevelSize: bevelSize,
    bevelSegments: 1, // Razor-crisp single-bevel architectural gem facets!
  });
  raw.center();
  const geo = raw.index ? raw.toNonIndexed() : raw;
  if (raw !== geo) raw.dispose();

  // Compute crisp flat-faceted gemstone normals + normalized 0..1 UVs so amber/ice textures map smoothly!
  geo.computeVertexNormals();
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const sx = Math.max(0.01, bb.max.x - bb.min.x);
  const sy = Math.max(0.01, bb.max.y - bb.min.y);
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) - bb.min.x) / sx;
    const v = (pos.getY(i) - bb.min.y) / sy;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;

  geo.clearGroups();
  geo.addGroup(0, pos.count, 0);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

// Plump sculpted rounded Kagami-Mochi cushion with a flat bottom so it rests flush on the Hinoki board.
export function createMochiCushionGeo(rx = 1.02, h = 0.96, rz = 0.98) {
  const geo = createBeveledBlockGeo(rx * 2, h, rz * 2, Math.min(rx, h, rz) * 0.44, 7, false);
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const hy = h * 0.5;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Gentle organic dome taper toward the top, flatter stable base at y = -hy
    const ty = (v.y + hy) / h; // 0 at bottom, 1 at top
    const radialScale = 1.0 - 0.10 * Math.pow(Math.max(0, ty - 0.45), 1.8) + 0.05 * Math.sin(ty * Math.PI);
    v.x *= radialScale;
    v.z *= radialScale;
    // Slight soft cushion crown on top
    if (ty > 0.72) {
      const rNorm = Math.min(1, Math.hypot(v.x / rx, v.z / rz));
      v.y += (1 - rNorm * rNorm) * 0.075 * ((ty - 0.72) / 0.28);
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  // Recompute smooth outward normals for the convex mochi cushion
  const center = new THREE.Vector3(0, -0.06, 0);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = new THREE.Vector3().fromBufferAttribute(nor, i);
    if (v.y < -hy + 0.03) {
      nor.setXYZ(i, 0, -1, 0);
    } else {
      const out = v.clone().sub(center).normalize();
      n.lerp(out, 0.32).normalize();
      nor.setXYZ(i, n.x, n.y, n.z);
    }
  }

  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

// Exact 3D volume of a closed mesh via signed tetrahedra (in cubic scene units)
export function computeMeshVolume(geo) {
  const pos = geo.attributes.position;
  if (!pos || pos.count < 3) return 0;
  const idx = geo.index;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cb = new THREE.Vector3();
  let vol6 = 0;

  if (idx) {
    for (let i = 0; i < idx.count; i += 3) {
      a.fromBufferAttribute(pos, idx.getX(i));
      b.fromBufferAttribute(pos, idx.getX(i + 1));
      c.fromBufferAttribute(pos, idx.getX(i + 2));
      cb.crossVectors(b, c);
      vol6 += a.dot(cb);
    }
  } else {
    for (let i = 0; i < pos.count; i += 3) {
      a.fromBufferAttribute(pos, i);
      b.fromBufferAttribute(pos, i + 1);
      c.fromBufferAttribute(pos, i + 2);
      cb.crossVectors(b, c);
      vol6 += a.dot(cb);
    }
  }
  return Math.abs(vol6) / 6;
}

// Re-centers geometry around its bounding-box center and returns the local offset shifted by
export function recenterGeometry(geo) {
  geo.computeBoundingBox();
  const center = new THREE.Vector3();
  geo.boundingBox.getCenter(center);
  geo.translate(-center.x, -center.y, -center.z);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return center;
}

function makeBucketMap() {
  return new Map();
}

function getBucket(map, gi) {
  let b = map.get(gi);
  if (!b) {
    b = { pos: [], nor: [], uv: [] };
    map.set(gi, b);
  }
  return b;
}

function pushTri(map, gi, p0, p1, p2, n0, n1, n2, u0, u1, u2) {
  const b = getBucket(map, gi);
  b.pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
  b.nor.push(n0.x, n0.y, n0.z, n1.x, n1.y, n1.z, n2.x, n2.y, n2.z);
  b.uv.push(u0.x, u0.y, u1.x, u1.y, u2.x, u2.y);
}

function lerpVert(va, vb, na, nb, ua, ub, t) {
  const p = new THREE.Vector3().lerpVectors(va, vb, t);
  const n = new THREE.Vector3().lerpVectors(na, nb, t);
  if (n.lengthSq() > 1e-10) n.normalize();
  const u = new THREE.Vector2().lerpVectors(ua, ub, t);
  return { p, n, u };
}

function buildGeoFromBuckets(map) {
  const keys = Array.from(map.keys()).sort((a, b) => a - b);
  let totalVerts = 0;
  for (const k of keys) totalVerts += map.get(k).pos.length / 3;
  if (totalVerts < 12) return null;

  const posArr = new Float32Array(totalVerts * 3);
  const norArr = new Float32Array(totalVerts * 3);
  const uvArr = new Float32Array(totalVerts * 2);

  const geo = new THREE.BufferGeometry();
  let vOffset = 0;
  for (const k of keys) {
    const b = map.get(k);
    const count = b.pos.length / 3;
    if (count === 0) continue;
    posArr.set(b.pos, vOffset * 3);
    norArr.set(b.nor, vOffset * 3);
    uvArr.set(b.uv, vOffset * 2);
    geo.addGroup(vOffset, count, k);
    vOffset += count;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(norArr, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

// Slices ANY closed convex BufferGeometry cleanly along local plane (planePoint, planeNormal).
// Preserves outer smooth normals & material groups; adds watertight planar fresh-cut caps on capGroupIndex (default 1)!
export function sliceConvexGeometry(inputGeo, planePoint, planeNormal, capGroupIndex = 1) {
  const src = inputGeo.index ? inputGeo.toNonIndexed() : inputGeo;
  const posAttr = src.attributes.position;
  if (!src.attributes.normal) src.computeVertexNormals();
  const norAttr = src.attributes.normal;
  const uvAttr = src.attributes.uv;

  const N = planeNormal.clone().normalize();
  const P = planePoint.clone();

  // Build lookup of materialIndex per vertex from src.groups
  const groups = src.groups && src.groups.length > 0
    ? src.groups
    : [{ start: 0, count: posAttr.count, materialIndex: 0 }];

  const posMap = makeBucketMap();
  const negMap = makeBucketMap();
  const cutSegments = [];

  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const n = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const u = [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()];
  const d = [0, 0, 0];

  for (const grp of groups) {
    const gi = grp.materialIndex || 0;
    const end = Math.min(posAttr.count, grp.start + grp.count);
    for (let i = grp.start; i + 2 < end; i += 3) {
      for (let k = 0; k < 3; k++) {
        const idx = i + k;
        v[k].fromBufferAttribute(posAttr, idx);
        n[k].fromBufferAttribute(norAttr, idx);
        if (uvAttr) u[k].fromBufferAttribute(uvAttr, idx);
        else u[k].set(0.5, 0.5);
        let dist = (v[k].x - P.x) * N.x + (v[k].y - P.y) * N.y + (v[k].z - P.z) * N.z;
        if (Math.abs(dist) < EPS) dist = 0;
        d[k] = dist;
      }

      const allPos = d[0] >= 0 && d[1] >= 0 && d[2] >= 0;
      const allNeg = d[0] <= 0 && d[1] <= 0 && d[2] <= 0;

      if (allPos) {
        pushTri(posMap, gi, v[0], v[1], v[2], n[0], n[1], n[2], u[0], u[1], u[2]);
        continue;
      }
      if (allNeg) {
        pushTri(negMap, gi, v[0], v[1], v[2], n[0], n[1], n[2], u[0], u[1], u[2]);
        continue;
      }

      // Straddling triangle!
      // Case A: one vertex lies directly on plane (d == 0), other two have opposite signs
      const zeroIdx = d[0] === 0 ? 0 : d[1] === 0 ? 1 : d[2] === 0 ? 2 : -1;
      if (zeroIdx !== -1) {
        const i0 = zeroIdx;
        const i1 = (zeroIdx + 1) % 3;
        const i2 = (zeroIdx + 2) % 3;
        const t = d[i1] / (d[i1] - d[i2]);
        const mid = lerpVert(v[i1], v[i2], n[i1], n[i2], u[i1], u[i2], t);
        const map1 = d[i1] > 0 ? posMap : negMap;
        const map2 = d[i1] > 0 ? negMap : posMap;
        pushTri(map1, gi, v[i0], v[i1], mid.p, n[i0], n[i1], mid.n, u[i0], u[i1], mid.u);
        pushTri(map2, gi, v[i0], mid.p, v[i2], n[i0], mid.n, n[i2], u[i0], mid.u, u[i2]);
        if (v[i0].distanceToSquared(mid.p) > 1e-10) {
          cutSegments.push([v[i0].clone(), mid.p.clone()]);
        }
        continue;
      }

      // Case B: 1 solo vertex on one side, 2 pair vertices on opposite side
      const posCount = (d[0] > 0 ? 1 : 0) + (d[1] > 0 ? 1 : 0) + (d[2] > 0 ? 1 : 0);
      const soloIsPos = posCount === 1;
      let soloIdx = 0;
      for (let k = 0; k < 3; k++) {
        if ((d[k] > 0) === soloIsPos) {
          soloIdx = k;
          break;
        }
      }
      const ia = soloIdx;
      const ib = (soloIdx + 1) % 3;
      const ic = (soloIdx + 2) % 3;

      const tAB = d[ia] / (d[ia] - d[ib]);
      const tAC = d[ia] / (d[ia] - d[ic]);
      const mAB = lerpVert(v[ia], v[ib], n[ia], n[ib], u[ia], u[ib], tAB);
      const mAC = lerpVert(v[ia], v[ic], n[ia], n[ic], u[ia], u[ic], tAC);

      const soloMap = soloIsPos ? posMap : negMap;
      const pairMap = soloIsPos ? negMap : posMap;

      pushTri(soloMap, gi, v[ia], mAB.p, mAC.p, n[ia], mAB.n, mAC.n, u[ia], mAB.u, mAC.u);
      pushTri(pairMap, gi, mAB.p, v[ib], v[ic], mAB.n, n[ib], n[ic], mAB.u, u[ib], u[ic]);
      pushTri(pairMap, gi, mAB.p, v[ic], mAC.p, mAB.n, n[ic], mAC.n, mAB.u, u[ic], mAC.u);

      if (mAB.p.distanceToSquared(mAC.p) > 1e-10) {
        cutSegments.push([mAB.p.clone(), mAC.p.clone()]);
      }
    }
  }

  if (src !== inputGeo) src.dispose();
  if (cutSegments.length < 3) return null;

  // Build watertight planar fresh-cut cap on both halves using centroid fan (valid for any convex polygon!)
  const centroid = new THREE.Vector3();
  for (let i = 0; i < cutSegments.length; i++) {
    centroid.add(cutSegments[i][0]).add(cutSegments[i][1]);
  }
  centroid.divideScalar(cutSegments.length * 2);

  const ref = Math.abs(N.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const T = new THREE.Vector3().crossVectors(ref, N).normalize();
  const B = new THREE.Vector3().crossVectors(N, T).normalize();

  let maxR = 0.5;
  const tmp = new THREE.Vector3();
  for (let i = 0; i < cutSegments.length; i++) {
    maxR = Math.max(maxR, tmp.subVectors(cutSegments[i][0], centroid).length());
  }
  const uvScale = 0.48 / maxR;
  const uvOf = (pt) => {
    tmp.subVectors(pt, centroid);
    return new THREE.Vector2(0.5 + tmp.dot(T) * uvScale, 0.5 + tmp.dot(B) * uvScale);
  };

  const negN = N.clone().negate();
  const uvC = new THREE.Vector2(0.5, 0.5);
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const cr = new THREE.Vector3();

  for (let i = 0; i < cutSegments.length; i++) {
    const [p1, p2] = cutSegments[i];
    e1.subVectors(p1, centroid);
    e2.subVectors(p2, centroid);
    cr.crossVectors(e1, e2);
    const areaCheck = cr.dot(N);
    if (Math.abs(areaCheck) < 1e-9) continue;

    const uv1 = uvOf(p1);
    const uv2 = uvOf(p2);

    if (areaCheck > 0) {
      // (centroid, p1, p2) has normal +N -> Neg half cap faces +N; Pos half cap faces -N
      pushTri(negMap, capGroupIndex, centroid, p1, p2, N, N, N, uvC, uv1, uv2);
      pushTri(posMap, capGroupIndex, centroid, p2, p1, negN, negN, negN, uvC, uv2, uv1);
    } else {
      // (centroid, p2, p1) has normal +N
      pushTri(negMap, capGroupIndex, centroid, p2, p1, N, N, N, uvC, uv2, uv1);
      pushTri(posMap, capGroupIndex, centroid, p1, p2, negN, negN, negN, uvC, uv1, uv2);
    }
  }

  const posGeo = buildGeoFromBuckets(posMap);
  const negGeo = buildGeoFromBuckets(negMap);
  if (!posGeo || !negGeo) {
    if (posGeo) posGeo.dispose();
    if (negGeo) negGeo.dispose();
    return null;
  }

  const posVol = computeMeshVolume(posGeo);
  const negVol = computeMeshVolume(negGeo);
  const totalVol = posVol + negVol;
  if (totalVol < 1e-4 || posVol / totalVol < 0.015 || negVol / totalVol < 0.015) {
    posGeo.dispose();
    negGeo.dispose();
    return null;
  }

  const posOffset = recenterGeometry(posGeo);
  const negOffset = recenterGeometry(negGeo);

  return {
    posGeo,
    negGeo,
    posOffset,
    negOffset,
    posVol,
    negVol,
    cutCentroid: centroid,
  };
}

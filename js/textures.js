import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function toTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// Serene Kyoto Morning Studio Softbox HDR Environment Map (Sculpts 24k Gold Contrast + Crisp Luminous Ice!)
export function createZenStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 vP;
      void main() {
        float y = vP.y * 0.5 + 0.5;
        vec3 floorCol = vec3(0.30, 0.25, 0.20);
        vec3 midWall  = vec3(0.45, 0.40, 0.34);
        vec3 upper    = vec3(0.78, 0.72, 0.64);
        vec3 col = mix(floorCol, midWall, smoothstep(0.20, 0.50, y));
        col = mix(col, upper, smoothstep(0.54, 0.94, y));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(24, 24, 16), skyMat));

  // Warm Shoji Morning Sun Softbox (sculpts crisp specular edges on 24k gold, Damascus steel & glazed wagashi)
  const winPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(5.4, 4.4, 3.1), side: THREE.DoubleSide })
  );
  winPanel.position.set(10, 7.5, 5.5);
  winPanel.lookAt(0, 0, 0);
  envScene.add(winPanel);

  // Cool Kyoto Sky Rim Strip (clean glacial rim on crystal ice & brushed steel)
  const coolPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 2.8, 4.0), side: THREE.DoubleSide })
  );
  coolPanel.position.set(-11, 5.5, -3.5);
  coolPanel.lookAt(0, 0, 0);
  envScene.add(coolPanel);

  // Narrow Overhead Architectural Softbox Strip
  const topStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 3.2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.8, 3.4, 2.8), side: THREE.DoubleSide })
  );
  topStrip.position.set(0, 12, 2);
  topStrip.lookAt(0, 0, 0);
  envScene.add(topStrip);

  // Side Negative-Fill Flag for rich metallic bronze-to-gold gradient contrast
  const darkFlag = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 9),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.06, 0.05, 0.04), side: THREE.DoubleSide })
  );
  darkFlag.position.set(-7.5, 1.5, 8.5);
  darkFlag.lookAt(0, 0, 0);
  envScene.add(darkFlag);

  const rt = pmrem.fromScene(envScene, 0.018);
  pmrem.dispose();
  return rt.texture;
}

// Authentic Pale Hinoki Japanese Cypress Cutting Board (`Manaita`) Grain + Subtle Bump + Corner `匠` Mark!
function createHinokiWoodTex() {
  const W = 1024, H = 512;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const bc = makeCanvas(W, H);
  const bg = bc.getContext('2d');

  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#ebd2ad');
  grad.addColorStop(0.5, '#e3c396');
  grad.addColorStop(1, '#d9b583');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, W, H);

  for (let i = 0; i < 190; i++) {
    const y = (i / 190) * H;
    const alpha = 0.035 + hash(i * 7) * 0.085;
    g.strokeStyle = i % 3 === 0 ? `rgba(142, 92, 44, ${alpha})` : `rgba(255, 249, 238, ${alpha * 1.2})`;
    g.lineWidth = 1.0 + hash(i * 11) * 2.0;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(W * 0.33, y + (hash(i) - 0.5) * 8, W * 0.67, y - (hash(i + 5) - 0.5) * 8, W, y);
    g.stroke();

    bg.strokeStyle = i % 2 ? '#909090' : '#727272';
    bg.lineWidth = 1.4;
    bg.beginPath();
    bg.moveTo(0, y);
    bg.lineTo(W, y);
    bg.stroke();
  }

  // Subtle recessed laser-etched corner craftsman mark on the cutting board
  g.strokeStyle = 'rgba(164, 46, 34, 0.38)';
  g.lineWidth = 4;
  g.strokeRect(W - 90, H - 90, 54, 54);
  g.fillStyle = 'rgba(164, 46, 34, 0.40)';
  g.font = 'bold 28px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('匠', W - 63, H - 62);

  return { map: toTex(c), bumpMap: toTex(bc, 1, 1, false) };
}

// Ultra-Fine Seamless Architectural Kyoto Warm Limestone Countertop (100% Periodic Seamless — ZERO Tile Seams!)
function createStoneCounterTex() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#ece3d6';
  g.fillRect(0, 0, S, S);

  // Seamless periodic organic mineral wisps (wraps cleanly across 0..S with zero edge seam!)
  for (let i = 0; i < 16; i++) {
    const y0 = hash(i * 19) * S;
    const amp = 8 + hash(i * 29) * 14;
    const freq = 1 + Math.floor(hash(i * 31) * 2);
    const phase = hash(i * 37) * Math.PI * 2;
    g.strokeStyle = i % 2 ? 'rgba(255, 252, 246, 0.22)' : 'rgba(162, 145, 124, 0.065)';
    g.lineWidth = 8 + hash(i * 23) * 16;
    g.beginPath();
    for (let x = 0; x <= S; x += 16) {
      const y = y0 + Math.sin((x / S) * Math.PI * 2 * freq + phase) * amp;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }

  // Crisp micro-speck fine porcelain limestone mineral grain
  for (let i = 0; i < 3800; i++) {
    const x = hash(i * 3.1) * S;
    const y = hash(i * 7.3) * S;
    g.fillStyle = i % 3 === 0 ? 'rgba(255,253,248,0.22)' : 'rgba(148,132,112,0.08)';
    g.fillRect(x, y, 1.4, 1.4);
  }
  return toTex(c, 3, 3, true);
}

// Handwoven Warm Natural Linen Table Runner Texture (subtly frames the Hinoki cutting board!)
function createLinenRunnerTex() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#ddd2c1';
  g.fillRect(0, 0, S, S);

  // Fine warp & weft woven linen threads
  for (let i = 0; i < S; i += 4) {
    const a1 = 0.05 + hash(i * 5) * 0.07;
    g.fillStyle = i % 8 === 0 ? `rgba(128, 110, 88, ${a1})` : `rgba(255, 250, 240, ${a1})`;
    g.fillRect(0, i, S, 1.5);
    g.fillRect(i, 0, 1.5, S);
  }
  // Delicate double charcoal selvedge stripe near top/bottom edges of runner
  g.fillStyle = 'rgba(72, 60, 48, 0.22)';
  g.fillRect(0, 22, S, 4);
  g.fillRect(0, 32, S, 2);
  g.fillRect(0, S - 26, S, 4);
  g.fillRect(0, S - 34, S, 2);

  return toTex(c, 2, 1, true);
}

// Ribbed Matte-Black Kyoto Ceramic Pottery Bump Texture for Ikebana Vase
function createCeramicRibBumpTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 6) {
    const lum = 114 + Math.round(Math.sin(y * 0.8) * 16 + (hash(y * 3) - 0.5) * 10);
    g.fillStyle = `rgb(${lum},${lum},${lum})`;
    g.fillRect(0, y, S, 3);
  }
  return toTex(c, 1, 2, false);
}

// Frosted Glacial Crystal Ice Surface with Deep Volumetric Ice Facets & Crisp Vermilion "2026" Engraving!
function createIceTex(with2026 = false) {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#d2eefc');
  grad.addColorStop(0.42, '#a3d6f0');
  grad.addColorStop(1, '#79b9df');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);

  // Soft translucent volumetric internal refraction bands (diagonal glacial facets)
  for (let i = 0; i < 14; i++) {
    const x = hash(i * 13) * S;
    const y = hash(i * 19) * S;
    const w = 60 + hash(i * 29) * 150;
    const h = 18 + hash(i * 31) * 48;
    g.save();
    g.translate(x, y);
    g.rotate(-0.55 + (hash(i * 37) - 0.5) * 0.4);
    const fg = g.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.5, i % 2 ? 'rgba(255,255,255,0.22)' : 'rgba(64,132,178,0.12)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg;
    g.fillRect(-w * 0.5, -h * 0.5, w, h);
    g.restore();
  }

  // Luminous upper-left caustic sheen + cool alpine depth rim
  const rad = g.createRadialGradient(S * 0.36, S * 0.30, 20, S * 0.5, S * 0.5, S * 0.68);
  rad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
  rad.addColorStop(0.62, 'rgba(130, 198, 234, 0.05)');
  rad.addColorStop(1, 'rgba(48, 112, 158, 0.28)');
  g.fillStyle = rad;
  g.fillRect(0, 0, S, S);

  // Subtle suspended frozen micro-bubbles (organic ice clarity)
  for (let i = 0; i < 48; i++) {
    g.fillStyle = 'rgba(255, 255, 255, 0.48)';
    g.beginPath();
    g.arc(hash(i * 41) * S, hash(i * 47) * S, 1.0 + hash(i * 53) * 2.6, 0, Math.PI * 2);
    g.fill();
  }

  if (with2026) {
    // Aspect-compensated refined Japanese vermilion Hanko seal engraving inside front ice face
    g.save();
    g.translate(256, 256);
    g.scale(0.84, 1.28);
    // Faint frosty carved recessed shadow behind vermilion ink for true engraved depth
    g.fillStyle = 'rgba(255, 255, 255, 0.26)';
    g.fillRect(-146, -66, 292, 132);
    g.strokeStyle = 'rgba(198, 36, 24, 0.90)';
    g.lineWidth = 4;
    g.strokeRect(-144, -64, 288, 128);
    g.strokeStyle = 'rgba(198, 36, 24, 0.40)';
    g.lineWidth = 1.5;
    g.strokeRect(-136, -56, 272, 112);

    g.fillStyle = 'rgba(194, 34, 22, 0.95)';
    g.font = '700 84px Georgia, "Times New Roman", serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('2026', 0, 3);
    g.restore();
  }
  return toTex(c);
}

// Artisanal Kyoto Layered Uji-Matcha Yokan with Glossy Top Kanten Layer & 24k Gold Leaf Flakes!
function createMatchaTex() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, S);
  // Subtle artisanal 2-layer Kyoto Wagashi gradation: translucent jade kanten top over deep velvety matcha!
  grad.addColorStop(0, '#6a9d74');
  grad.addColorStop(0.20, '#55875f');
  grad.addColorStop(0.24, '#3e6d4a');
  grad.addColorStop(0.65, '#2f5a3b');
  grad.addColorStop(1, '#22442c');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);

  // Subtle fine ceremonial stone-ground matcha tea texture
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(14,32,18,0.075)';
    g.fillRect(hash(i * 3) * S, hash(i * 7) * S, 2.2, 2.2);
  }
  // Delicate artisanal 24k gold-leaf flakes suspended in upper kanten glaze!
  for (let i = 0; i < 36; i++) {
    const x = hash(i * 19) * S;
    const y = (i < 22 ? hash(i * 29) * S * 0.28 : hash(i * 29) * S);
    const sz = 4 + hash(i * 31) * 10;
    g.save();
    g.translate(x, y);
    g.rotate(hash(i * 37) * Math.PI);
    g.fillStyle = i % 2 ? '#f7d574' : '#e4b448';
    g.fillRect(-sz * 0.5, -sz * 0.32, sz, sz * 0.64);
    g.restore();
  }
  return toTex(c);
}

// Sunlit Translucent Yuzu-Honey Kohakutou Amber Gel with Suspended Candied Citrus Zest!
function createYuzuTex() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#ffe078');
  grad.addColorStop(0.45, '#f6b132');
  grad.addColorStop(1, '#d87d12');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);

  // Warm sunlit amber internal honey glow
  const rad = g.createRadialGradient(S * 0.44, S * 0.40, 20, S * 0.5, S * 0.5, S * 0.65);
  rad.addColorStop(0, 'rgba(255, 252, 214, 0.44)');
  rad.addColorStop(1, 'rgba(182, 82, 0, 0.22)');
  g.fillStyle = rad;
  g.fillRect(0, 0, S, S);

  // Delicate suspended golden yuzu citrus zest ribbons & sunlit micro-bubbles
  for (let i = 0; i < 42; i++) {
    const x = hash(i * 11) * S;
    const y = hash(i * 17) * S;
    if (i % 3 === 0) {
      g.save();
      g.translate(x, y);
      g.rotate(hash(i * 29) * Math.PI);
      g.fillStyle = 'rgba(255, 234, 142, 0.56)';
      g.fillRect(-10, -2, 20, 4);
      g.restore();
    } else {
      g.fillStyle = 'rgba(255, 252, 228, 0.46)';
      g.beginPath();
      g.arc(x, y, 1.5 + hash(i * 23) * 4.5, 0, Math.PI * 2);
      g.fill();
    }
  }
  return toTex(c);
}

// Silky Ivory Japanese Kagami-Mochi Exterior Texture
function createMochiTex() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, '#fffdf9');
  grad.addColorStop(0.55, '#f9f0e2');
  grad.addColorStop(1, '#ede0cc');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);

  // Soft dusting of ultra-fine toasted rice starch (kinako / mochiko)
  for (let i = 0; i < 900; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,255,255,0.34)' : 'rgba(206,184,154,0.14)';
    g.fillRect(hash(i * 5) * S, hash(i * 11) * S, 2.5, 2.5);
  }
  return toTex(c);
}

// Concentric Golden Sweet-Chestnut (Kuri-Kinton) Inner Heart Cross-Section Revealed When Slicing Kagami-Mochi!
function createMochiCoreTex() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#fbf3e4';
  g.fillRect(0, 0, S, S);

  const rad = g.createRadialGradient(256, 256, 16, 256, 256, 175);
  rad.addColorStop(0.0, '#f4bc44');
  rad.addColorStop(0.45, '#e8a82e');
  rad.addColorStop(0.60, '#f3d282');
  rad.addColorStop(0.74, '#faf0dc');
  rad.addColorStop(1.0, '#fbf4e8');
  g.fillStyle = rad;
  g.fillRect(0, 0, S, S);

  // Delicate artisanal chestnut flecks inside the golden core
  for (let i = 0; i < 65; i++) {
    const a = hash(i * 13) * Math.PI * 2;
    const r = Math.sqrt(hash(i * 17)) * 105;
    g.fillStyle = i % 2 ? 'rgba(186, 114, 18, 0.34)' : 'rgba(255, 244, 198, 0.45)';
    g.beginPath();
    g.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 1.8 + hash(i * 23) * 3.0, 0, Math.PI * 2);
    g.fill();
  }
  return toTex(c);
}

// Forged Brushed Damascus Steel Blade Texture with Rich Gunmetal-to-Mirror Suminagashi Ripples + Honed Razor Edge!
function createDamascusTex() {
  const W = 512, H = 128;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  // Top spine (y=0) dark forged Kurouchi/Damascus steel -> bright mirror-honed cutting bevel (y=H)!
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#4a5360');
  grad.addColorStop(0.42, '#697484');
  grad.addColorStop(0.68, '#b8c3d0');
  grad.addColorStop(0.84, '#f8fbff');
  grad.addColorStop(1.0, '#ffffff');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  for (let i = 0; i < 22; i++) {
    g.strokeStyle = i % 2 ? 'rgba(34, 42, 54, 0.42)' : 'rgba(232, 240, 250, 0.36)';
    g.lineWidth = 2.4;
    g.beginPath();
    const y0 = 8 + (i / 22) * 86;
    g.moveTo(0, y0);
    for (let x = 0; x <= W; x += 20) {
      g.lineTo(x, y0 + Math.sin(x * 0.036 + i * 0.72) * 6.5);
    }
    g.stroke();
  }
  return toTex(c);
}

// Sculpted Refractive Optical Caustic Ring Pattern (Organic soft crystalline refraction pools on Hinoki wood!)
function createCausticTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(S * 0.5, S * 0.5, 12, S * 0.5, S * 0.5, S * 0.48);
  rad.addColorStop(0, 'rgba(255,255,255,0.52)');
  rad.addColorStop(0.50, 'rgba(255,255,255,0.22)');
  rad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, S, S);

  // Soft diffused dappled refractive light pools (natural sunlit glass caustics, zero stylized spiral lines!)
  for (let i = 0; i < 20; i++) {
    const a = hash(i * 7) * Math.PI * 2;
    const dist = 16 + hash(i * 11) * 56;
    const rx = S * 0.5 + Math.cos(a) * dist;
    const ry = S * 0.5 + Math.sin(a) * dist * 0.72;
    const r = 14 + hash(i * 17) * 28;
    const pr = g.createRadialGradient(rx, ry, 2, rx, ry, r);
    pr.addColorStop(0, 'rgba(255,255,255,0.30)');
    pr.addColorStop(0.65, 'rgba(255,255,255,0.10)');
    pr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = pr;
    g.beginPath();
    g.arc(rx, ry, r, 0, Math.PI * 2);
    g.fill();
  }
  return toTex(c);
}

function createRadialTex(stops) {
  const c = makeCanvas(128, 128);
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  stops.forEach(([o, col]) => rad.addColorStop(o, col));
  g.fillStyle = rad;
  g.fillRect(0, 0, 128, 128);
  return toTex(c);
}

function createSparkTex() {
  const c = makeCanvas(64, 64);
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(32, 32, 0, 32, 32, 28);
  rad.addColorStop(0, 'rgba(255,255,255,1)');
  rad.addColorStop(0.32, 'rgba(255,244,210,0.68)');
  rad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.moveTo(32, 3); g.lineTo(35, 29); g.lineTo(61, 32); g.lineTo(35, 35);
  g.lineTo(32, 61); g.lineTo(29, 35); g.lineTo(3, 32); g.lineTo(29, 29);
  g.closePath();
  g.fill();
  return toTex(c);
}

export function createZenCutTextures(renderer) {
  return {
    env: createZenStudioEnvMap(renderer),
    hinoki: createHinokiWoodTex(),
    counter: createStoneCounterTex(),
    linen: createLinenRunnerTex(),
    ceramicBump: createCeramicRibBumpTex(),
    ice2026: createIceTex(true),
    iceClear: createIceTex(false),
    matcha: createMatchaTex(),
    yuzu: createYuzuTex(),
    mochi: createMochiTex(),
    mochiCore: createMochiCoreTex(),
    damascus: createDamascusTex(),
    glow: createRadialTex([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,242,212,0.52)'], [1, 'rgba(255,255,255,0)']]),
    mist: createRadialTex([[0, 'rgba(255,255,255,0.88)'], [0.55, 'rgba(232,246,255,0.40)'], [1, 'rgba(232,246,255,0)']]),
    caustic: createCausticTex(),
    spark: createSparkTex(),
  };
}

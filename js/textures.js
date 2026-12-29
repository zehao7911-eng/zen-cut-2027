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

// Serene Kyoto Morning Studio Softbox HDR Environment Map (High-Contrast Studio Flags -> Rich Metallic Gold & Crisp Glassy Ice!)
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
        // Balanced cedar/stone studio surround so 24k gold gets rich contrast while crystal ice stays luminous!
        vec3 floorCol = vec3(0.32, 0.27, 0.22);
        vec3 midWall  = vec3(0.46, 0.41, 0.35);
        vec3 upper    = vec3(0.76, 0.70, 0.62);
        vec3 col = mix(floorCol, midWall, smoothstep(0.20, 0.50, y));
        col = mix(col, upper, smoothstep(0.55, 0.94, y));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(24, 24, 16), skyMat));

  // Crisp Warm Shoji Window Softbox Panel (sculpts razor champagne speculars on 24k gold & Damascus steel!)
  const winPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(5.2, 4.3, 3.0), side: THREE.DoubleSide })
  );
  winPanel.position.set(10, 7.5, 5.5);
  winPanel.lookAt(0, 0, 0);
  envScene.add(winPanel);

  // Cool Kyoto Morning Sky Rim Strip (gives crystal ice crisp alpine blue-white edge highlights!)
  const coolPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 2.7, 3.8), side: THREE.DoubleSide })
  );
  coolPanel.position.set(-11, 5.5, -3.5);
  coolPanel.lookAt(0, 0, 0);
  envScene.add(coolPanel);

  // Overhead Narrow Softbox Strip (creates unmistakable luxury metallic top bevel glint!)
  const topStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 3.5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 3.2, 2.6), side: THREE.DoubleSide })
  );
  topStrip.position.set(0, 12, 2);
  topStrip.lookAt(0, 0, 0);
  envScene.add(topStrip);

  // Dark Negative-Fill Architectural Flag in front-left for deep brushed-gold richness
  const darkFlag = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 9),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.04, 0.03), side: THREE.DoubleSide })
  );
  darkFlag.position.set(-6, 1.5, 9);
  darkFlag.lookAt(0, 0, 0);
  envScene.add(darkFlag);

  const rt = pmrem.fromScene(envScene, 0.02);
  pmrem.dispose();
  return rt.texture;
}

// Authentic Pale Hinoki Japanese Cypress Cutting Board (`Manaita`) Grain + Subtle Bump!
function createHinokiWoodTex() {
  const W = 1024, H = 512;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const bc = makeCanvas(W, H);
  const bg = bc.getContext('2d');

  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#e9cfa9');
  grad.addColorStop(0.5, '#e2c294');
  grad.addColorStop(1, '#d8b482');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, W, H);

  // Ultra-fine straight Kyoto cypress parallel woodgrain lines
  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * H;
    const alpha = 0.04 + hash(i * 7) * 0.09;
    g.strokeStyle = i % 3 === 0 ? `rgba(148, 98, 48, ${alpha})` : `rgba(255, 248, 234, ${alpha * 1.15})`;
    g.lineWidth = 1.2 + hash(i * 11) * 2.2;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(W * 0.33, y + (hash(i) - 0.5) * 9, W * 0.67, y - (hash(i + 5) - 0.5) * 9, W, y);
    g.stroke();

    bg.strokeStyle = i % 2 ? '#929292' : '#707070';
    bg.lineWidth = 1.6;
    bg.beginPath();
    bg.moveTo(0, y);
    bg.lineTo(W, y);
    bg.stroke();
  }

  // Subtle recessed laser-etched corner craftsman mark on the cutting board
  g.strokeStyle = 'rgba(168, 48, 36, 0.34)';
  g.lineWidth = 4;
  g.strokeRect(W - 88, H - 88, 52, 52);
  g.fillStyle = 'rgba(168, 48, 36, 0.36)';
  g.font = 'bold 26px serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('匠', W - 62, H - 62);

  return { map: toTex(c), bumpMap: toTex(bc, 1, 1, false) };
}

// Matte Architectural Warm Stone / Plaster Countertop Texture
function createPlasterCounterTex() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#ece3d6';
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1800; i++) {
    const x = hash(i * 3) * S;
    const y = hash(i * 7) * S;
    const r = 1 + hash(i * 13) * 3.5;
    g.fillStyle = i % 2 ? 'rgba(255,252,246,0.22)' : 'rgba(176,158,136,0.12)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  return toTex(c, 3, 3, true);
}

// Frosted Glacial Crystal Ice Surface with Crisp Internal Fractures & Refined Vermilion "2026" Engraving!
function createIceTex(with2026 = false) {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#c8e8f8');
  grad.addColorStop(0.45, '#9ed2ee');
  grad.addColorStop(1, '#79b8de');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);

  // Cool glacial internal depth shading + subtle frost vignette along edges
  const rad = g.createRadialGradient(S * 0.42, S * 0.36, 30, S * 0.5, S * 0.5, S * 0.65);
  rad.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
  rad.addColorStop(0.65, 'rgba(130, 198, 232, 0.06)');
  rad.addColorStop(1, 'rgba(54, 118, 162, 0.28)');
  g.fillStyle = rad;
  g.fillRect(0, 0, S, S);

  // Delicate crystalline frost striations & frozen micro-bubbles
  for (let i = 0; i < 85; i++) {
    const x = hash(i * 5) * S;
    const y = hash(i * 9) * S;
    const len = 30 + hash(i * 17) * 95;
    const a = hash(i * 23) * Math.PI;
    g.strokeStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.52)' : 'rgba(218, 244, 255, 0.28)';
    g.lineWidth = i % 4 === 0 ? 2.0 : 1.1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  for (let i = 0; i < 36; i++) {
    g.fillStyle = 'rgba(255, 255, 255, 0.45)';
    g.beginPath();
    g.arc(hash(i * 41) * S, hash(i * 47) * S, 1.2 + hash(i * 53) * 3.2, 0, Math.PI * 2);
    g.fill();
  }

  if (with2026) {
    // Refined vertical-ratio compensation (front face is 1.96w x 1.18h) -> crisp un-stretched vermilion Hanko seal!
    g.save();
    g.translate(256, 256);
    g.scale(0.84, 1.28);
    g.strokeStyle = 'rgba(196, 36, 24, 0.88)';
    g.lineWidth = 4;
    g.strokeRect(-144, -64, 288, 128);
    g.strokeStyle = 'rgba(196, 36, 24, 0.38)';
    g.lineWidth = 1.5;
    g.strokeRect(-136, -56, 272, 112);

    g.fillStyle = 'rgba(192, 34, 22, 0.94)';
    g.font = '700 84px Georgia, "Times New Roman", serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('2026', 0, 3);
    g.restore();
  }
  return toTex(c);
}

// Deep Kyoto Uji-Matcha Yokan Texture flecked with Subtle Real Champagne Gold Leaf!
function createMatchaTex() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, '#4a7c58');
  grad.addColorStop(0.5, '#3b6a48');
  grad.addColorStop(1, '#2d5438');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);

  for (let i = 0; i < 900; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(18,36,22,0.06)';
    g.fillRect(hash(i * 3) * S, hash(i * 7) * S, 3, 3);
  }
  // Delicate artisanal gold-leaf flakes embedded in matcha!
  for (let i = 0; i < 28; i++) {
    const x = hash(i * 19) * S;
    const y = hash(i * 29) * S;
    const sz = 4 + hash(i * 31) * 9;
    g.save();
    g.translate(x, y);
    g.rotate(hash(i * 37) * Math.PI);
    g.fillStyle = '#f2cc68';
    g.fillRect(-sz * 0.5, -sz * 0.35, sz, sz * 0.7);
    g.restore();
  }
  return toTex(c);
}

// Sunlit Translucent Yuzu-Honey Amber Gel Texture
function createYuzuTex() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#ffd468');
  grad.addColorStop(0.5, '#f2aa30');
  grad.addColorStop(1, '#dc8618');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);

  // Subtle suspended citrus zest & sunlit micro-bubbles
  for (let i = 0; i < 48; i++) {
    g.fillStyle = i % 3 === 0 ? 'rgba(255, 250, 224, 0.42)' : 'rgba(255, 228, 128, 0.35)';
    g.beginPath();
    g.arc(hash(i * 11) * S, hash(i * 17) * S, 2 + hash(i * 23) * 5.5, 0, Math.PI * 2);
    g.fill();
  }
  return toTex(c);
}

// Silky Ivory Japanese Kagami-Mochi Rice Cake Texture
function createMochiTex() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, '#fffdf9');
  grad.addColorStop(0.6, '#faf2e6');
  grad.addColorStop(1, '#efe4d2');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);

  for (let i = 0; i < 600; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,255,255,0.28)' : 'rgba(216,198,176,0.12)';
    g.fillRect(hash(i * 5) * S, hash(i * 11) * S, 4, 4);
  }
  return toTex(c);
}

// Forged Brushed Damascus Steel Blade Texture
function createDamascusTex() {
  const W = 512, H = 128;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#eef2f6');
  grad.addColorStop(0.55, '#c4ccd6');
  grad.addColorStop(0.75, '#ffffff');
  grad.addColorStop(1, '#dce2ea');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  for (let i = 0; i < 24; i++) {
    g.strokeStyle = 'rgba(84, 96, 114, 0.14)';
    g.lineWidth = 2;
    g.beginPath();
    const y0 = 12 + (i / 24) * 74;
    g.moveTo(0, y0);
    for (let x = 0; x <= W; x += 32) {
      g.lineTo(x, y0 + Math.sin(x * 0.03 + i * 0.7) * 5);
    }
    g.stroke();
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
    counter: createPlasterCounterTex(),
    ice2026: createIceTex(true),
    iceClear: createIceTex(false),
    matcha: createMatchaTex(),
    yuzu: createYuzuTex(),
    mochi: createMochiTex(),
    damascus: createDamascusTex(),
    glow: createRadialTex([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,242,212,0.52)'], [1, 'rgba(255,255,255,0)']]),
    mist: createRadialTex([[0, 'rgba(255,255,255,0.88)'], [0.55, 'rgba(232,246,255,0.40)'], [1, 'rgba(232,246,255,0)']]),
    spark: createSparkTex(),
  };
}

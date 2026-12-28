import * as THREE from "three";

const COURT_L = 94;
const COURT_W = 50;
const HOOP_Z = 41.75;
const BASELINE = COURT_L / 2;
// NBA size 7: 29.5 inch circumference. Court units are feet.
const BALL_RADIUS = 29.5 / 12 / (Math.PI * 2);

function skinFor(player) {
  return player.skin || 0x8d5524;
}

function skinTexture(hex) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  const color = new THREE.Color(hex);
  g.fillStyle = `#${color.getHexString()}`;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) {
    const lift = Math.random() > 0.52;
    g.fillStyle = lift
      ? `rgba(255, 232, 214, ${0.025 + Math.random() * 0.045})`
      : `rgba(42, 22, 14, ${0.02 + Math.random() * 0.04})`;
    const s = 0.7 + Math.random() * 1.4;
    g.fillRect(Math.random() * 256, Math.random() * 256, s, s);
  }
  // Soft mottling. Flat color reads as plastic.
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const grad = g.createRadialGradient(x, y, 2, x, y, 18 + Math.random() * 28);
    grad.addColorStop(0, Math.random() > 0.5 ? "rgba(255, 220, 196, 0.08)" : "rgba(70, 32, 20, 0.07)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(x - 40, y - 40, 80, 80);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function skinBumpTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#808080";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 14000; i++) {
    const v = 108 + Math.floor(Math.random() * 42);
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 1.1, 1.1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 3.2);
  return tex;
}

function faceTexture(skinHex, hairHex, irisHex, hairStyle = "short") {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext("2d");
  g.scale(2, 2);
  const skin = new THREE.Color(skinHex);
  const hair = new THREE.Color(hairHex);
  const iris = new THREE.Color(irisHex);
  const skinCss = `#${skin.getHexString()}`;
  const skinDeep = skin.clone().offsetHSL(0.01, 0.04, -0.12);
  const skinLight = skin.clone().offsetHSL(-0.01, -0.02, 0.08);
  g.fillStyle = skinCss;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const warm = Math.random() > 0.5;
    g.fillStyle = warm
      ? `rgba(255, 226, 204, ${0.015 + Math.random() * 0.035})`
      : `rgba(42, 20, 14, ${0.02 + Math.random() * 0.04})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 0.8 + Math.random(), 0.8 + Math.random());
  }
  // The face is projected onto the front of the head, so it is painted in the center of the canvas.
  const cx = 256;
  const eyeY = 198;
  const shade = (x, y, rx, ry, color) => {
    const grad = g.createRadialGradient(x, y, 1, x, y, Math.max(rx, ry));
    grad.addColorStop(0, color);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  };
  // Forehead, temples, cheeks, and jaw. Flat skin reads as a doll.
  shade(cx, 118, 150, 70, "rgba(255, 236, 220, 0.36)");
  shade(cx - 128, 210, 58, 86, "rgba(42, 22, 14, 0.38)");
  shade(cx + 128, 210, 58, 86, "rgba(42, 22, 14, 0.38)");
  shade(cx - 78, 286, 58, 40, "rgba(150, 70, 52, 0.28)");
  shade(cx + 78, 286, 58, 40, "rgba(150, 70, 52, 0.28)");
  shade(cx, 300, 22, 48, "rgba(255, 228, 210, 0.16)");
  shade(cx - 18, 292, 16, 34, `rgba(${Math.round(skinDeep.r * 255)}, ${Math.round(skinDeep.g * 255)}, ${Math.round(skinDeep.b * 255)}, 0.28)`);
  shade(cx + 18, 292, 16, 34, `rgba(${Math.round(skinDeep.r * 255)}, ${Math.round(skinDeep.g * 255)}, ${Math.round(skinDeep.b * 255)}, 0.24)`);
  shade(cx, 318, 16, 12, "rgba(255, 230, 214, 0.28)");
  shade(cx, 368, 70, 36, "rgba(52, 28, 20, 0.2)");
  shade(cx, 404, 48, 22, "rgba(40, 22, 16, 0.16)");
  if (hairStyle === "bald") {
    const stubble = hair.clone().offsetHSL(0, -0.04, -0.04);
    g.fillStyle = `#${stubble.getHexString()}`;
    g.globalAlpha = 0.22;
    for (let i = 0; i < 2200; i++) {
      const x = cx - 110 + Math.random() * 220;
      const y = 62 + Math.random() * 108;
      if (y > 150 && Math.abs(x - cx) < 78) continue;
      g.fillRect(x, y, 1.05, 1.05);
    }
    g.globalAlpha = 1;
    shade(cx, 108, 96, 46, "rgba(28, 16, 12, 0.18)");
  } else {
    const line = hair.clone().offsetHSL(0, -0.02, -0.05);
    g.fillStyle = `#${line.getHexString()}`;
    g.globalAlpha = hairStyle === "crop" || hairStyle === "fade" ? 0.34 : 0.22;
    for (let i = 0; i < 1100; i++) {
      const x = cx - 100 + Math.random() * 200;
      const y = 118 + Math.random() * 52;
      if (y > 156 && Math.abs(x - cx) < 48) continue;
      g.fillRect(x, y, 1.15, 1.5);
    }
    g.globalAlpha = 1;
  }
  const brow = hair.clone().offsetHSL(0, -0.02, -0.14);
  g.strokeStyle = `#${brow.getHexString()}`;
  g.lineCap = "round";
  for (const side of [-1, 1]) {
    for (let i = 0; i < 70; i++) {
      const u = i / 69;
      const x = cx + side * (16 + u * 86);
      const arch = Math.sin(u * Math.PI) * 10;
      const y = 188 - arch + (u > 0.72 ? (u - 0.72) * 18 : 0);
      g.globalAlpha = 0.18 + (i % 4) * 0.08;
      g.lineWidth = 0.9 + (i % 3) * 0.18;
      g.beginPath();
      g.moveTo(x, y + 4);
      g.quadraticCurveTo(x + side * 1.5, y - 1, x + side * (5 + (i % 3)), y - 2);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  // Painted eyes carry the close view. Beads on a smooth ball read as a doll.
  for (const side of [-1, 1]) {
    const ex = cx + side * 54;
    shade(ex, eyeY + 2, 28, 14, "rgba(36, 18, 12, 0.42)");
    g.fillStyle = "#f3eee6";
    g.beginPath();
    g.ellipse(ex, eyeY, 16.5, 7.4, side * 0.08, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = `#${iris.getHexString()}`;
    g.beginPath();
    g.ellipse(ex, eyeY + 0.3, 8.1, 8.1, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#120e0c";
    g.beginPath();
    g.ellipse(ex, eyeY + 0.4, 4.1, 4.3, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.9)";
    g.beginPath();
    g.ellipse(ex - 2.4, eyeY - 1.8, 1.6, 1.2, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(42, 24, 16, 0.92)";
    g.lineWidth = 2.4;
    g.beginPath();
    g.ellipse(ex, eyeY - 0.6, 20, 10, 0, Math.PI * 1.05, Math.PI * 1.95);
    g.stroke();
    g.strokeStyle = "rgba(70, 40, 28, 0.55)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(ex, eyeY + 1.6, 19, 9, 0, 0.15, Math.PI - 0.15);
    g.stroke();
  }
  // Nose bridge, tip, and nostrils stay painted on the sculpted nose.
  shade(cx, 248, 8, 42, "rgba(255, 232, 214, 0.34)");
  shade(cx - 14, 286, 12, 28, "rgba(70, 36, 26, 0.32)");
  shade(cx + 14, 286, 12, 28, "rgba(62, 32, 22, 0.3)");
  shade(cx, 304, 18, 12, "rgba(255, 226, 206, 0.26)");
  g.fillStyle = `rgba(${Math.round(skinDeep.r * 180)}, ${Math.round(skinDeep.g * 140)}, ${Math.round(skinDeep.b * 120)}, 0.72)`;
  g.beginPath();
  g.ellipse(cx - 11, 312, 6.5, 3.6, -0.3, 0, Math.PI * 2);
  g.ellipse(cx + 11, 312, 6.5, 3.6, 0.3, 0, Math.PI * 2);
  g.fill();
  shade(cx, 338, 28, 10, "rgba(70, 36, 26, 0.16)");
  const lip = skin.clone().lerp(new THREE.Color(0x7a3a34), 0.55);
  g.fillStyle = `#${lip.getHexString()}`;
  g.beginPath();
  g.ellipse(cx, 352, 36, 10, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = `#${lip.clone().offsetHSL(0, 0.02, -0.06).getHexString()}`;
  g.beginPath();
  g.ellipse(cx, 364, 34, 11, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "rgba(58, 28, 24, 0.8)";
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(cx - 26, 357);
  g.quadraticCurveTo(cx, 360, cx + 26, 357);
  g.stroke();
  shade(cx, 392, 24, 10, "rgba(48, 26, 18, 0.12)");
  if (hairStyle === "beard") {
    const beard = hair.clone().offsetHSL(0, -0.04, -0.06);
    g.fillStyle = `#${beard.getHexString()}`;
    g.globalAlpha = 0.7;
    for (let i = 0; i < 2600; i++) {
      const x = cx - 82 + Math.random() * 164;
      const y = 348 + Math.random() * 92;
      const jaw = Math.hypot((x - cx) / 82, (y - 408) / 42);
      if (jaw > 1) continue;
      if (Math.abs(x - cx) < 34 && y < 372) continue;
      if (y < 362 && Math.abs(x - cx) > 46) continue;
      g.fillRect(x, y, 1.3, 2.2);
    }
    g.globalAlpha = 0.8;
    g.beginPath();
    g.ellipse(cx, 338, 28, 6, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  }
  void skinLight;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function hairTexture(hex) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  const base = `#${hex.toString(16).padStart(6, "0")}`;
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  const rgb = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
  for (let i = 0; i < 16000; i++) {
    const lift = Math.random();
    const delta = lift > 0.58 ? 36 : -28;
    const shade = rgb.map((v) => Math.max(0, Math.min(255, v + delta)));
    g.strokeStyle = `rgb(${shade[0]}, ${shade[1]}, ${shade[2]})`;
    g.globalAlpha = 0.55 + Math.random() * 0.4;
    g.lineWidth = 0.7 + Math.random() * 1.15;
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + (Math.random() - 0.5) * 2, y + 3, x + (Math.random() - 0.5) * 2.4, y + 5 + Math.random() * 4);
    g.stroke();
  }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.4, 3.4);
  return tex;
}

function hairCardTexture(hex) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const g = c.getContext("2d");
  g.clearRect(0, 0, 128, 256);
  const rgb = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255].map((v) => Math.max(0, v - 18));
  // A filled lock with strands on top. Sparse lines read as scratches on a cap.
  // Separate strands. A filled lock reads as a patch on a cap.
  g.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const delta = Math.round((Math.random() - 0.45) * 52);
    const shade = rgb.map((v) => Math.max(0, Math.min(255, v + delta)));
    g.strokeStyle = `rgb(${shade[0]}, ${shade[1]}, ${shade[2]})`;
    g.globalAlpha = 0.78 + Math.random() * 0.22;
    g.lineWidth = 2.2 + Math.random() * 2.8;
    const x = 28 + Math.random() * 72;
    g.beginPath();
    g.moveTo(x, 6 + Math.random() * 10);
    g.quadraticCurveTo(x + (Math.random() - 0.5) * 10, 120, x + (Math.random() - 0.5) * 14, 246);
    g.stroke();
  }
  g.globalAlpha = 1;
  const fade = g.createLinearGradient(0, 0, 128, 0);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(0.18, "rgba(0,0,0,1)");
  fade.addColorStop(0.82, "rgba(0,0,0,1)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 256);
  const tip = g.createLinearGradient(0, 0, 0, 256);
  tip.addColorStop(0, "rgba(0,0,0,0.15)");
  tip.addColorStop(0.08, "rgba(0,0,0,1)");
  tip.addColorStop(0.82, "rgba(0,0,0,0.92)");
  tip.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = tip;
  g.fillRect(0, 0, 128, 256);
  g.globalCompositeOperation = "source-over";
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function placePart(geo, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
  const mesh = new THREE.Object3D();
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.rotation.set(rx, ry, rz);
  return { geo, mesh };
}

function mergedMesh(parts, material) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  const normalMatrix = new THREE.Matrix3();
  const point = new THREE.Vector3();
  const normal = new THREE.Vector3();
  for (const part of parts) {
    const geo = part.geo.index ? part.geo.toNonIndexed() : part.geo;
    const pos = geo.attributes.position;
    const nor = geo.attributes.normal;
    const uv = geo.attributes.uv;
    const base = positions.length / 3;
    part.mesh.updateMatrix();
    normalMatrix.getNormalMatrix(part.mesh.matrix);
    for (let i = 0; i < pos.count; i++) {
      point.fromBufferAttribute(pos, i).applyMatrix4(part.mesh.matrix);
      positions.push(point.x, point.y, point.z);
      if (nor) {
        normal.fromBufferAttribute(nor, i).applyMatrix3(normalMatrix).normalize();
        normals.push(normal.x, normal.y, normal.z);
      }
      if (uv) uvs.push(uv.getX(i), uv.getY(i));
      else uvs.push(0, 0);
      indices.push(base + i);
    }
    if (geo !== part.geo) geo.dispose();
    part.geo.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  if (normals.length === positions.length) merged.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  merged.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  merged.setIndex(indices);
  if (normals.length !== positions.length) merged.computeVertexNormals();
  const mesh = new THREE.Mesh(merged, material);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  return mesh;
}

function crowdTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#2c4258";
  g.fillRect(0, 0, 1024, 256);
  const shirts = ["#9d2434", "#1d6f72", "#c4a15a", "#d9d3c7", "#2a4664", "#31465c", "#6d4a32", "#24384c", "#f2efe6", "#2a2a2a", "#7a3048", "#3d4a38"];
  const skins = ["#8d5524", "#c68642", "#e0ac69", "#f1c27d", "#6b3f24", "#4a2e1c", "#d7a574"];
  const hairs = ["#1a120c", "#3a2818", "#6a4a2c", "#111111", "#5a4030"];
  for (let row = 0; row < 8; row++) {
    const y = 12 + row * 30;
    g.fillStyle = row % 2 ? "#31485e" : "#3a5470";
    g.fillRect(0, y + 20, 1024, 12);
    for (let col = 0; col < 56; col++) {
      const x = 8 + col * 18 + (row % 2) * 7;
      const shirt = shirts[(col * 3 + row * 5) % shirts.length];
      const skin = skins[(col + row * 2) % skins.length];
      g.fillStyle = shirt;
      g.beginPath();
      g.ellipse(x, y + 16, 6.6, 8.6, 0, 0, Math.PI * 2);
      g.fill();
      g.fillRect(x - 7.2, y + 12, 3.2, 8);
      g.fillRect(x + 4, y + 12, 3.2, 8);
      g.fillStyle = skin;
      g.fillRect(x - 1.6, y + 6, 3.2, 4);
      g.beginPath();
      g.arc(x, y + 3, 4.6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = hairs[(col + row) % hairs.length];
      g.beginPath();
      g.arc(x, y + 1.2, 4.7, Math.PI, 0);
      g.fill();
      g.fillStyle = "#f4efe8";
      g.fillRect(x - 2.4, y + 2.2, 1.6, 1.2);
      g.fillRect(x + 0.8, y + 2.2, 1.6, 1.2);
      g.fillStyle = "#1c140e";
      g.fillRect(x - 2.1, y + 2.4, 1.1, 1.1);
      g.fillRect(x + 1.1, y + 2.4, 1.1, 1.1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 1);
  return tex;
}

function clothTexture(hex) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  const color = new THREE.Color(hex);
  g.fillStyle = `#${color.getHexString()}`;
  g.fillRect(0, 0, 256, 256);
  // Mesh weave and soft folds. Flat color reads as plastic.
  for (let y = 0; y < 256; y += 3) {
    g.fillStyle = `rgba(255,255,255,${0.035 + (y % 6 === 0 ? 0.02 : 0)})`;
    g.fillRect(0, y, 256, 1);
  }
  for (let x = 0; x < 256; x += 3) {
    g.fillStyle = "rgba(0,0,0,0.045)";
    g.fillRect(x, 0, 1, 256);
  }
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const grad = g.createRadialGradient(x, y, 2, x, y, 16 + Math.random() * 22);
    grad.addColorStop(0, Math.random() > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(x - 28, y - 28, 56, 56);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 2.8);
  tex.anisotropy = 4;
  return tex;
}

function shortsClothTexture(hex) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  const color = new THREE.Color(hex);
  g.fillStyle = `#${color.getHexString()}`;
  g.fillRect(0, 0, 256, 256);
  // Soft cloth shading. Hard vertical stripes read as a pleated skirt.
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x += 2) {
      const fold = Math.sin(x * 0.07 + y * 0.03) * 0.5 + Math.sin(x * 0.15 - y * 0.02) * 0.35;
      const shade = fold > 0 ? `rgba(255,255,255,${0.02 + fold * 0.035})` : `rgba(0,0,0,${0.025 + -fold * 0.04})`;
      g.fillStyle = shade;
      g.fillRect(x, y, 2, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.6, 1.8);
  tex.anisotropy = 4;
  return tex;
}

function woodTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext("2d");
  const plank = 36;
  for (let y = 0; y < 1024; y += plank) {
    const row = y / plank;
    const tone = 148 + (row % 7) * 7 + ((row * 5) % 9);
    g.fillStyle = `rgb(${tone + 22}, ${Math.floor(tone * 0.68)}, ${Math.floor(tone * 0.34)})`;
    g.fillRect(0, y, 1024, plank);
    const seam = 120 + ((row * 47) % 180);
    for (let x = seam; x < 1024; x += 168 + ((row + x) % 40)) {
      g.fillStyle = "rgba(72, 38, 12, 0.28)";
      g.fillRect(x, y, 2, plank);
    }
    g.fillStyle = "rgba(58, 30, 10, 0.4)";
    g.fillRect(0, y, 1024, 1.6);
    for (let i = 0; i < 90; i++) {
      const shade = 78 + Math.floor(Math.random() * 55);
      g.strokeStyle = `rgba(${shade}, ${Math.floor(shade * 0.52)}, 16, ${0.05 + Math.random() * 0.12})`;
      g.lineWidth = 0.6 + Math.random() * 1.2;
      g.beginPath();
      const gy = y + 3 + Math.random() * (plank - 6);
      g.moveTo(0, gy);
      g.bezierCurveTo(240, gy + (Math.random() - 0.5) * 6, 700, gy + (Math.random() - 0.5) * 5, 1024, gy + 1);
      g.stroke();
    }
    for (let i = 0; i < 10; i++) {
      g.strokeStyle = "rgba(64, 34, 12, 0.16)";
      g.beginPath();
      const kx = Math.random() * 1024;
      const ky = y + 8 + Math.random() * (plank - 16);
      g.ellipse(kx, ky, 6 + Math.random() * 9, 2.0, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.6, 9.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function flipCanvasX(source) {
  const c = document.createElement("canvas");
  c.width = source.width;
  c.height = source.height;
  const g = c.getContext("2d");
  // The jersey cylinder maps left-to-right opposite the camera, so the painted name has to be flipped to read forward.
  g.translate(source.width, 0);
  g.scale(-1, 1);
  g.drawImage(source, 0, 0);
  return c;
}

function jerseyTexture(team) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  const panel = (x) => {
    g.fillStyle = team.colors.primary;
    g.fillRect(x, 0, 256, 256);
    g.fillStyle = team.colors.secondary;
    g.fillRect(x, 0, 256, 10);
    g.fillStyle = team.colors.accent;
    g.fillRect(x, 238, 256, 12);
    g.fillStyle = team.colors.secondary;
    g.fillRect(x + 18, 36, 220, 6);
  };
  panel(0);
  panel(256);
  const tex = new THREE.CanvasTexture(flipCanvasX(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  tex.offset.x = 0.25;
  return tex;
}

function playerJerseyTexture(team, player) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  const panel = (x) => {
    g.fillStyle = team.colors.primary;
    g.fillRect(x, 0, 256, 256);
    g.fillStyle = team.colors.secondary;
    g.fillRect(x, 0, 256, 10);
    g.fillStyle = team.colors.accent;
    g.fillRect(x, 238, 256, 12);
    g.fillStyle = team.colors.secondary;
    g.fillRect(x + 18, 36, 220, 6);
  };
  panel(0);
  panel(256);
  // Each player gets a different shirt a broadcast camera can tell apart.
  const kit = ((player.id || "").split("").reduce((n, ch) => n + ch.charCodeAt(0), 0) + (player.num || 0)) % 6;
  const panelColor = kit % 2 ? team.colors.accent : team.colors.secondary;
  g.fillStyle = panelColor;
  if (kit === 0) {
    g.fillRect(0, 0, 62, 256);
    g.fillRect(194, 0, 62, 256);
    g.fillRect(256, 0, 62, 256);
    g.fillRect(450, 0, 62, 256);
  } else if (kit === 1) {
    g.fillRect(0, 48, 512, 28);
    g.fillStyle = team.colors.secondary;
    g.fillRect(0, 84, 512, 10);
  } else if (kit === 2) {
    g.fillRect(0, 0, 18, 256);
    g.fillRect(238, 0, 18, 256);
    g.fillRect(256, 0, 18, 256);
    g.fillRect(494, 0, 18, 256);
    g.fillStyle = team.colors.accent;
    g.fillRect(0, 168, 512, 22);
  } else if (kit === 3) {
    for (let x = 0; x < 512; x += 36) g.fillRect(x, 0, 16, 256);
  } else if (kit === 4) {
    g.beginPath();
    g.moveTo(0, 40);
    g.lineTo(256, 120);
    g.lineTo(256, 168);
    g.lineTo(0, 88);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(256, 40);
    g.lineTo(512, 120);
    g.lineTo(512, 168);
    g.lineTo(256, 88);
    g.closePath();
    g.fill();
  } else {
    g.fillRect(0, 0, 512, 36);
    g.fillStyle = team.colors.ink || team.colors.accent;
    g.fillRect(0, 200, 512, 28);
  }
  g.fillStyle = kit % 2 ? team.colors.secondary : team.colors.accent;
  g.fillRect(0, 214, 512, 10);
  const stamp = (x, label, num) => {
    if (!num && !label) return;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    if (label) {
      g.font = "800 36px sans-serif";
      g.lineWidth = 5;
      g.strokeStyle = team.colors.secondary;
      g.fillStyle = team.colors.ink;
      g.strokeText(label, x, 62, 200);
      g.fillText(label, x, 62, 200);
    }
    if (num) {
      g.font = "800 92px sans-serif";
      g.lineWidth = 8;
      g.strokeStyle = team.colors.secondary;
      g.fillStyle = team.colors.ink;
      g.strokeText(num, x, 148);
      g.fillText(num, x, 148);
    }
  };
  // Both panels read mirrored on the cylinder unless the paint is flipped first.
  const stampMirrored = (cx, label, num) => {
    g.save();
    g.translate(cx, 0);
    g.scale(-1, 1);
    stamp(0, label, num);
    g.restore();
  };
  // Names and numbers live on the front and back decals, where they stay readable.
  stamp(384, "", "");
  stamp(128, "", "");
  // Cloth grain keeps the shirt from reading as a plastic shell.
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = i % 2 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.05)";
    g.fillRect(Math.random() * 512, Math.random() * 256, 1.4, 2.2);
  }
  // stampMirrored already turns the paint. A second flip puts the name back to front.
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  tex.offset.x = 0.25;
  return tex;
}

function jerseyDecal(team, player, back) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 320;
  const g = c.getContext("2d");
  g.clearRect(0, 0, 256, 320);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  const label = back ? player.short.toUpperCase() : (team.jerseyFront || team.name).toUpperCase();
  g.strokeStyle = team.colors.secondary;
  g.fillStyle = team.colors.ink;
  // Short back names keep the approved size. A long name uses the shirt width,
  // stays below the collar, and stays above the number.
  const longBack = back && label.length > 6;
  const veryLong = back && label.length > 10;
  // Long names sit on the red shirt, below the collar and above the number. A high name lands on the gold trim.
  const labelY = back ? (veryLong ? 70 : longBack ? 72 : 82) : 42;
  // Keep the word inside the back panel. A name that reaches the armhole is hidden by the arm.
  const labelW = back ? (veryLong ? 226 : longBack ? 214 : 172) : 228;
  let labelSize = back ? (veryLong ? 74 : longBack ? 72 : 62) : 36;
  g.font = `800 ${labelSize}px sans-serif`;
  if (longBack) {
    // Keep the letters as tall as JORDAN. Condense before the name runs off the shirt.
    const fit = labelW * 0.98;
    const floor = veryLong ? 66 : 64;
    while (labelSize > floor && g.measureText(label).width > fit) {
      labelSize -= 1;
      g.font = `800 ${labelSize}px sans-serif`;
    }
  }
  g.lineWidth = back ? Math.max(4, labelSize * 0.12) : 5;
  g.strokeText(label, 128, labelY, labelW);
  g.fillText(label, 128, labelY, labelW);
  g.font = "800 156px sans-serif";
  g.lineWidth = 12;
  const num = String(player.num);
  // The back number sits lower so the larger name can stay on the shirt without covering it.
  const numY = back ? (veryLong ? 228 : longBack ? 232 : 238) : 190;
  g.strokeText(num, 128, numY);
  g.fillText(num, 128, numY);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function sculptPalm(H, side) {
  // A palm is a thick rounded wedge: narrow at the wrist, broad at the knuckles.
  // A flattened sphere shows its rings and reads as a waffle paddle.
  const geo = new THREE.SphereGeometry(1, 36, 28);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const along = THREE.MathUtils.clamp((1 - y) * 0.5, 0, 1);
    const halfW = H * (0.022 + along * 0.028);
    const halfL = H * 0.04;
    const halfT = H * (0.011 + along * 0.006);
    const edge = Math.pow(Math.max(0, 1 - x * x), 0.5);
    // A palm is wider at the knuckles and thinner than a ball. A round blob reads as a mitten.
    const px = Math.sign(x) * Math.pow(Math.abs(x), 0.78) * halfW;
    const py = Math.sign(y) * Math.pow(Math.abs(y), 0.84) * halfL;
    let pz = z * halfT * (0.62 + edge * 0.38);
    // The palm side is fuller than the back. A paper-thin edge reads as a paddle.
    if (pz < 0) pz *= 0.62;
    const mound = side * px > H * 0.003 && along > 0.2 && along < 0.68 ? 1 : 0;
    if (pz > 0) pz += mound * H * 0.005 * (1 - Math.abs(along - 0.44) / 0.26);
    // A knuckle ridge. A smooth pad reads as a paddle.
    if (along > 0.7) pz += ((along - 0.7) / 0.3) * H * 0.007 * edge;
    pos.setXYZ(i, px, py, pz);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeHand(material, side, H, skinHex = 0xc48a6a) {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(sculptPalm(H, side), material);
  palm.castShadow = true;
  hand.add(palm);
  // Finger length is several times the thickness. Short thick tubes read as sausages, and points read as sticks.
  // Thin separated fingers read as sticks on a paddle. The portrait has to see the finger width.
  const lengths = [0.068, 0.08, 0.074, 0.06];
  const spreads = [-0.018, -0.006, 0.006, 0.018];
  const thicks = [0.0088, 0.0092, 0.0088, 0.008];
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const finger = new THREE.Group();
    const len = H * lengths[i];
    const thick = H * thicks[i];
    finger.position.set(spreads[i] * H, -H * 0.028, H * 0.003);
    finger.rotation.z = (i - 1.5) * -0.035;
    finger.rotation.x = 0.28;
    // Joints stay close to the shaft thickness. A bead at each joint reads as a wooden rod.
    const knuckle = new THREE.Mesh(new THREE.SphereGeometry(thick * 0.92, 14, 10), material);
    knuckle.scale.set(1.04, 0.55, 0.78);
    const prox = new THREE.Mesh(new THREE.CapsuleGeometry(thick * 0.96, len * 0.28, 6, 14), material);
    prox.position.set(0, -len * 0.22, 0);
    prox.scale.set(1.02, 1, 0.78);
    const midJoint = new THREE.Group();
    midJoint.position.set(0, -len * 0.42, 0);
    midJoint.rotation.x = 0.16;
    const midKnuckle = new THREE.Mesh(new THREE.SphereGeometry(thick * 0.88, 12, 8), material);
    midKnuckle.scale.set(1.0, 0.52, 0.72);
    const mid = new THREE.Mesh(new THREE.CapsuleGeometry(thick * 0.88, len * 0.18, 5, 12), material);
    mid.position.y = -len * 0.13;
    mid.scale.set(1.0, 1, 0.74);
    const tipJoint = new THREE.Group();
    tipJoint.position.set(0, -len * 0.26, 0);
    tipJoint.rotation.x = 0.12;
    const tip = new THREE.Mesh(new THREE.CapsuleGeometry(thick * 0.78, len * 0.12, 5, 12), material);
    tip.position.y = -len * 0.09;
    tip.scale.set(0.96, 1, 0.8);
    // A round pad. A tapered point reads as a stick, and a square end reads as a block.
    const tipRound = new THREE.Mesh(new THREE.SphereGeometry(thick * 0.8, 14, 10), material);
    tipRound.position.y = -len * 0.16;
    tipRound.scale.set(1.0, 1.05, 0.82);
    const nail = new THREE.Mesh(
      new THREE.SphereGeometry(thick * 0.42, 8, 6),
      new THREE.MeshLambertMaterial({ color: new THREE.Color(skinHex).offsetHSL(0.02, -0.12, 0.14) })
    );
    nail.scale.set(0.85, 0.28, 0.55);
    nail.position.set(0, -len * 0.15, thick * 0.42);
    tipJoint.add(tip, tipRound, nail);
    midJoint.add(midKnuckle, mid, tipJoint);
    finger.add(knuckle, prox, midJoint);
    finger.userData.mid = midJoint;
    finger.userData.tip = tipJoint;
    hand.add(finger);
    fingers.push(finger);
  }
  const thumb = new THREE.Group();
  thumb.position.set(side * H * 0.032, H * 0.0, H * 0.008);
  thumb.rotation.z = side * 0.92;
  thumb.rotation.x = 0.34;
  const thumbBase = new THREE.Mesh(new THREE.CapsuleGeometry(H * 0.012, H * 0.026, 4, 10), material);
  thumbBase.position.y = -H * 0.012;
  thumbBase.scale.set(1.05, 1, 0.9);
  const thumbJoint = new THREE.Mesh(new THREE.SphereGeometry(H * 0.009, 10, 8), material);
  thumbJoint.position.y = -H * 0.03;
  thumbJoint.scale.set(1, 0.82, 0.92);
  const thumbTip = new THREE.Mesh(new THREE.CapsuleGeometry(H * 0.0082, H * 0.016, 4, 8), material);
  thumbTip.position.set(side * H * 0.002, -H * 0.044, H * 0.003);
  const thumbRound = new THREE.Mesh(new THREE.SphereGeometry(H * 0.0084, 10, 8), material);
  thumbRound.position.set(side * H * 0.002, -H * 0.056, H * 0.003);
  thumb.add(thumbBase, thumbJoint, thumbTip, thumbRound);
  hand.add(thumb);
  hand.userData.fingers = fingers;
  hand.userData.thumb = thumb;
  hand.userData.side = side;
  // The ball meets the finger pads. A point behind the palm leaves a gap.
  hand.userData.palm = new THREE.Vector3(0, -H * 0.038, H * 0.014);
  return hand;
}

function curlHand(hand, amount) {
  if (!hand?.userData?.fingers) return;
  for (const finger of hand.userData.fingers) {
    finger.rotation.x = 0.1 + amount * 0.42;
    if (finger.userData.mid) finger.userData.mid.rotation.x = 0.08 + amount * 0.38;
    if (finger.userData.tip) finger.userData.tip.rotation.x = 0.06 + amount * 0.3;
  }
  if (hand.userData.thumb) {
    const side = hand.userData.side || 1;
    hand.userData.thumb.rotation.z = side * (0.72 + amount * 0.16);
    hand.userData.thumb.rotation.x = 0.2 + amount * 0.22;
  }
}

function ballTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d");
  const leather = g.createLinearGradient(0, 0, 0, 512);
  leather.addColorStop(0, "#d46828");
  leather.addColorStop(0.5, "#c45a1c");
  leather.addColorStop(1, "#b24e16");
  g.fillStyle = leather;
  g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 18000; i++) {
    const shade = 120 + Math.floor(Math.random() * 70);
    g.fillStyle = `rgba(${shade}, ${Math.floor(shade * 0.4)}, 16, ${0.08 + Math.random() * 0.16})`;
    g.fillRect(Math.random() * 1024, Math.random() * 512, 1.2, 1.2);
  }
  g.strokeStyle = "#140e0a";
  g.lineWidth = 8;
  g.lineCap = "round";
  const seam = (draw) => {
    g.beginPath();
    draw();
    g.stroke();
  };
  seam(() => { g.moveTo(0, 256); g.lineTo(1024, 256); });
  seam(() => { g.moveTo(512, 0); g.lineTo(512, 512); });
  seam(() => { g.moveTo(0, 0); g.bezierCurveTo(180, 140, 180, 372, 0, 512); });
  seam(() => { g.moveTo(1024, 0); g.bezierCurveTo(844, 140, 844, 372, 1024, 512); });
  seam(() => { g.moveTo(256, 0); g.bezierCurveTo(340, 150, 340, 362, 256, 512); });
  seam(() => { g.moveTo(768, 0); g.bezierCurveTo(684, 150, 684, 362, 768, 512); });
  g.strokeStyle = "rgba(255, 196, 140, 0.18)";
  g.lineWidth = 2;
  seam(() => { g.moveTo(0, 250); g.lineTo(1024, 250); });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

const SHOOT_FORM = {
  stockton: { armL: -1.15, armR: -1.95, elbowL: -1.35, elbowR: -0.42, jump: 0.22 },
  jordan: { armL: -2.55, armR: -3.28, elbowL: -0.42, elbowR: -0.02, jump: 2.45 },
  pippen: { armL: -2.48, armR: -2.86, elbowL: -0.22, elbowR: -0.06, jump: 1.62 },
  malone: { armL: -1.62, armR: -1.92, elbowL: -0.98, elbowR: -0.58, jump: 0.36 },
  olajuwon: { armL: -2.35, armR: -1.35, elbowL: -0.12, elbowR: -1.05, jump: 0.85 },
  thomas: { armL: -1.78, armR: -2.22, elbowL: -0.88, elbowR: -0.28, jump: 0.58 },
  drexler: { armL: -2.58, armR: -2.96, elbowL: -0.14, elbowR: -0.04, jump: 1.88 },
  wilkins: { armL: -2.68, armR: -3.04, elbowL: -0.1, elbowR: -0.02, jump: 2.05 },
  barkley: { armL: -1.58, armR: -2.02, elbowL: -1.02, elbowR: -0.46, jump: 0.4 },
  robinson: { armL: -2.22, armR: -2.62, elbowL: -0.36, elbowR: -0.12, jump: 1.28 },
  curry: { armL: -1.88, armR: -1.52, elbowL: -0.38, elbowR: -0.96, jump: 0.62 },
  wade: { armL: -2.46, armR: -2.84, elbowL: -0.18, elbowR: -0.06, jump: 1.7 },
  lebron: { armL: -2.18, armR: -2.64, elbowL: -0.34, elbowR: -0.1, jump: 1.42 },
  durant: { armL: -2.92, armR: -3.18, elbowL: -0.04, elbowR: -0.01, jump: 1.12 },
  jokic: { armL: -0.95, armR: -1.72, elbowL: -1.42, elbowR: -0.62, jump: 0.08 },
  paul: { armL: -1.82, armR: -2.18, elbowL: -0.78, elbowR: -0.32, jump: 0.5 },
  harden: { armL: -2.02, armR: -2.42, elbowL: -0.52, elbowR: -0.2, jump: 0.68 },
  leonard: { armL: -2.28, armR: -2.7, elbowL: -0.24, elbowR: -0.08, jump: 1.05 },
  giannis: { armL: -2.52, armR: -2.92, elbowL: -0.12, elbowR: -0.04, jump: 1.78 },
  howard: { armL: -1.86, armR: -2.2, elbowL: -0.7, elbowR: -0.34, jump: 0.86 },
  boy: { armL: -2.12, armR: -2.34, elbowL: -0.46, elbowR: -0.26, jump: 0.42 },
  "boy-away": { armL: -2.12, armR: -2.34, elbowL: -0.46, elbowR: -0.26, jump: 0.42 },
};

const HAIR_LOOK = {
  stockton: { style: "short", color: 0x4a3424 },
  jordan: { style: "bald", color: 0x1a120e },
  pippen: { style: "fade", color: 0x16100c },
  malone: { style: "short", color: 0x3a2a1c },
  olajuwon: { style: "crop", color: 0x120e0a },
  thomas: { style: "short", color: 0x1c140e },
  drexler: { style: "fade", color: 0x1a120c },
  barkley: { style: "bald", color: 0x140e0a },
  robinson: { style: "crop", color: 0x16110c },
  curry: { style: "crop", color: 0x2a2018 },
  wade: { style: "crop", color: 0x14100c },
  lebron: { style: "crop", color: 0x16110c },
  durant: { style: "crop", color: 0x1a140e },
  jokic: { style: "short", color: 0x6a4e34 },
  wilkins: { style: "fade", color: 0x120e0a },
  harden: { style: "beard", color: 0x1a120c },
  paul: { style: "crop", color: 0x14100c },
  leonard: { style: "crop", color: 0x120e0a },
  giannis: { style: "crop", color: 0x100c08 },
  howard: { style: "bald", color: 0x100c08 },
  boy: { style: "crop", color: 0x1a120c },
  "boy-away": { style: "crop", color: 0x1a120c },
};

const SHOE_LOOK = {
  stockton: { upper: 0xf2f0ea, sole: 0x1c1c1c, accent: 0xc8102e },
  jordan: { upper: 0xf4f1ea, sole: 0x111111, accent: 0xc8102e },
  pippen: { upper: 0x1a1a1a, sole: 0xf2f0ea, accent: 0xc8102e },
  malone: { upper: 0xf7f4ee, sole: 0x2a2a2a, accent: 0x1d4e89 },
  olajuwon: { upper: 0xf3efe6, sole: 0xc8102e, accent: 0x111111 },
  thomas: { upper: 0xf4f1ea, sole: 0x1d4e89, accent: 0xc8102e },
  drexler: { upper: 0x111111, sole: 0xf4f1ea, accent: 0xc8102e },
  wilkins: { upper: 0xf7f4ee, sole: 0xc8102e, accent: 0x111111 },
  barkley: { upper: 0xf2f0ea, sole: 0x111111, accent: 0xc8102e },
  robinson: { upper: 0xe8eef4, sole: 0x1a1a1a, accent: 0x8aa0b8 },
  curry: { upper: 0xf4f7fb, sole: 0x1f8a8a, accent: 0xf0b429 },
  wade: { upper: 0x111111, sole: 0xf4f1ea, accent: 0x1f8a8a },
  lebron: { upper: 0xf7f4ee, sole: 0x111111, accent: 0xf0b429 },
  durant: { upper: 0xf2f0ea, sole: 0x1f8a8a, accent: 0x111111 },
  jokic: { upper: 0xf7f4ee, sole: 0x2c3a44, accent: 0x1f8a8a },
  paul: { upper: 0xf4f1ea, sole: 0x111111, accent: 0x1f8a8a },
  harden: { upper: 0x1a1a1a, sole: 0xf0b429, accent: 0xf4f1ea },
  leonard: { upper: 0x111111, sole: 0x1f8a8a, accent: 0xf4f1ea },
  giannis: { upper: 0xf7f4ee, sole: 0x111111, accent: 0x1f8a8a },
  howard: { upper: 0xf2f0ea, sole: 0x1f8a8a, accent: 0x111111 },
};

const GEAR_LOOK = {
  jordan: { wrist: true, sleeve: false },
  pippen: { wrist: true, sleeve: false },
  stockton: { wrist: true, sleeve: false },
  malone: { wrist: true, sleeve: false },
  olajuwon: { wrist: false, sleeve: true },
  thomas: { wrist: true, sleeve: false },
  jokic: { wrist: false, sleeve: true },
  curry: { wrist: false, sleeve: true },
  wade: { wrist: true, sleeve: true },
  lebron: { wrist: true, sleeve: true },
  durant: { wrist: false, sleeve: true },
  harden: { wrist: false, sleeve: true },
  paul: { wrist: true, sleeve: false },
  leonard: { wrist: false, sleeve: true },
  giannis: { wrist: true, sleeve: false },
  barkley: { wrist: true, sleeve: false },
};

const CLOTH_LOOK = {
  jordan: { headband: false, tights: false, knee: true, undershirt: false },
  pippen: { headband: true, tights: false, knee: false, undershirt: false },
  stockton: { headband: false, tights: true, knee: false, undershirt: true },
  malone: { headband: true, tights: false, knee: true, undershirt: false },
  olajuwon: { headband: true, tights: false, knee: false, undershirt: false },
  thomas: { headband: false, tights: false, knee: false, undershirt: true },
  curry: { headband: false, tights: true, knee: false, undershirt: false },
  wade: { headband: true, tights: false, knee: true, undershirt: false },
  lebron: { headband: true, tights: true, knee: false, undershirt: false },
  durant: { headband: false, tights: true, knee: false, undershirt: true },
  jokic: { headband: false, tights: false, knee: false, undershirt: true },
  harden: { headband: true, tights: false, knee: false, undershirt: false },
  paul: { headband: false, tights: false, knee: true, undershirt: false },
  leonard: { headband: false, tights: true, knee: true, undershirt: false },
  giannis: { headband: true, tights: false, knee: false, undershirt: false },
  howard: { headband: false, tights: false, knee: true, undershirt: true },
  drexler: { headband: true, tights: false, knee: false, undershirt: false },
  wilkins: { headband: false, tights: false, knee: true, undershirt: false },
  barkley: { headband: true, tights: false, knee: false, undershirt: true },
  robinson: { headband: false, tights: true, knee: false, undershirt: false },
};

function gearSide(playerId, kind) {
  let n = kind === "wrist" ? 5 : 1;
  for (let i = 0; i < playerId.length; i++) n += playerId.charCodeAt(i) * (i + 3);
  return n % 2 === 0 ? "L" : "R";
}

function faceTune(playerId) {
  let n = 0;
  for (let i = 0; i < playerId.length; i++) n += playerId.charCodeAt(i) * (i + 1);
  return {
    nose: 0.88 + (n % 5) * 0.05,
    jaw: 0.92 + (n % 4) * 0.04,
    iris: [0x3a2416, 0x1c140e, 0x4a3420, 0x243018, 0x2a2218][n % 5],
  };
}

function hairLine(headR, style, x, z) {
  const crop = style === "crop" || style === "fade";
  const fade = style === "fade";
  const front = Math.max(0, z / headR);
  const back = Math.max(0, -z / headR);
  const side = Math.abs(x / headR);
  const wave = Math.sin(x * 22 + z * 9) * headR * 0.055 + Math.sin(x * 7 - z * 15) * headR * 0.04 + Math.sin(x * 31 + z * 4) * headR * 0.02;
  // A crop sits on the forehead with a broken hairline. A straight cap line reads as a helmet.
  const temple = side > 0.42 ? (side - 0.42) * headR * 0.22 : 0;
  const widow = front > 0.5 && side < 0.2 ? headR * 0.045 : 0;
  return headR * (crop ? 0.7 : 0.56)
    + front * headR * 0.01
    - back * headR * 0.42
    - side * headR * (fade ? 0.22 : 0.12)
    + temple
    + widow
    + wave;
}

function hairScalp(headR, style) {
  const crop = style === "crop" || style === "fade";
  const fade = style === "fade";
  // Hair follows the skull. A sphere laid over the head reads as a helmet.
  const geo = sculptHead(headR);
  geo.computeVertexNormals();
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  // The shell has to sit outside the skull. A hair-thin lift lets the head hide the hair, and the leftover cards read as scratches.
  const lift = headR * (crop ? 0.028 : 0.04);
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const lineY = hairLine(headR, style, x, z);
    const nx = nrm.getX(i);
    const ny = nrm.getY(i);
    const nz = nrm.getZ(i);
    if (y >= lineY) {
      const bump = Math.abs(Math.sin(x * 46 + z * 27)) * headR * 0.09 + Math.abs(Math.cos(y * 31 + x * 17)) * headR * 0.07 + Math.abs(Math.sin(x * 13 - z * 35)) * headR * 0.05;
      const crown = Math.max(0, y / headR) * headR * (crop ? 0.04 : 0.07);
      // Lift away from the skull. A normal that points inward opens skin-colored holes in the hair.
      const len = Math.hypot(x, y, z) || 1;
      const push = lift + bump + crown;
      x += (x / len) * push;
      y += (y / len) * push;
      z += (z / len) * push;
    } else {
      x += nx * headR * 0.003;
      y += ny * headR * 0.003;
      z += nz * headR * 0.003;
    }
    if (fade && Math.abs(x) > headR * 0.42 && y < headR * 0.42) {
      x *= 0.97;
      z *= 0.98;
    }
    pos.setXYZ(i, x, y, z);
  }
  // Cut the shell at the hairline so the crown stays covered and the face stays clear.
  const src = geo.index ? Array.from(geo.index.array) : null;
  const triCount = src ? src.length / 3 : pos.count / 3;
  const kept = [];
  for (let t = 0; t < triCount; t++) {
    const a = src ? src[t * 3] : t * 3;
    const b = src ? src[t * 3 + 1] : t * 3 + 1;
    const c = src ? src[t * 3 + 2] : t * 3 + 2;
    let above = 0;
    for (const id of [a, b, c]) {
      const x = pos.getX(id);
      const y = pos.getY(id);
      const z = pos.getZ(id);
      if (y >= hairLine(headR, style, x, z) - headR * 0.06) above += 1;
    }
    if (above >= 2) kept.push(a, b, c);
  }
  if (kept.length >= 90) geo.setIndex(kept);
  geo.computeVertexNormals();
  return geo;
}

function addHair(hips, player, headR, H) {
  const look = HAIR_LOOK[player.id] || { style: "short", color: player.hair || 0x1c140e };
  const bald = look.style === "bald";
  const mat = new THREE.MeshLambertMaterial({
    color: bald ? new THREE.Color(skinFor(player)).offsetHSL(0, -0.02, -0.04) : 0xffffff,
    map: bald ? skinTexture(skinFor(player)) : hairTexture(look.color),
    roughness: bald ? 0.7 : 0.9,
    metalness: 0,
  });
  const cardMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    map: hairCardTexture(look.color),
    transparent: true,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
    roughness: 0.92,
    metalness: 0,
    depthWrite: true,
  });
  const root = new THREE.Group();
  root.position.set(0, H * 0.332, 0);
  root.scale.set(1.02, 1.04, 1.02);
  const scalpMat = mat.clone();
  scalpMat.map = mat.map;
  scalpMat.transparent = false;
  scalpMat.depthWrite = true;
  scalpMat.opacity = 1;
  scalpMat.side = THREE.DoubleSide;
  scalpMat.needsUpdate = true;
  if (bald) {
    // A shaved head is skin. A second shell on the skull reads as a helmet.
    hips.add(root);
    return;
  }
  const crop = look.style === "crop" || look.style === "fade";
  // A low, uneven underlayer keeps the scalp from showing through. The visible hair is the strands.
  const scalp = new THREE.Mesh(hairScalp(headR, look.style), scalpMat);
  scalp.castShadow = false;
  root.add(scalp);

  // Visible strands break the outline. A smooth shell reads as a cap.
  const cards = crop ? 96 : 112;
  let seed = 0;
  for (let i = 0; i < player.id.length; i++) seed += player.id.charCodeAt(i) * (i + 3);
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed % 10000) / 10000;
  };
  const positions = [];
  const uvs = [];
  const indices = [];
  const pushCard = (origin, across, growth, normal, wide, len) => {
    const base = positions.length / 3;
    const hw = wide * 0.5;
    const hl = len * 0.5;
    const corners = [
      [-hw, -hl],
      [hw, -hl],
      [hw, hl],
      [-hw, hl],
    ];
    for (const [cx, cy] of corners) {
      positions.push(
        origin.x + across.x * cx + growth.x * cy + normal.x * headR * 0.01,
        origin.y + across.y * cx + growth.y * cy + normal.y * headR * 0.01,
        origin.z + across.z * cx + growth.z * cy + normal.z * headR * 0.01
      );
    }
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  const rows = crop ? 12 : 14;
  const cols = crop ? 28 : 32;
  for (let row = 0; row < rows; row++) {
    const lift = 0.16 + (row / Math.max(1, rows - 1)) * 0.8;
    for (let col = 0; col < cols; col++) {
      const yaw = (col / cols) * Math.PI * 2 + (row % 2) * 0.11 + (rand() - 0.5) * 0.08;
      const y = Math.sin(lift * Math.PI * 0.5) * headR;
      const ring = Math.cos(lift * Math.PI * 0.5) * headR;
      const x = Math.cos(yaw) * ring;
      const z = Math.sin(yaw) * ring;
      const lineY = hairLine(headR, look.style, x, z);
      if (y < lineY + headR * 0.04) continue;
      const side = Math.abs(x) / headR;
      const shortSide = look.style === "fade" && side > 0.42;
      const room = Math.max(headR * 0.035, y - lineY);
      const len = Math.min(Math.max(room * 1.45, headR * 0.18), headR * (crop ? (shortSide ? 0.34 : 0.52) : 0.74) * (0.82 + rand() * 0.36));
      const wide = headR * (crop ? 0.11 : 0.12) * (0.75 + rand() * 0.4);
      const normal = new THREE.Vector3(x, y * 0.92, z).normalize();
      // Locks follow the skull and break the outline. Upright cards read as scratches.
      const growth = crop
        ? new THREE.Vector3((rand() - 0.5) * 0.45, 0.42, -0.55)
        : new THREE.Vector3((rand() - 0.5) * 0.4, 0.48, -0.5);
      growth.addScaledVector(normal, -growth.dot(normal));
      growth.addScaledVector(normal, 0.38);
      if (growth.lengthSq() < 1e-6) growth.set(0, 0, -1);
      growth.normalize();
      const across = new THREE.Vector3().crossVectors(growth, normal).normalize();
      const origin = normal.clone().multiplyScalar(headR * (crop ? 1.16 : 1.22));
      if (z > headR * 0.28 && y < lineY + headR * 0.08) continue;
      pushCard(origin, across, growth, normal, wide, len);
    }
  }
  // The scalp shell covers the crown. Extra cards only break the outline.
  for (let i = 0; i < cards; i++) {
    const yaw = rand() * Math.PI * 2;
    const lift = 0.42 + rand() * 0.54;
    const y = Math.sin(lift * Math.PI * 0.5) * headR;
    const ring = Math.cos(lift * Math.PI * 0.5) * headR;
    const x = Math.cos(yaw) * ring;
    const z = Math.sin(yaw) * ring;
    const lineY = hairLine(headR, look.style, x, z);
    if (y < lineY) continue;
    const len = headR * (crop ? 0.4 : 0.58) * (0.75 + rand() * 0.45);
    const wide = headR * (crop ? 0.09 : 0.1);
    const normal = new THREE.Vector3(x, y, z).normalize();
    const growth = crop
      ? new THREE.Vector3((rand() - 0.5) * 0.35, 0.25, -0.7)
      : new THREE.Vector3((rand() - 0.5) * 0.3, 0.28, -0.65);
    growth.addScaledVector(normal, -growth.dot(normal));
    growth.addScaledVector(normal, 0.28);
    if (growth.lengthSq() < 1e-6) growth.set(0, -1, 0);
    growth.normalize();
    const across = new THREE.Vector3().crossVectors(growth, normal).normalize();
    pushCard(normal.clone().multiplyScalar(headR * 1.2), across, growth, normal, wide, len);
  }
  // A broken fringe along the hairline. A straight cap edge reads as a helmet.
  if (!bald) {
    for (let i = 0; i < 36; i++) {
      const yaw = -1.15 + (i / 35) * 2.3;
      const x = Math.sin(yaw) * headR * 0.72;
      const z = Math.cos(yaw) * headR * 0.82;
      const hang = headR * (0.04 + ((i * 5) % 7) * 0.012);
      const y = hairLine(headR, look.style, x, z) + headR * 0.01;
      const origin = new THREE.Vector3(x, y, z);
      pushCard(
        origin,
        new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)),
        new THREE.Vector3((i % 2 ? 0.1 : -0.08), -0.92, 0.08).normalize(),
        new THREE.Vector3(x, 0.2, z).normalize(),
        headR * 0.04,
        hang + headR * 0.04
      );
    }
  }
  // Sideburns break the helmet edge at the temples. A crop that stops in a straight band reads as a cap.
  if (!bald) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const y = headR * (0.2 - i * 0.048);
        const z = headR * (0.42 - i * 0.016);
        const origin = new THREE.Vector3(side * headR * 0.74, y, z);
        pushCard(
          origin,
          new THREE.Vector3(0, 0, 1),
          new THREE.Vector3(0, -1, 0.08).normalize(),
          new THREE.Vector3(side, 0.05, 0.2).normalize(),
          headR * 0.038,
          headR * (look.style === "fade" ? 0.05 : 0.07)
        );
      }
    }
  }
  // A short broken edge at the temples. Long outline cards read as scratches.
  if (!bald) {
    for (let i = 0; i < 18; i++) {
      const yaw = (i / 18) * Math.PI * 2;
      const y = headR * (crop ? 0.46 : 0.32) + Math.sin(i * 1.7) * headR * 0.04;
      const x = Math.cos(yaw) * headR * 0.9;
      const z = Math.sin(yaw) * headR * 0.9;
      if (z > headR * 0.28) continue;
      pushCard(
        new THREE.Vector3(x * 1.02, y, z * 1.02),
        new THREE.Vector3(-Math.sin(yaw), 0, Math.cos(yaw)),
        new THREE.Vector3(Math.cos(yaw) * 0.2, 0.08, Math.sin(yaw) * 0.2).normalize(),
        new THREE.Vector3(x, y, z).normalize(),
        headR * 0.04,
        headR * (crop ? 0.06 : 0.1)
      );
    }
  }
  // Sideburns join the hair to the face. A cap that stops at the temples reads as a helmet.
  if (!bald) {
    for (const side of [-1, 1]) {
      const origin = new THREE.Vector3(side * headR * 0.78, headR * 0.02, headR * 0.18);
      pushCard(origin, new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, -1, 0), new THREE.Vector3(side, 0, 0), headR * 0.06, headR * (crop ? 0.1 : 0.14));
    }
  }
  if (look.style === "beard") {
    for (let i = 0; i < 10; i++) {
      const x = (rand() - 0.5) * headR * 0.62;
      const origin = new THREE.Vector3(x, -headR * (0.46 + rand() * 0.16), headR * 0.72);
      pushCard(origin, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0.15).normalize(), new THREE.Vector3(0, 0, 1), headR * 0.08, headR * 0.11);
    }
  }
  if (positions.length) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const locks = new THREE.Mesh(geo, cardMat);
    locks.castShadow = true;
    root.add(locks);
  }
  if (!bald && !crop) {
    // Longer hair needs a little mass at the nape. A crown sphere reads as a lump.
    const massMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: hairTexture(look.color),
      roughness: 0.92,
      metalness: 0,
    });
    const back = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.5, 10, 8), massMat);
    back.scale.set(0.82, 0.42, 0.22);
    back.position.set(0, -headR * 0.04, -headR * 0.7);
    back.castShadow = false;
    root.add(back);
  }
  hips.add(root);
}

function sculptShortLeg(H, length, side) {
  // One cloth leg from the waist to the knee. The top covers the hip and the seat.
  // A separate seat shell reads as a square panel. A straight tube with a flat cut reads as a box.
  const geo = new THREE.CylinderGeometry(1, 1, length, 56, 42, true);
  const pos = geo.attributes.position;
  const half = length * 0.5;
  const towardCenter = -side;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp((y + half) / length, 0, 1);
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const radial = Math.hypot(x, z);
    const ang = radial < 0.001 ? 0 : Math.atan2(x, z);
    if (radial < 0.001) {
      pos.setXYZ(i, 0, y, 0);
      continue;
    }
    const hang = 1 - t;
    const seatU = THREE.MathUtils.clamp((t - 0.5) / 0.5, 0, 1);
    const seat = seatU * seatU * (3 - 2 * seatU);
    const inner = Math.max(0, Math.sin(ang) * towardCenter);
    const outer = Math.max(0, Math.sin(ang) * side);
    const back = Math.max(0, -Math.cos(ang));
    const front = Math.max(0, Math.cos(ang));
    // Loose basketball shorts: cloth hangs outside the thigh, without ballooning into bloomers.
    const waist = t > 0.86 ? 0.92 + (1 - t) * 0.28 : 1;
    const hipFull = 1 + seat * 0.06;
    const bag = 1.0 + Math.sin(Math.min(1, hang / 0.92) * Math.PI) * 0.045;
    const flare = 1 + hang * 0.03;
    const hemU = THREE.MathUtils.clamp((0.22 - t) / 0.22, 0, 1);
    const hem = hemU * hemU * (3 - 2 * hemU);
    const rx = H * (0.046 * bag * waist * hipFull * flare - hem * 0.002);
    const rz = H * (0.038 * bag * waist * hipFull - hem * 0.001);
    // The upper cloth shifts toward the body and the inner edge closes the seat.
    const shift = seat * towardCenter * H * 0.02;
    const join = seat * inner * H * 0.04;
    const seatRound = seat * back * H * 0.018;
    const fold = Math.sin(ang * 3.1 + hang * 4.4 + side * 0.5) * H * 0.005 * (0.25 + hang);
    const drape = Math.sin(ang * 2.0 + side) * hang * H * 0.004;
    const across = Math.abs(Math.sin(ang));
    // Curved hem: lower through the middle of each leg, tucked at the sides.
    const hemDrop = hem * (1 - across * 0.55) * H * 0.024;
    const hemTuck = hem * across * H * 0.012;
    const cuff = THREE.MathUtils.clamp((0.045 - t) / 0.045, 0, 1);
    const top = THREE.MathUtils.clamp((t - 0.9) / 0.1, 0, 1);
    const corner = top * outer * H * 0.01;
    pos.setXYZ(
      i,
      Math.sin(ang) * (rx + fold + drape + cuff * H * 0.003 - hemTuck - corner) + shift + towardCenter * join,
      y - hemDrop - seat * back * H * 0.01 + cuff * H * 0.002,
      Math.cos(ang) * (rz + fold * 0.28 + cuff * H * 0.002) - seatRound + seat * front * H * 0.004
    );
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function sculptJersey(H) {
  const height = H * 0.25;
  const geo = new THREE.CylinderGeometry(1, 1, height, 32, 16, false);
  const pos = geo.attributes.position;
  const half = height * 0.5;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp((y + half) / height, 0, 1);
    let rx;
    let rz;
    if (t < 0.18) {
      rx = H * 0.05;
      rz = H * 0.038;
    } else if (t < 0.48) {
      const u = (t - 0.18) / 0.3;
      rx = H * (0.05 + u * 0.014);
      rz = H * (0.038 + u * 0.01);
    } else if (t < 0.78) {
      const u = (t - 0.48) / 0.3;
      rx = H * (0.064 + u * 0.02);
      rz = H * (0.048 + u * 0.008);
    } else {
      const u = (t - 0.78) / 0.22;
      rx = H * (0.098 - u * 0.016);
      rz = H * (0.058 - u * 0.01);
    }
    const x = pos.getX(i);
    const z = pos.getZ(i);
    if (Math.hypot(x, z) < 0.001) {
      pos.setXYZ(i, 0, y, 0);
      continue;
    }
    const ang = Math.atan2(x, z);
    const side = Math.abs(Math.sin(ang));
    const chest = t > 0.4 && t < 0.8 && Math.cos(ang) > 0.05 ? 1.05 : 1;
    const back = Math.cos(ang) < -0.2 ? 0.96 : 1;
    // Armholes and a dipped neckline. A closed tube reads as a barrel.
    const armhole = t > 0.62 && side > 0.55 ? (t - 0.62) * side * H * 0.22 : 0;
    const neckDip = t > 0.78 && Math.cos(ang) > 0.2 ? (t - 0.78) * H * 0.32 * Math.cos(ang) : 0;
    const fold = Math.sin(ang * 3.0 + t * 8.0) * H * 0.003;
    pos.setXYZ(i, Math.sin(ang) * (rx - armhole) + fold, y - neckDip, Math.cos(ang) * rz * chest * back);
  }
  geo.computeVertexNormals();
  return geo;
}

function limb(radius, length, material, roundFar = true) {
  // A tapered limb with a muscle belly and rounded ends. A straight tube reads as a mannequin.
  const geo = new THREE.CylinderGeometry(radius * 0.78, radius, length, 16, 10, false);
  const pos = geo.attributes.position;
  const half = length * 0.5;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const t = THREE.MathUtils.clamp((y + half) / Math.max(0.001, length), 0, 1);
    const belly = 1 + Math.sin(t * Math.PI) * 0.24;
    const muscle = 1 + Math.sin(t * Math.PI) * Math.max(0, z) * 0.08;
    x *= belly;
    z *= belly * 0.9 * muscle;
    const near = t;
    const far = 1 - t;
    if (near < 0.12) {
      const round = 1 - (0.12 - near) / 0.12;
      const cap = Math.sqrt(Math.max(0, 1 - (1 - round) * (1 - round)));
      x *= 0.86 + cap * 0.14;
      z *= 0.86 + cap * 0.14;
    }
    // The far end of a forearm stays narrow. A rounded cap there reads as a ball wrist.
    if (roundFar && far < 0.12) {
      const round = 1 - (0.12 - far) / 0.12;
      const cap = Math.sqrt(Math.max(0, 1 - (1 - round) * (1 - round)));
      x *= 0.86 + cap * 0.14;
      z *= 0.86 + cap * 0.14;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function joint(radius, material) {
  // Hidden inside the overlapping limb ends. A visible sphere reads as a ball joint.
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.42, 8, 6), material);
  mesh.scale.set(0.7, 0.45, 0.62);
  mesh.castShadow = false;
  mesh.visible = false;
  return mesh;
}

function sculptShoe(H, upper, sole, accent) {
  const shoe = new THREE.Group();
  shoe.add(mergedMesh([
    // Toe box, vamp, and heel. A blob under the sock reads as a slipper.
    placePart(new THREE.SphereGeometry(H * 0.026, 12, 8), 0, H * 0.008, H * 0.03, 0.98, 0.58, 1.7),
    placePart(new THREE.SphereGeometry(H * 0.02, 10, 8), 0, H * 0.002, H * 0.062, 1.08, 0.42, 0.95),
    placePart(new THREE.CylinderGeometry(H * 0.02, H * 0.023, H * 0.034, 12), 0, H * 0.02, -H * 0.006, 1.02, 1, 0.88),
    placePart(new THREE.SphereGeometry(H * 0.016, 8, 6), 0, H * 0.016, -H * 0.02, 1.05, 0.7, 0.7),
  ], upper));
  shoe.add(mergedMesh([
    placePart(new THREE.BoxGeometry(H * 0.03, H * 0.005, H * 0.028), 0, H * 0.024, H * 0.018, 1, 1, 1),
    placePart(new THREE.BoxGeometry(H * 0.008, H * 0.012, H * 0.02), H * 0.016, H * 0.012, H * 0.01, 1, 1, 1),
  ], accent));
  const soleMesh = mergedMesh([
    placePart(new THREE.CylinderGeometry(H * 0.024, H * 0.026, H * 0.012, 12), 0, -H * 0.012, H * 0.028, 1.1, 1, 2.15),
    placePart(new THREE.BoxGeometry(H * 0.044, H * 0.008, H * 0.078), 0, -H * 0.02, H * 0.026, 1, 1, 1),
    placePart(new THREE.BoxGeometry(H * 0.04, H * 0.01, H * 0.02), 0, -H * 0.016, -H * 0.012, 1, 1, 1),
  ], sole);
  shoe.add(soleMesh);
  return shoe;
}

function sculptNose(headR, material) {
  // A bridge, a rounded tip, and nostril wings. A block on the face reads as a doll.
  return mergedMesh([
    placePart(new THREE.SphereGeometry(headR * 0.045, 16, 12), 0, headR * 0.08, headR * 0.02, 0.42, 2.8, 0.7),
    placePart(new THREE.SphereGeometry(headR * 0.07, 16, 12), 0, -headR * 0.16, headR * 0.16, 0.72, 0.62, 1.05),
    placePart(new THREE.SphereGeometry(headR * 0.038, 12, 8), -headR * 0.055, -headR * 0.2, headR * 0.1, 1.05, 0.5, 0.7),
    placePart(new THREE.SphereGeometry(headR * 0.038, 12, 8), headR * 0.055, -headR * 0.2, headR * 0.1, 1.05, 0.5, 0.7),
  ], material);
}

function addEyesAndMouth(face, headR, skinMat, irisHex, lipHex, hairHex) {
  // Eyes, lids, and a mouth sit on the front of the skull. Tiny beads read as a doll.
  const white = new THREE.MeshStandardMaterial({ color: 0xe7e1d8, roughness: 0.32, metalness: 0 });
  const irisMat = new THREE.MeshStandardMaterial({ color: irisHex, roughness: 0.22, metalness: 0.02 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x090706 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xf7f4ee });
  const lipColor = new THREE.Color(lipHex).offsetHSL(0.0, 0.08, -0.02);
  const lipMat = new THREE.MeshStandardMaterial({ color: lipColor, roughness: 0.4, metalness: 0 });
  const lineMat = new THREE.MeshLambertMaterial({ color: 0x3a1c18 });
  const socketMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(lipHex).offsetHSL(0, -0.04, -0.18) });
  const lashMat = new THREE.MeshLambertMaterial({ color: 0x1a120e });
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(side * headR * 0.27, headR * 0.07, headR * 0.88);
    eye.rotation.y = side * -0.12;
    const socket = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.1, 12, 8), socketMat);
    socket.scale.set(1.35, 0.42, 0.2);
    socket.position.z = -headR * 0.03;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.052, 18, 14), white);
    ball.scale.set(1.42, 0.68, 0.48);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.034, 14, 10), irisMat);
    iris.position.z = headR * 0.022;
    iris.scale.set(1.05, 1.05, 0.42);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.016, 10, 8), pupilMat);
    pupil.position.z = headR * 0.03;
    const glint = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.006, 6, 4), glintMat);
    glint.position.set(-headR * 0.008, headR * 0.008, headR * 0.036);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.058, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), skinMat);
    lid.scale.set(1.38, 0.5, 0.4);
    lid.rotation.x = -0.22;
    lid.position.set(0, headR * 0.02, headR * 0.004);
    const lowerLid = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.056, 10, 8, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.28), skinMat);
    lowerLid.scale.set(1.34, 0.28, 0.32);
    lowerLid.position.set(0, -headR * 0.016, headR * 0.002);
    const lash = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.056, 8, 6), lashMat);
    lash.scale.set(1.45, 0.045, 0.07);
    lash.position.set(0, headR * 0.024, headR * 0.02);
    eye.add(socket, ball, iris, pupil, glint, lid, lowerLid, lash);
    face.add(eye);
    const browMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(hairHex || 0x1a120c).offsetHSL(0, -0.02, -0.06) });
    const brow = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.05, 10, 6), browMat);
    brow.scale.set(1.7, 0.22, 0.28);
    brow.position.set(side * headR * 0.28, headR * 0.145, headR * 0.9);
    brow.rotation.z = side * -0.18;
    face.add(brow);
  }
  const upper = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.09, 16, 10), lipMat);
  upper.scale.set(1.85, 0.28, 0.34);
  upper.position.set(0, -headR * 0.4, headR * 0.9);
  const lower = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.07, 16, 10), lipMat);
  lower.scale.set(1.7, 0.3, 0.32);
  lower.position.set(0, -headR * 0.445, headR * 0.88);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.05, 12, 6), lineMat);
  mouth.scale.set(1.7, 0.08, 0.08);
  mouth.position.set(0, -headR * 0.422, headR * 0.94);
  face.add(upper, lower, mouth);
}

function sculptHead(radius) {
  const geo = new THREE.SphereGeometry(radius, 72, 56);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ny = y / radius;
    const nx = x / radius;
    // An adult head is a little taller than it is wide, with a flatter face. A ball or an egg reads as a doll.
    x *= 0.86;
    z *= 0.92;
    y *= 1.16;
    if (z > radius * 0.5) z = radius * 0.5 + (z - radius * 0.5) * 0.62;
    if (ny > 0.52) {
      const crown = Math.min(1, (ny - 0.52) / 0.48);
      x *= 1 - crown * 0.06;
      z *= 1 - crown * 0.04;
    }
    if (ny > 0.14 && ny < 0.5 && z > 0 && Math.abs(nx) < 0.72) {
      z += radius * 0.035 * (1 - Math.abs(nx) / 0.72);
    }
    if (ny > 0.02 && ny < 0.24 && z > 0 && Math.abs(nx) < 0.66) {
      // Brow ridge. A smooth forehead reads as a mannequin.
      z += radius * 0.11 * (1 - Math.abs(nx) / 0.66) * (1 - Math.abs(ny - 0.12) / 0.14);
    }
    for (const side of [-1, 1]) {
      const dx = (x - side * radius * 0.28) / (radius * 0.2);
      const dy = (y - radius * 0.04) / (radius * 0.12);
      const d = dx * dx + dy * dy;
      if (d < 1 && z > 0) z -= (1 - d) * radius * 0.22;
    }
    if (z > 0 && Math.abs(x) < radius * 0.13 && ny > -0.34 && ny < 0.18) {
      const bridge = 1 - Math.abs(x) / (radius * 0.13);
      const tip = ny < -0.02 ? Math.max(0, (ny + 0.34) / 0.32) : Math.max(0, (0.18 - ny) / 0.2);
      z += bridge * tip * radius * (ny < -0.08 ? 0.42 : 0.24);
    }
    if (z > 0 && ny < -0.14 && ny > -0.34 && Math.abs(x) > radius * 0.035 && Math.abs(x) < radius * 0.15) {
      z += radius * 0.055 * (1 - Math.abs(Math.abs(x) - radius * 0.09) / (radius * 0.06));
    }
    if (ny < 0.02 && ny > -0.3 && Math.abs(nx) > 0.2 && z > 0) {
      const cheek = Math.max(0, 1 - Math.abs(Math.abs(nx) - 0.46) / 0.26);
      z += cheek * radius * 0.045;
    }
    if (ny < -0.28 && ny > -0.48 && Math.abs(nx) < 0.42 && z > 0) {
      // Mouth plane sits behind the nose and in front of the chin.
      z += radius * 0.03 * (1 - Math.abs(nx) / 0.42);
    }
    if (ny < -0.02) {
      const jaw = Math.min(1, (-ny - 0.02) / 0.8);
      x *= 1 - jaw * (Math.abs(nx) > 0.28 ? 0.22 : 0.34);
      if (z > 0 && ny < -0.36) z += jaw * radius * 0.06;
    }
    if (ny < -0.58) {
      const chin = Math.min(1, (-ny - 0.58) / 0.42);
      x *= 1 - chin * 0.2;
      if (z > 0) z += chin * radius * 0.1;
    }
    if (z < 0) z *= 0.94;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function makePlayer(team, player) {
  const group = new THREE.Group();
  const H = player.height * 3.28084;
  // The map already carries the skin tone. Multiplying by the same color again darkened every player.
  const skinTone = skinFor(player);
  const bump = skinBumpTexture();
  const skin = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: skinTexture(skinTone),
    bumpMap: bump,
    bumpScale: 0.03,
    roughness: 0.56,
    metalness: 0,
    sheen: 0.22,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color(skinTone).offsetHSL(0.02, 0.15, 0.08),
  });
  const faceMap = faceTexture(skinTone, (HAIR_LOOK[player.id] || {}).color || player.hair || 0x1c140e, faceTune(player.id).iris, (HAIR_LOOK[player.id] || {}).style || "short");
  const faceSkin = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: skinTexture(skinTone),
    bumpMap: bump,
    bumpScale: 0.05,
    roughness: 0.68,
    metalness: 0,
    sheen: 0.08,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(skinTone).offsetHSL(0.02, 0.18, 0.1),
  });
  const baldHead = ((HAIR_LOOK[player.id] || {}).style || "short") === "bald";
  faceSkin.onBeforeCompile = (shader) => {
    shader.uniforms.uFace = { value: faceMap };
    shader.uniforms.uHeadR = { value: H * 0.078 };
    shader.uniforms.uBald = { value: baldHead ? 1 : 0 };
    shader.uniforms.uHairOn = { value: baldHead ? 0 : 1 };
    shader.uniforms.uHairColor = { value: new THREE.Color((HAIR_LOOK[player.id] || {}).color || player.hair || 0x1c140e) };
    shader.uniforms.uCropHair = { value: ["crop", "fade"].includes((HAIR_LOOK[player.id] || {}).style) ? 1 : 0 };
    shader.vertexShader = `varying vec3 vFaceP;\n${shader.vertexShader}`.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nvFaceP = position;"
    );
    shader.fragmentShader = `varying vec3 vFaceP;\nuniform sampler2D uFace;\nuniform float uHeadR;\nuniform float uBald;\nuniform float uHairOn;\nuniform vec3 uHairColor;\nuniform float uCropHair;\n${shader.fragmentShader}`.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
      float front = smoothstep(-uHeadR * 0.02, uHeadR * 0.16, vFaceP.z);
      float cheek = 1.0 - smoothstep(uHeadR * 0.7, uHeadR * 1.02, abs(vFaceP.x));
      float faceW = front * cheek;
      if (faceW > 0.02) {
        vec2 fuv = vec2(0.5 + vFaceP.x / (uHeadR * 2.35), 0.55 + vFaceP.y / (uHeadR * 2.2));
        vec4 face = texture2D(uFace, fuv);
        diffuseColor.rgb = mix(diffuseColor.rgb, face.rgb, min(1.0, faceW * 0.94));
      }
      if (uBald > 0.5 && vFaceP.y > uHeadR * 0.42) {
        float stubble = 0.86 + 0.1 * sin(vFaceP.x * 110.0) * sin(vFaceP.z * 86.0);
        diffuseColor.rgb *= mix(1.0, stubble, smoothstep(uHeadR * 0.42, uHeadR * 0.7, vFaceP.y));
      }
      if (uHairOn > 0.5) {
        float hairFront = max(0.0, vFaceP.z / max(0.001, uHeadR));
        float hairBack = max(0.0, -vFaceP.z / max(0.001, uHeadR));
        float hairSide = abs(vFaceP.x / max(0.001, uHeadR));
        float temple = max(0.0, hairSide - 0.48) * uHeadR * 0.22;
        float line = uHeadR * (uCropHair > 0.5 ? 0.82 : 0.66) + hairFront * uHeadR * 0.02 - hairBack * uHeadR * 0.42 - hairSide * uHeadR * 0.14 + temple;
        float hairW = smoothstep(line, line + uHeadR * 0.08, vFaceP.y);
        float strand = 0.7 + 0.3 * sin(vFaceP.x * 64.0 + vFaceP.y * 18.0) * sin(vFaceP.z * 36.0);
        // A light scalp shadow under the locks. A solid painted cap reads as a helmet.
        diffuseColor.rgb = mix(diffuseColor.rgb, uHairColor * strand, hairW * (uCropHair > 0.5 ? 0.16 : 0.12));
      }`
    );
  };
  faceSkin.customProgramCacheKey = () => baldHead ? "face-project-adult-bald-10" : "face-project-adult-hair-10";
  const cloth = clothTexture(team.colors.primary);
  const kitTone = ((player.id || "").split("").reduce((n, ch) => n + ch.charCodeAt(0), 0) + (player.num || 0)) % 3;
  const shortColor = kitTone === 0 ? team.colors.secondary : kitTone === 1 ? team.colors.primary : team.colors.accent;
  const sockTone = kitTone === 2 ? team.colors.primary : kitTone === 1 ? 0x1a1a1a : 0xf7f4ee;
  const shortCloth = shortsClothTexture(shortColor);
  const jerseyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: cloth, roughness: 0.78, metalness: 0 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: shortCloth, roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
  const trimMat = new THREE.MeshStandardMaterial({ color: team.colors.accent, roughness: 0.55, metalness: 0 });
  const shoes = SHOE_LOOK[player.id] || { upper: 0xf4f1ea, sole: 0x1a1a1a, accent: team.colors.primary };
  const shoeMat = new THREE.MeshLambertMaterial({ color: shoes.upper, roughness: 0.38 });
  const soleMat = new THREE.MeshLambertMaterial({ color: shoes.sole, roughness: 0.55 });
  const shoeAccent = new THREE.MeshLambertMaterial({ color: shoes.accent, roughness: 0.42 });
  const sockMat = new THREE.MeshLambertMaterial({ color: sockTone, roughness: 0.62 });
  const gear = GEAR_LOOK[player.id] || { wrist: false, sleeve: false };
  const clothLook = CLOTH_LOOK[player.id] || { headband: false, tights: false, knee: false, undershirt: false };
  const gearMat = new THREE.MeshLambertMaterial({ color: team.colors.secondary, roughness: 0.7 });
  const tightMat = new THREE.MeshLambertMaterial({ color: clothLook.tights ? 0x1a1a1a : team.colors.primary, roughness: 0.7 });

  // Athletic stance: longer legs, narrower waist, wider shoulders than the old tube body.
  const hipY = H * 0.52;
  const hips = new THREE.Group();
  hips.position.y = hipY;
  group.add(hips);

  // The short legs cover the hips and the seat. A separate shell reads as a square panel.
  const cord = new THREE.Mesh(new THREE.TorusGeometry(H * 0.01, H * 0.0028, 6, 10), trimMat);
  cord.rotation.x = Math.PI / 2;
  cord.position.set(0, H * 0.022, H * 0.042);
  hips.add(cord);
  // The waistband follows the hips. A wider band sticks out as a gold shelf.
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.052, H * 0.054, H * 0.008, 24), trimMat);
  waist.scale.set(1.0, 1, 0.82);
  waist.position.y = H * 0.036;
  hips.add(waist);

  const jerseyMap = playerJerseyTexture(team, player);
  const jerseyMatMapped = new THREE.MeshStandardMaterial({
    map: jerseyMap,
    color: 0xffffff,
    roughness: 0.8,
    metalness: 0,
  });
  const jersey = new THREE.Mesh(sculptJersey(H), jerseyMatMapped);
  jersey.position.y = H * 0.148;
  jersey.castShadow = true;
  jersey.receiveShadow = true;
  hips.add(jersey);
  // A shoulder yoke joins the arms to the shirt. Bare ball shoulders read as a mannequin.
  const yoke = new THREE.Mesh(new THREE.SphereGeometry(H * 0.036, 12, 8), jerseyMat);
  yoke.scale.set(1.45, 0.32, 0.68);
  yoke.position.y = H * 0.198;
  yoke.castShadow = true;
  hips.add(yoke);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(H * 0.03, H * 0.0045, 8, 18), trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = H * 0.228;
  hips.add(collar);
  const hem = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.06, H * 0.062, H * 0.01, 16), jerseyMat);
  hem.scale.set(1.02, 1, 0.8);
  hem.position.y = H * 0.038;
  hips.add(hem);
  if (player.num) {
    const frontDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(H * 0.17, H * 0.2),
      new THREE.MeshBasicMaterial({ map: jerseyDecal(team, player, false), transparent: true, depthWrite: false })
    );
    frontDecal.position.set(0, H * 0.148, H * 0.064);
    const backWide = (player.short || "").length > 10 ? H * 0.2 : (player.short || "").length > 6 ? H * 0.188 : H * 0.17;
    const backDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(backWide, H * 0.2),
      new THREE.MeshBasicMaterial({ map: jerseyDecal(team, player, true), transparent: true, depthWrite: false })
    );
    backDecal.position.set(0, H * 0.15, -H * 0.06);
    backDecal.rotation.y = Math.PI;
    hips.add(frontDecal, backDecal);
  }

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.03, H * 0.036, H * 0.05, 16), skin);
  neck.position.y = H * 0.246;
  neck.castShadow = true;
  hips.add(neck);
  // The trap shelf sticks out beside the collar as bare skin. The neck and the shirt already meet.
  const traps = new THREE.Mesh(new THREE.SphereGeometry(H * 0.042, 12, 8), skin);
  traps.scale.set(1.7, 0.34, 0.78);
  traps.position.y = H * 0.222;
  traps.castShadow = false;
  traps.visible = false;
  hips.add(traps);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(H * 0.03, 12, 8), skin);
  jaw.scale.set(1.05, 0.62, 0.88);
  jaw.position.set(0, H * 0.286, H * 0.01);
  jaw.castShadow = false;
  jaw.visible = false;
  hips.add(jaw);
  const headR = H * 0.078;
  const tune = faceTune(player.id);
  const head = new THREE.Mesh(sculptHead(headR), faceSkin);
  head.position.y = H * 0.332;
  head.scale.set(1, 1, 1);
  head.castShadow = true;
  head.userData.face = true;
  head.userData.faceMap = faceMap;
  hips.add(head);

  // Features follow the head, so the face stays human in a close view.
  const face = new THREE.Group();
  face.position.copy(head.position);
  face.scale.copy(head.scale);
  face.userData.skip = true;
  hips.add(face);
  // The painted face carries the eyes and mouth. Modeled beads on top of that read as a second mask.
  const earL = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.15, 14, 10), skin);
  const earR = earL.clone();
  earL.position.set(-headR * 0.9, -headR * 0.02, -headR * 0.02);
  earR.position.set(headR * 0.9, -headR * 0.02, -headR * 0.02);
  earL.scale.set(0.42, 1.35, 0.78);
  earR.scale.set(0.42, 1.35, 0.78);
  earL.rotation.z = 0.22;
  earR.rotation.z = -0.22;
  const earHoleL = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.07, 8, 6), new THREE.MeshLambertMaterial({ color: new THREE.Color(skinFor(player)).offsetHSL(0, 0.02, -0.12) }));
  const earHoleR = earHoleL.clone();
  earHoleL.scale.set(0.45, 0.7, 0.35);
  earHoleR.scale.set(0.45, 0.7, 0.35);
  earHoleL.position.set(-headR * 0.92, -headR * 0.02, headR * 0.01);
  earHoleR.position.set(headR * 0.92, -headR * 0.02, headR * 0.01);
  face.add(earL, earR, earHoleL, earHoleR);
  // A sculpted nose gives the face depth. A painted smear on a ball still reads as a doll.
  const nose = sculptNose(headR, skin);
  nose.position.set(0, -headR * 0.02, headR * 0.78);
  nose.scale.set(0.82, 0.9, 0.78);
  face.add(nose);
  addHair(hips, player, headR, H);

  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * H * 0.108, H * 0.2, 0);
    const armName = side < 0 ? "L" : "R";
    const sleeveSide = gearSide(player.id, "sleeve");
    // A sleeve and a wristband stay on opposite arms.
    const wristSide = gear.sleeve && gear.wrist
      ? (sleeveSide === "L" ? "R" : "L")
      : gearSide(player.id, "wrist");
    const wearSleeve = Boolean(gear.sleeve) && sleeveSide === armName;
    const wearWrist = Boolean(gear.wrist) && wristSide === armName;
    // Shoulder and elbow stay the same thickness as the arm, so the joint does not read as a ball.
    const sleeve = new THREE.Mesh(new THREE.SphereGeometry(H * 0.028, 12, 8), jerseyMat);
    sleeve.scale.set(1.05, 0.55, 0.9);
    sleeve.position.set(side * H * 0.0, -H * 0.012, 0);
    sleeve.castShadow = true;
    // The ball at the shoulder is the mannequin joint. The jersey yoke covers the arm where it meets the shirt.
    sleeve.visible = false;
    const upper = limb(H * 0.025, H * 0.162, skin);
    upper.position.y = -H * 0.1;
    // A short sleeve covers the shoulder where the arm meets the shirt.
    // The sleeve is plain cloth. The number belongs on the chest, not wrapped around the arm.
    const jerseySleeve = limb(H * 0.04, H * 0.1, jerseyMat);
    jerseySleeve.position.set(side * -H * 0.004, -H * 0.02, 0);
    // A basketball jersey is a tank. A short sleeve reads as a street shirt.
    jerseySleeve.visible = Boolean(wearSleeve);
    const delt = new THREE.Mesh(new THREE.SphereGeometry(H * 0.026, 14, 10), skin);
    delt.scale.set(1.02, 0.7, 0.82);
    delt.position.set(side * -H * 0.012, -H * 0.004, 0);
    delt.castShadow = true;
    const elbow = new THREE.Group();
    elbow.position.y = -H * 0.168;
    const forearm = limb(H * 0.022, H * 0.146, skin, false);
    forearm.position.y = -H * 0.08;
    // A narrow wrist joins the forearm to the hand. A ball at the wrist reads as a doll joint.
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.013, H * 0.015, H * 0.036, 14), skin);
    wrist.position.y = -H * 0.152;
    wrist.castShadow = true;
    if (wearSleeve) {
      const armSleeve = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.03, H * 0.026, H * 0.12, 12), gearMat);
      armSleeve.position.y = -H * 0.07;
      armSleeve.castShadow = true;
      armSleeve.userData.gear = "sleeve";
      elbow.add(armSleeve);
    }
    if (wearWrist) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(H * 0.027, H * 0.0055, 6, 12), gearMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = -H * 0.132;
      band.userData.gear = "wrist";
      elbow.add(band);
    }
    const hand = makeHand(skin, side, H, skinTone);
    hand.scale.setScalar(1.04);
    hand.position.y = -H * 0.168;
    // Palms face the front of the body. A hard turn shows the thin edge and reads as a paddle.
    hand.rotation.y = side * 0.1;
    hand.rotation.x = 0.06;
    hand.rotation.z = side * 0.02;
    elbow.add(forearm, wrist, hand);
    shoulder.add(sleeve, delt, upper, jerseySleeve, elbow);
    shoulder.userData.hand = hand;
    shoulder.rotation.z = side * 0.03;
    // Face, nose, and toes point toward +Z. Positive rotation.x swings a hanging
    // limb toward -Z, so the rest pose stays near zero and the elbow bends the other way.
    shoulder.rotation.x = -0.04;
    shoulder.userData.elbow = elbow;
    return shoulder;
  }

  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * H * 0.048, -H * 0.01, 0);
    const thighLen = H * 0.255;
    // Each short hangs outside the thigh and ends around the knee. A short tube reads as underwear.
    const shortLen = H * (0.268 + ((player.num || 0) % 3) * 0.003);
    const shortLeg = new THREE.Mesh(sculptShortLeg(H, shortLen, side), shortsMat);
    // The cloth starts at the waist and ends around the knee.
    shortLeg.position.set(side * H * 0.004, H * 0.042 - shortLen * 0.5, 0);
    shortLeg.castShadow = true;
    const stripeW = H * (0.0032 + ((player.num || 0) % 4) * 0.001);
    // A thin stripe follows the outer seam. A thick box reads as a hard corner on the shorts.
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(stripeW, stripeW * 0.85, shortLen * 0.58, 8), trimMat);
    stripe.scale.set(1, 1, 0.35);
    stripe.position.set(side * H * 0.058, shortLeg.position.y - H * 0.018, 0);
    if ((player.num || 0) % 2 === 0) {
      const second = stripe.clone();
      second.position.x = side * H * 0.05;
      hip.add(second);
    }
    stripe.castShadow = false;
    // Shorts follow the thigh so a seated leg stays covered instead of showing an open tube.
    hip.add(shortLeg, stripe);
    // The thigh stays inside the shorts. A thicker leg breaks through and reads as bare skin.
    const thigh = limb(H * 0.03, thighLen, skin);
    thigh.scale.set(0.92, 1, 0.88);
    thigh.position.y = -thighLen * 0.5;
    const knee = new THREE.Group();
    knee.position.y = -thighLen;
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(H * 0.03, 8, 6), skin);
    kneeCap.scale.set(1.02, 0.62, 0.78);
    kneeCap.position.set(0, H * 0.004, H * 0.012);
    kneeCap.castShadow = false;
    knee.add(kneeCap);
    const shinLen = H * 0.228;
    const shin = limb(H * 0.022, shinLen * 0.72, skin);
    const calf = new THREE.Mesh(new THREE.SphereGeometry(H * 0.022, 10, 8), skin);
    calf.position.set(0, -shinLen * 0.26, -H * 0.012);
    calf.scale.set(0.86, 1.25, 0.72);
    calf.castShadow = false;
    shin.position.y = -shinLen * 0.34;
    // Cover the lower shin completely. A short sock sitting on the skin capsule z-fought into stripes.
    const sockH = H * (0.08 + ((player.num || 0) % 5) * 0.028);
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.026, H * 0.025, sockH, 14), sockMat);
    sock.position.y = -shinLen + sockH * 0.42;
    sock.castShadow = true;
    const shoe = sculptShoe(H, shoeMat, soleMat, shoeAccent);
    shoe.position.set(0, -shinLen - H * 0.012, H * 0.01);
    knee.add(shin, calf, sock, shoe);
    hip.add(thigh, knee);
    hip.userData.knee = knee;
    hip.userData.shoe = shoe;
    return hip;
  }

  const armL = makeArm(-1);
  const armR = makeArm(1);
  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  hips.add(armL, armR, legL, legR);
  if (clothLook.undershirt) {
    const undershirt = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.034, H * 0.038, H * 0.03, 14), new THREE.MeshLambertMaterial({ color: 0xf4f1ea, roughness: 0.7 }));
    undershirt.position.y = H * 0.236;
    hips.add(undershirt);
  }
  if (clothLook.headband) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.78, headR * 0.045, 8, 22), new THREE.MeshLambertMaterial({ color: team.colors.accent, roughness: 0.55 }));
    band.rotation.x = Math.PI / 2;
    band.scale.set(1.02, 1.08, 1);
    band.position.y = head.position.y + headR * 0.18;
    hips.add(band);
  }
  if (clothLook.tights) {
    for (const leg of [legL, legR]) {
      const tight = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.032, H * 0.028, H * 0.16, 12), tightMat);
      tight.position.y = -H * 0.3;
      leg.userData.knee.add(tight);
    }
  }
  if (clothLook.knee) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.026, H * 0.024, H * 0.07, 12), new THREE.MeshLambertMaterial({ color: 0x1c1c1c, roughness: 0.62 }));
    pad.position.y = H * 0.01;
    (player.num % 2 === 0 ? legL : legR).userData.knee.add(pad);
  }

  // Hip stripes were hard box corners beside the seat. The leg stripes stay on the cloth.
  const sideStripeL = new THREE.Mesh(new THREE.BoxGeometry(H * 0.006, H * 0.08, H * 0.004), trimMat);
  const sideStripeR = sideStripeL.clone();
  sideStripeL.position.set(-H * 0.07, -H * 0.07, 0);
  sideStripeR.position.set(H * 0.07, -H * 0.07, 0);
  sideStripeL.visible = false;
  sideStripeR.visible = false;
  hips.add(sideStripeL, sideStripeR);

  const blob = new THREE.Mesh(
    new THREE.CircleGeometry(H * 0.09, 12),
    new THREE.MeshBasicMaterial({ color: 0x1a120c, transparent: true, opacity: 0.28, depthWrite: false })
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.02;
  group.add(blob);

  group.userData = {
    player,
    team,
    heightFt: H,
    hipY,
    hips,
    armL,
    armR,
    handL: armL.userData.hand,
    handR: armR.userData.hand,
    legL,
    legR,
    pose: "idle",
    gait: Math.random() * Math.PI * 2,
    moveSpeed: 0,
    moveX: 0,
    moveZ: 0,
    tx: 0,
    tz: 0,
    jump: 0,
  };
  return group;
}

function makeBallBoy(zSign) {
  // Same body, face, and hair as the players. A ball boy is a person in a crew shirt, not a simpler figure.
  const crew = {
    id: zSign > 0 ? "crew-home" : "crew-away",
    name: "Crew",
    short: "Crew",
    jerseyFront: "",
    colors: { primary: "#e0b03a", secondary: "#1b2834", accent: "#c4922a", ink: "#1b2834" },
  };
  const person = {
    id: zSign > 0 ? "boy" : "boy-away",
    height: 1.7,
    skin: zSign > 0 ? 0xc68642 : 0x8d5524,
    hair: 0x1a120c,
    num: "",
    short: "",
    pos: "G",
  };
  const group = makePlayer(crew, person);
  group.traverse((node) => {
    if (node.isMesh && node.geometry?.type === "PlaneGeometry") node.visible = false;
  });
  // Park the ball boy on the far sideline, well outside the inbound lane.
  group.position.set(zSign * 22.2, 0, zSign * (BASELINE + 8.2));
  group.userData.tx = group.position.x;
  group.userData.tz = group.position.z;
  group.userData.homeX = group.position.x;
  group.userData.homeZ = group.position.z;
  group.userData.heightFt = person.height * 3.28084;
  return group;
}

function strut(from, to, radius, material) {
  const dir = new THREE.Vector3().subVectors(to, from);
  const len = Math.max(0.2, dir.length());
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 8), material);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  return mesh;
}

function placeCord(mesh, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dz = b.z - a.z;
  const len = Math.max(0.001, Math.hypot(dx, dy, dz));
  mesh.scale.set(1, len, 1);
  mesh.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
}

function netDepth(y) {
  return THREE.MathUtils.clamp((-y - 0.06) / 1.89, 0, 1);
}

function deformNetPoint(base, energy, age, out) {
  const depth = netDepth(base.y);
  const radial = Math.hypot(base.x, base.z) || 1;
  const ripple = Math.sin(age * 24 - depth * 2.1);
  const second = Math.sin(age * 31 - depth * 3.6);
  const firstPull = Math.exp(-age * 4.2);
  const outward = 1 + energy * depth * (0.1 * firstPull + 0.045 * ripple + 0.018 * second);
  const sideways = energy * depth * 0.028 * Math.sin(age * 17 - depth * 1.4);
  const drop = -energy * depth * (0.3 * firstPull + 0.055 * (1 + ripple) * 0.5);
  out.set(
    base.x * outward + (-base.z / radial) * sideways,
    base.y + drop,
    base.z * outward + (base.x / radial) * sideways
  );
  return out;
}

function setNetDeformed(netPivot, energy, age) {
  if (!netPivot?.userData?.cords) return;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  for (const strand of netPivot.userData.cords) {
    deformNetPoint(strand.userData.baseA, energy, age, a);
    deformNetPoint(strand.userData.baseB, energy, age, b);
    placeCord(strand, a, b);
  }
  const ring = netPivot.userData.ring;
  if (ring) {
    const ripple = Math.sin(age * 24 - 2.1);
    const firstPull = Math.exp(-age * 4.2);
    const wide = 1 + energy * (0.1 * firstPull + 0.045 * ripple);
    ring.scale.set(wide, wide, 1);
    ring.position.y = ring.userData.baseY - energy * (0.3 * firstPull + 0.055 * (1 + ripple) * 0.5);
  }
}

function resetNet(netPivot) {
  if (!netPivot?.userData?.cords) return;
  netPivot.rotation.set(0, 0, 0);
  netPivot.scale.set(1, 1, 1);
  for (const strand of netPivot.userData.cords) placeCord(strand, strand.userData.baseA, strand.userData.baseB);
  const ring = netPivot.userData.ring;
  if (ring) {
    ring.position.y = ring.userData.baseY;
    ring.scale.set(1, 1, 1);
    ring.rotation.x = Math.PI / 2;
  }
}

function makeHoop(zSign) {
  const g = new THREE.Group();
  const steel = new THREE.MeshLambertMaterial({ color: 0xb7c0c8, metalness: 0.72, roughness: 0.28 });
  const darkSteel = new THREE.MeshLambertMaterial({ color: 0x5d6872, metalness: 0.64, roughness: 0.32 });
  const padMat = new THREE.MeshLambertMaterial({ color: 0x1a3f6e, roughness: 0.62 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xd7e7f2,
    transparent: true,
    opacity: 0.34,
    roughness: 0.04,
    metalness: 0.08,
    transmission: 0.55,
    thickness: 0.2,
    depthWrite: false,
  });
  const frameMat = new THREE.MeshLambertMaterial({ color: 0xf8fbff, roughness: 0.28, metalness: 0.08 });
  const squareMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xff5a10,
    emissive: 0xff4208,
    emissiveIntensity: 0.18,
    metalness: 0.78,
    roughness: 0.28,
  });
  const netMat = new THREE.MeshLambertMaterial({ color: 0xfffdf8, roughness: 0.55, emissive: 0xf4efe4, emissiveIntensity: 0.12 });

  const stanchionZ = zSign * (BASELINE + 4.6);
  const boardZ = zSign * (BASELINE - 4);
  const rimZ = zSign * HOOP_Z;
  const armY = 12.15;
  const armEndZ = boardZ + zSign * 0.12;

  const base = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.85, 6.5), padMat);
  base.position.set(0, 1.22, stanchionZ);
  base.castShadow = true;
  base.receiveShadow = true;
  const baseCap = new THREE.Mesh(new THREE.BoxGeometry(7.95, 0.34, 6.85), new THREE.MeshLambertMaterial({ color: 0x0e2748, roughness: 0.7 }));
  baseCap.position.set(0, 2.68, stanchionZ);
  const baseSkirt = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.22, 6.7), new THREE.MeshLambertMaterial({ color: 0xc8102e, roughness: 0.55 }));
  baseSkirt.position.set(0, 0.14, stanchionZ);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.86, 13.6, 20), steel);
  pole.position.set(0, 7.25, stanchionZ);
  pole.castShadow = true;
  const padSleeve = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.2, 7.1, 18), padMat);
  padSleeve.position.set(0, 3.75, stanchionZ);
  const shotClock = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.45, 0.36), new THREE.MeshLambertMaterial({ color: 0x111418, roughness: 0.4 }));
  shotClock.position.set(0, 8.7, stanchionZ - zSign * 0.92);
  const shotFace = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.02, 0.08), new THREE.MeshBasicMaterial({ color: 0xff3b1f }));
  shotFace.position.set(0, 8.7, stanchionZ - zSign * 1.12);
  padSleeve.castShadow = true;
  const sleeveBand = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.18, 16), new THREE.MeshLambertMaterial({ color: 0xf2f4f6, roughness: 0.45 }));
  sleeveBand.position.set(0, 6.35, stanchionZ);

  const armLen = Math.abs(stanchionZ - armEndZ);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.82, armLen), steel);
  arm.position.set(0, armY, (stanchionZ + armEndZ) / 2);
  arm.castShadow = true;
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, armLen * 0.94), darkSteel);
  const armR = armL.clone();
  armL.position.set(-0.52, armY - 0.12, (stanchionZ + armEndZ) / 2);
  armR.position.set(0.52, armY - 0.12, (stanchionZ + armEndZ) / 2);

  const brace = strut(
    new THREE.Vector3(0, 6.6, stanchionZ),
    new THREE.Vector3(0, armY - 0.05, boardZ + zSign * 1.6),
    0.11,
    darkSteel
  );
  const braceL = strut(
    new THREE.Vector3(-0.7, 7.6, stanchionZ),
    new THREE.Vector3(-1.9, 11.55, boardZ + zSign * 0.18),
    0.07,
    darkSteel
  );
  const braceR = strut(
    new THREE.Vector3(0.7, 7.6, stanchionZ),
    new THREE.Vector3(1.9, 11.55, boardZ + zSign * 0.18),
    0.07,
    darkSteel
  );
  const braceLowL = strut(
    new THREE.Vector3(-0.62, 5.4, stanchionZ),
    new THREE.Vector3(-1.15, 11.2, boardZ + zSign * 0.55),
    0.055,
    steel
  );
  const braceLowR = strut(
    new THREE.Vector3(0.62, 5.4, stanchionZ),
    new THREE.Vector3(1.15, 11.2, boardZ + zSign * 0.55),
    0.055,
    steel
  );

  const hanger = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 0.16), steel);
  hanger.position.set(0, 12.12, boardZ + zSign * 0.22);
  hanger.castShadow = true;
  const hangerDropL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.7, 0.12), steel);
  const hangerDropR = hangerDropL.clone();
  hangerDropL.position.set(-1.2, 11.28, boardZ + zSign * 0.22);
  hangerDropR.position.set(1.2, 11.28, boardZ + zSign * 0.22);
  // A rear yoke holds the glass. A thin line behind the board disappears in the broadcast view.
  const rearYoke = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.14), darkSteel);
  rearYoke.position.set(0, 11.55, boardZ + zSign * 0.42);
  const rearDrop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 0.14), darkSteel);
  rearDrop.position.set(0, 10.55, boardZ + zSign * 0.42);

  const board = new THREE.Mesh(new THREE.BoxGeometry(6, 3.5, 0.08), glass);
  board.position.set(0, 10.5, boardZ);

  const frameDepth = 0.16;
  const frameParts = [
    [6.22, 0.14, frameDepth, 0, 12.22, boardZ],
    [6.22, 0.14, frameDepth, 0, 8.78, boardZ],
    [0.14, 3.58, frameDepth, -3.04, 10.5, boardZ],
    [0.14, 3.58, frameDepth, 3.04, 10.5, boardZ],
  ];
  for (const [w, h, d, x, y, z] of frameParts) {
    const piece = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat);
    piece.position.set(x, y, z);
    piece.castShadow = true;
    g.add(piece);
  }

  const square = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.52, 0.025), squareMat);
  square.position.set(0, 9.72, boardZ - zSign * 0.05);
  const squareEdge = new THREE.Mesh(
    new THREE.BoxGeometry(2.18, 1.66, 0.02),
    new THREE.MeshBasicMaterial({ color: 0xff6a12 })
  );
  squareEdge.position.set(0, 9.72, boardZ - zSign * 0.035);

  const bottomPad = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.28, 0.28), padMat);
  bottomPad.position.set(0, 8.58, boardZ);

  // 18-inch rim. The tube stays thick enough to read, and thin enough to look like steel.
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.032, 20, 72), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 10, rimZ);
  rim.castShadow = true;
  const rimLip = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.022, 10, 48), rimMat);
  rimLip.rotation.x = Math.PI / 2;
  rimLip.position.set(0, 9.93, rimZ);
  g.add(rimLip);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 10), rimMat);
    hook.position.set(Math.cos(a) * 0.75, 9.93, rimZ + Math.sin(a) * 0.75);
    hook.rotation.x = Math.PI / 2;
    g.add(hook);
  }

  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.62), rimMat);
  neck.position.set(0, 10, (boardZ + rimZ) / 2 - zSign * 0.02);
  const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.28, 10), darkSteel);
  spring.rotation.x = Math.PI / 2;
  spring.position.set(0, 9.86, boardZ - zSign * 0.22);
  const sidePadL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.5, 0.16), padMat);
  const sidePadR = sidePadL.clone();
  sidePadL.position.set(-3.08, 10.5, boardZ);
  sidePadR.position.set(3.08, 10.5, boardZ);

  g.add(base, baseCap, baseSkirt, pole, padSleeve, sleeveBand, shotClock, shotFace, arm, armL, armR, brace, braceL, braceR, braceLowL, braceLowR, hanger, hangerDropL, hangerDropR, rearYoke, rearDrop, board, squareEdge, square, bottomPad, rim, neck, spring, sidePadL, sidePadR);

  // Diamond net in rim-centered coordinates. The top loops never leave the rim;
  // the lower cords carry the downward ripple when the ball passes through.
  const netPivot = new THREE.Group();
  netPivot.position.set(0, 10, rimZ);
  netPivot.userData.cords = [];
  const strands = 28;
  const addCord = (x1, y1, z1, x2, y2, z2) => {
    const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 1, 5), netMat);
    const a = new THREE.Vector3(x1, y1, z1);
    const b = new THREE.Vector3(x2, y2, z2);
    strand.userData.baseA = a;
    strand.userData.baseB = b;
    strand.castShadow = false;
    placeCord(strand, a, b);
    netPivot.add(strand);
    netPivot.userData.cords.push(strand);
  };
  for (let i = 0; i < strands; i++) {
    const a = (i / strands) * Math.PI * 2;
    const b = ((i + 1) / strands) * Math.PI * 2;
    const topR = 0.74;
    const midR = 0.58;
    const botR = 0.46;
    addCord(Math.cos(a) * topR, -0.06, Math.sin(a) * topR, Math.cos(a + 0.12) * midR, -0.82, Math.sin(a + 0.12) * midR);
    addCord(Math.cos(b) * topR, -0.06, Math.sin(b) * topR, Math.cos(a + 0.12) * midR, -0.82, Math.sin(a + 0.12) * midR);
    addCord(Math.cos(a + 0.12) * midR, -0.82, Math.sin(a + 0.12) * midR, Math.cos(a - 0.04) * botR, -1.95, Math.sin(a - 0.04) * botR);
  }
  const netRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.016, 8, 36), netMat);
  netRing.rotation.x = Math.PI / 2;
  netRing.position.set(0, -1.98, 0);
  netRing.userData.baseY = -1.98;
  netPivot.userData.ring = netRing;
  netPivot.add(netRing);
  g.add(netPivot);

  g.userData.rim = rim;
  g.userData.net = netPivot;
  g.userData.rimZ = rimZ;
  return g;
}

function lineMesh(w, d, color = 0xf7f1e4) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ color })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.03;
  return mesh;
}

function addSegment(scene, x1, z1, x2, z2, width = 0.16) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const mesh = lineMesh(width, len);
  mesh.position.set((x1 + x2) / 2, 0.03, (z1 + z2) / 2);
  mesh.rotation.z = -Math.atan2(dx, dz);
  scene.add(mesh);
}

const paintMeshes = [];

function paintCourt(scene) {
  paintMeshes.length = 0;
  const line = 0xf6f0e4;
  addSegment(scene, -COURT_W / 2, BASELINE, COURT_W / 2, BASELINE, 0.18);
  addSegment(scene, -COURT_W / 2, -BASELINE, COURT_W / 2, -BASELINE, 0.18);
  addSegment(scene, COURT_W / 2, -BASELINE, COURT_W / 2, BASELINE, 0.18);
  addSegment(scene, -COURT_W / 2, -BASELINE, -COURT_W / 2, BASELINE, 0.18);
  addSegment(scene, -COURT_W / 2, 0, COURT_W / 2, 0, 0.16);

  const circle = new THREE.Mesh(
    new THREE.RingGeometry(5.85, 6.08, 64),
    new THREE.MeshBasicMaterial({ color: line, side: THREE.DoubleSide })
  );
  circle.rotation.x = -Math.PI / 2;
  circle.position.y = 0.032;
  scene.add(circle);

  const centerDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.7, 24),
    new THREE.MeshBasicMaterial({ color: line })
  );
  centerDot.rotation.x = -Math.PI / 2;
  centerDot.position.y = 0.033;
  scene.add(centerDot);

  for (const zSign of [1, -1]) {
    const paint = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 19),
      new THREE.MeshPhysicalMaterial({
        color: zSign > 0 ? 0x8e2432 : 0x176866,
        roughness: 0.34,
        metalness: 0.02,
        clearcoat: 0.4,
        clearcoatRoughness: 0.22,
      })
    );
    paint.rotation.x = -Math.PI / 2;
    paint.position.set(0, 0.018, zSign * (BASELINE - 9.5));
    paint.receiveShadow = true;
    paint.userData.zSign = zSign;
    paintMeshes.push(paint);
    scene.add(paint);

    const laneL = -8;
    const laneR = 8;
    const ftZ = zSign * (BASELINE - 19);
    addSegment(scene, laneL, zSign * BASELINE, laneL, ftZ);
    addSegment(scene, laneR, zSign * BASELINE, laneR, ftZ);
    addSegment(scene, laneL, ftZ, laneR, ftZ, 0.22);
    // Lane hash marks, the marks an NBA free-throw lane actually has.
    for (const mark of [7, 8.5, 11.5, 14]) {
      const hz = zSign * (BASELINE - mark);
      addSegment(scene, laneL - 0.7, hz, laneL, hz, 0.12);
      addSegment(scene, laneR, hz, laneR + 0.7, hz, 0.12);
    }
    addSegment(scene, -3, zSign * (BASELINE - 19), 3, zSign * (BASELINE - 19), 0.16);
    // Coaches' boxes run from the baseline toward the near free-throw line.
    addSegment(scene, COURT_W / 2, zSign * BASELINE, COURT_W / 2, zSign * (BASELINE - 28), 0.1);
    addSegment(scene, -(COURT_W / 2), zSign * BASELINE, -(COURT_W / 2), zSign * (BASELINE - 28), 0.1);

    const ftArc = new THREE.Mesh(
      new THREE.RingGeometry(5.85, 6.08, 48, 1, 0, Math.PI),
      new THREE.MeshBasicMaterial({ color: line, side: THREE.DoubleSide })
    );
    ftArc.rotation.x = -Math.PI / 2;
    ftArc.rotation.z = zSign > 0 ? Math.PI : 0;
    ftArc.position.set(0, 0.034, ftZ);
    scene.add(ftArc);

    const restricted = new THREE.Mesh(
      new THREE.RingGeometry(3.9, 4.08, 32, 1, zSign > 0 ? Math.PI : 0, Math.PI),
      new THREE.MeshBasicMaterial({ color: line, side: THREE.DoubleSide })
    );
    restricted.rotation.x = -Math.PI / 2;
    restricted.position.set(0, 0.034, zSign * HOOP_Z);
    scene.add(restricted);

    // NBA three-point line: 22 ft corners, 23 ft 9 in arc from the basket.
    const cornerX = 22;
    const radius = 23.75;
    const dz = Math.sqrt(radius * radius - cornerX * cornerX);
    const meetZ = zSign * (HOOP_Z - dz);
    addSegment(scene, cornerX, zSign * BASELINE, cornerX, meetZ, 0.2);
    addSegment(scene, -cornerX, zSign * BASELINE, -cornerX, meetZ, 0.2);

    const start = Math.atan2(meetZ - zSign * HOOP_Z, cornerX);
    const end = Math.atan2(meetZ - zSign * HOOP_Z, -cornerX);
    let sweep = end - start;
    if (zSign > 0 && sweep > 0) sweep -= Math.PI * 2;
    if (zSign < 0 && sweep < 0) sweep += Math.PI * 2;
    const arc = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.1, radius + 0.1, 96, 1, start, sweep),
      new THREE.MeshBasicMaterial({ color: line, side: THREE.DoubleSide })
    );
    arc.rotation.x = Math.PI / 2;
    arc.position.set(0, 0.036, zSign * HOOP_Z);
    scene.add(arc);
  }
}

function logoTexture(draw) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  g.clearRect(0, 0, 512, 512);
  draw(g);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function addFloorLogo(scene, texture, x, z, size, yaw = 0) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = yaw;
  mesh.position.set(x, 0.028, z);
  scene.add(mesh);
  return mesh;
}

const floorMarks = [];

function paintLogos(scene, homeTeam, awayTeam) {
  for (const mark of floorMarks) scene.remove(mark);
  floorMarks.length = 0;
  const center = logoTexture((g) => {
    g.fillStyle = "#1b3d63";
    g.beginPath();
    g.arc(256, 256, 230, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#e4c36a";
    g.lineWidth = 16;
    g.stroke();
    g.fillStyle = "#f7f1e3";
    g.font = "700 92px sans-serif";
    g.textAlign = "center";
    g.fillText("ATF", 256, 230);
    g.fillStyle = "#e4c36a";
    g.font = "700 36px sans-serif";
    g.fillText("CROWN SERIES", 256, 300);
  });
  floorMarks.push(addFloorLogo(scene, center, 0, 0, 12));

  const teamMark = (team) => logoTexture((g) => {
    g.fillStyle = team.colors.primary;
    g.beginPath();
    g.arc(256, 256, 220, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = team.colors.accent;
    g.lineWidth = 18;
    g.stroke();
    g.fillStyle = team.colors.ink;
    g.textAlign = "center";
    g.font = "700 54px sans-serif";
    g.fillText(team.short, 256, 230);
    g.font = "700 42px sans-serif";
    g.fillText(team.jerseyFront || team.name, 256, 300);
  });
  if (homeTeam) floorMarks.push(addFloorLogo(scene, teamMark(homeTeam), 0, BASELINE - 9.5, 8.5));
  if (awayTeam) floorMarks.push(addFloorLogo(scene, teamMark(awayTeam), 0, -(BASELINE - 9.5), 8.5, Math.PI));
}

function crowdFaceTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#f0e2d6";
  g.fillRect(0, 0, 256, 128);
  // Sphere UVs put the front of the head at u=0.25 and the back at u=0.75.
  // A face painted in the middle of the canvas lands on the side of the skull.
  // The head is tinted per person, so this map stays light and the eyes are separate meshes.
  const paintFace = (cx) => {
    g.fillStyle = "rgba(70, 36, 24, 0.28)";
    g.beginPath();
    g.ellipse(cx - 16, 50, 12, 7, 0, 0, Math.PI * 2);
    g.ellipse(cx + 16, 50, 12, 7, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f4efe8";
    g.beginPath();
    g.ellipse(cx - 16, 52, 7.2, 4.2, 0, 0, Math.PI * 2);
    g.ellipse(cx + 16, 52, 7.2, 4.2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#2a1c14";
    g.beginPath();
    g.arc(cx - 15, 52, 2.4, 0, Math.PI * 2);
    g.arc(cx + 17, 52, 2.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(48, 26, 18, 0.7)";
    g.fillRect(cx - 24, 40, 16, 2.4);
    g.fillRect(cx + 8, 40, 16, 2.4);
    g.fillStyle = "rgba(120, 64, 46, 0.34)";
    g.beginPath();
    g.ellipse(cx, 68, 5, 9, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(148, 72, 56, 0.28)";
    g.beginPath();
    g.ellipse(cx - 18, 74, 9, 5.5, 0, 0, Math.PI * 2);
    g.ellipse(cx + 18, 74, 9, 5.5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(140, 70, 58, 0.72)";
    g.beginPath();
    g.ellipse(cx, 88, 10, 3.6, 0, 0, Math.PI * 2);
    g.fill();
  };
  paintFace(64);
  paintFace(192);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crowdHeadGeometry() {
  const geo = new THREE.SphereGeometry(0.118, 20, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ny = y / 0.118;
    const nx = x / 0.118;
    x *= 0.74;
    z *= 0.88;
    y *= 1.2;
    if (ny < -0.02) x *= 1 - Math.min(1, (-ny - 0.02) / 0.72) * 0.3;
    if (ny > 0.16 && ny < 0.42 && Math.abs(x) < 0.07 && z > 0) z += 0.018;
    if (z > 0 && ny > -0.22 && ny < 0.18 && Math.abs(x) < 0.03) z += 0.028;
    if (z > 0 && ny > -0.02 && ny < 0.12 && Math.abs(x) > 0.016 && Math.abs(x) < 0.06) z -= 0.02;
    if (ny < -0.42) y += 0.01;
    if (z < 0) z *= 0.9;
    // Ears break the ball outline. A smooth oval reads as a peg.
    if (Math.abs(nx) > 0.72 && ny > -0.15 && ny < 0.28) x += Math.sign(x) * 0.016;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function crowdHairGeometry() {
  const geo = new THREE.SphereGeometry(0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    x *= 0.86;
    z *= 0.92;
    const clump = Math.sin(x * 48 + z * 31) * 0.012 + Math.cos(y * 36 + x * 22) * 0.01;
    x += Math.sign(x || 1) * Math.abs(clump);
    y += Math.abs(clump) * 0.6;
    z += clump;
    // A hairline above the brow. A cap that covers the forehead reads as a helmet.
    if (z > 0.01 && y < 0.05) y += 0.055;
    if (z > 0.03) z *= 0.84;
    if (Math.abs(x) > 0.06 && y < 0.03) y -= 0.016;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function crowdBowlTexture() {
  const c = document.createElement("canvas");
  c.width = 4096;
  c.height = 1024;
  const g = c.getContext("2d");
  g.fillStyle = "#101820";
  g.fillRect(0, 0, 4096, 1024);
  const shirts = ["#9d2434", "#1d6f72", "#c4a15a", "#e7e1d6", "#2a4664", "#6d4a32", "#1b3d63", "#7a3048", "#f2efe6", "#2a2a2a", "#3d4a38", "#d8c7a2", "#8a3030", "#24506a", "#d9d3c7", "#4a2030", "#3a5a40", "#6a3a28"];
  const skins = ["#8d5524", "#c68642", "#e0ac69", "#f1c27d", "#6b3f24", "#4a2e1c", "#d7a574", "#a86b45", "#f0d2b4", "#5c3a28"];
  const hairs = ["#1a120c", "#3a2818", "#6a4a2c", "#111111", "#5a4030", "#8a6840", "#2a2018", "#c8b48a", "#4a3020"];
  const pants = ["#1c2430", "#2a3340", "#3a2a22", "#243044", "#1a1a1a", "#3a342c", "#2c3848"];
  const shadeSkin = (hex, amount) => {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amount));
    const gch = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount));
    const b = Math.max(0, Math.min(255, (n & 255) + amount));
    return `rgb(${r},${gch},${b})`;
  };
  // Packed spectators with faces, hair, clothes, and overlap. Flat stamps read as a banner.
  const drawFan = (x, y, scale, col, row) => {
    const shirt = shirts[(col * 5 + row * 3 + (col % 4)) % shirts.length];
    const skin = skins[(col * 3 + row * 2) % skins.length];
    const hair = hairs[(col + row * 3) % hairs.length];
    const lean = ((col * 3 + row) % 7) - 3;
    const headW = (16 + ((col * 5 + row) % 7)) * scale * 0.5;
    const headH = headW * 1.22;
    const standing = (col + row * 2) % 4 === 0;
    const cheer = (col * 2 + row) % 6 === 0;
    const turned = (col + row) % 3 === 0;
    const bodyTop = y + (standing ? 14 : 28) + ((col * 3) % 9);
    const shoulder = (24 + (col % 7)) * scale * 0.82;
    g.fillStyle = "rgba(4, 6, 10, 0.42)";
    g.beginPath();
    g.ellipse(x + 5, bodyTop + 86, shoulder * 0.9, 9, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = pants[(col + row) % pants.length];
    g.beginPath();
    g.moveTo(x - shoulder * 0.42, bodyTop + 50);
    g.lineTo(x - shoulder * 0.08, bodyTop + 50);
    g.lineTo(x - shoulder * 0.12, bodyTop + (standing ? 92 : 74));
    g.lineTo(x - shoulder * 0.46, bodyTop + (standing ? 92 : 74));
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(x + shoulder * 0.08, bodyTop + 50);
    g.lineTo(x + shoulder * 0.42, bodyTop + 50);
    g.lineTo(x + shoulder * 0.46, bodyTop + (standing ? 92 : 74));
    g.lineTo(x + shoulder * 0.12, bodyTop + (standing ? 92 : 74));
    g.closePath();
    g.fill();
    g.fillStyle = shirt;
    g.beginPath();
    g.moveTo(x - shoulder + lean, bodyTop + 18);
    g.quadraticCurveTo(x + lean, bodyTop - 8, x + shoulder + lean, bodyTop + 18);
    g.lineTo(x + shoulder * 0.72 + lean, bodyTop + 56);
    g.quadraticCurveTo(x + lean, bodyTop + 62, x - shoulder * 0.72 + lean, bodyTop + 56);
    g.closePath();
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.1)";
    g.beginPath();
    g.ellipse(x - shoulder * 0.18, bodyTop + 30, shoulder * 0.22, 16, 0.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(0,0,0,0.18)";
    g.beginPath();
    g.ellipse(x + shoulder * 0.22, bodyTop + 34, shoulder * 0.2, 15, -0.15, 0, Math.PI * 2);
    g.fill();
    const arm = (ax, ay, up) => {
      g.strokeStyle = shirt;
      g.lineWidth = 8 * scale * 0.55;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(ax, bodyTop + 20);
      g.quadraticCurveTo(ax + (ax < x ? -8 : 8), up ? bodyTop - 8 : bodyTop + 36, ax + (ax < x ? -4 : 4), up ? bodyTop - 28 : bodyTop + 52);
      g.stroke();
      g.fillStyle = skin;
      g.beginPath();
      g.ellipse(ax + (ax < x ? -4 : 4), up ? bodyTop - 32 : bodyTop + 56, 5.2 * scale * 0.45, 6.2 * scale * 0.45, 0, 0, Math.PI * 2);
      g.fill();
    };
    arm(x - shoulder - 2, bodyTop, cheer);
    arm(x + shoulder + 2, bodyTop, cheer && (col % 2 === 0));
    const faceX = x + lean * 0.35 + (turned ? 5 : 0);
    const faceY = bodyTop - 6;
    g.fillStyle = shadeSkin(skin, -22);
    g.fillRect(faceX - 4.5, faceY + 4, 9, 16);
    g.fillStyle = skin;
    g.beginPath();
    g.ellipse(faceX, faceY - headH * 0.38, headW * 0.92, headH, turned ? 0.12 : 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = shadeSkin(skin, -30);
    g.beginPath();
    g.ellipse(faceX - headW * 0.42, faceY - headH * 0.22, headW * 0.26, headH * 0.4, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = shadeSkin(skin, 18);
    g.beginPath();
    g.ellipse(faceX + headW * 0.1, faceY - headH * 0.52, headW * 0.32, headH * 0.2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = hair;
    const longHair = (col + row) % 4 === 0;
    g.beginPath();
    g.ellipse(faceX, faceY - headH * 0.7, headW * 1.02, headH * (longHair ? 0.72 : 0.48), 0, Math.PI * 0.95, longHair ? Math.PI * 2.1 : Math.PI * 1.95);
    g.fill();
    if ((col + row) % 5 === 0) {
      g.fillStyle = shirts[(col + 4) % shirts.length];
      g.beginPath();
      g.ellipse(faceX, faceY - headH * 0.78, headW * 1.05, headH * 0.26, 0, Math.PI, 0);
      g.fill();
      g.fillRect(faceX - headW * 0.72, faceY - headH * 0.78, headW * 1.44, headH * 0.14);
    }
    g.fillStyle = "rgba(36, 20, 14, 0.78)";
    g.fillRect(faceX - headW * 0.58, faceY - headH * 0.5, headW * 0.4, 2.4);
    g.fillRect(faceX + headW * 0.16, faceY - headH * 0.5, headW * 0.4, 2.4);
    g.fillStyle = "#efe8e0";
    g.beginPath();
    g.ellipse(faceX - headW * 0.3, faceY - headH * 0.38, headW * 0.16, headH * 0.08, 0, 0, Math.PI * 2);
    g.ellipse(faceX + headW * 0.3, faceY - headH * 0.38, headW * 0.16, headH * 0.08, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1a120e";
    g.beginPath();
    g.arc(faceX - headW * 0.28, faceY - headH * 0.38, headW * 0.07, 0, Math.PI * 2);
    g.arc(faceX + headW * 0.32, faceY - headH * 0.38, headW * 0.07, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = shadeSkin(skin, -34);
    g.beginPath();
    g.ellipse(faceX + (turned ? 2 : 0), faceY - headH * 0.2, headW * 0.09, headH * 0.13, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(128, 62, 50, 0.9)";
    g.beginPath();
    g.ellipse(faceX, faceY - headH * 0.06, headW * 0.22, headH * 0.06, 0, 0, Math.PI * 2);
    g.fill();
  };
  for (let row = 0; row < 12; row++) {
    const y = -48 + row * 88;
    const scale = 5.15 + (11 - row) * 0.12;
    g.fillStyle = row % 2 ? "#0e1620" : "#14202c";
    g.fillRect(0, y + 86, 4096, 8);
    const count = 22 + (row % 3) * 2;
    for (let col = 0; col < count; col++) {
      const jitter = ((row * 29 + col * 17) % 37) - 18;
      const x = 8 + col * (4096 / count) + jitter;
      drawFan(x, y, scale, col, row);
    }
    // A second offset row fills the gaps so the bowl reads as a packed crowd.
    for (let col = 0; col < count - 1; col++) {
      const x = 8 + (col + 0.5) * (4096 / count);
      drawFan(x, y + 28, scale * 0.82, col + 3, row + 4);
    }
  }
  // Soften the far rows so the bowl reads as a crowd, not a grid of stamps.
  const soft = document.createElement("canvas");
  soft.width = c.width;
  soft.height = c.height;
  soft.getContext("2d").drawImage(c, 0, 0);
  g.filter = "blur(0.35px)";
  g.drawImage(soft, 0, 0);
  g.filter = "none";
  // Arena light falls off toward the top of the bowl.
  const falloff = g.createLinearGradient(0, 0, 0, 1024);
  falloff.addColorStop(0, "rgba(8, 12, 18, 0.28)");
  falloff.addColorStop(0.45, "rgba(8, 12, 18, 0.04)");
  falloff.addColorStop(1, "rgba(8, 12, 18, 0.16)");
  g.fillStyle = falloff;
  g.fillRect(0, 0, 4096, 1024);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function spectatorAtlas() {
  const cols = 8;
  const rows = 4;
  const cell = 256;
  const c = document.createElement("canvas");
  c.width = cols * cell;
  c.height = rows * cell;
  const g = c.getContext("2d");
  g.clearRect(0, 0, c.width, c.height);
  const shirts = ["#9d2434", "#1d6f72", "#c4a15a", "#e7e1d6", "#2a4664", "#6d4a32", "#1b3d63", "#7a3048", "#f2efe6", "#2a2a2a", "#3d4a38", "#24506a"];
  const skins = ["#8d5524", "#c68642", "#e0ac69", "#f1c27d", "#6b3f24", "#4a2e1c", "#d7a574", "#a86b45", "#5c3a28"];
  const hairs = ["#1a120c", "#3a2818", "#6a4a2c", "#111111", "#5a4030", "#8a6840", "#2a2018", "#c8b48a"];
  const pants = ["#1c2430", "#2a3340", "#3a2a22", "#1a1a1a", "#243044"];
  const shade = (hex, amount) => {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amount));
    const gc = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount));
    const b = Math.max(0, Math.min(255, (n & 255) + amount));
    return `rgb(${r},${gc},${b})`;
  };
  for (let i = 0; i < cols * rows; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const ox = col * cell;
    const oy = row * cell;
    const shirt = shirts[i % shirts.length];
    const skin = skins[(i * 3) % skins.length];
    const hair = hairs[(i * 5) % hairs.length];
    const pant = pants[i % pants.length];
    const turn = ((i % 5) - 2) * 4;
    const longHair = i % 4 === 0;
    const cap = i % 6 === 0;
    const cheer = i % 3 === 0;
    g.save();
    g.beginPath();
    g.rect(ox + 4, oy + 4, cell - 8, cell - 8);
    g.clip();
    const x = ox + 128 + turn;
    // Legs and a torso with shoulders. A capsule stamp reads as a simple figure.
    g.fillStyle = pant;
    g.fillRect(x - 28, oy + 176, 22, 62);
    g.fillRect(x + 6, oy + 176, 22, 62);
    g.fillStyle = shirt;
    g.beginPath();
    g.moveTo(x - 46, oy + 118);
    g.quadraticCurveTo(x, oy + 96, x + 46, oy + 118);
    g.lineTo(x + 36, oy + 184);
    g.quadraticCurveTo(x, oy + 196, x - 36, oy + 184);
    g.closePath();
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.12)";
    g.beginPath();
    g.ellipse(x - 14, oy + 140, 16, 22, 0.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(0,0,0,0.16)";
    g.beginPath();
    g.ellipse(x + 18, oy + 148, 14, 20, -0.2, 0, Math.PI * 2);
    g.fill();
    const arm = (side, up) => {
      g.strokeStyle = shirt;
      g.lineWidth = 16;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x + side * 40, oy + 124);
      g.quadraticCurveTo(x + side * 58, up ? oy + 96 : oy + 150, x + side * 50, up ? oy + 72 : oy + 176);
      g.stroke();
      g.fillStyle = skin;
      g.beginPath();
      g.ellipse(x + side * 50, up ? oy + 66 : oy + 182, 9, 11, 0, 0, Math.PI * 2);
      g.fill();
    };
    arm(-1, cheer);
    arm(1, cheer && i % 2 === 0);
    g.fillStyle = shade(skin, -18);
    g.fillRect(x - 10, oy + 96, 20, 22);
    g.fillStyle = skin;
    g.beginPath();
    g.ellipse(x, oy + 78, 28, 34, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = shade(skin, -28);
    g.beginPath();
    g.ellipse(x - 16, oy + 84, 10, 16, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = shade(skin, 16);
    g.beginPath();
    g.ellipse(x + 4, oy + 64, 12, 8, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = hair;
    g.beginPath();
    g.ellipse(x, oy + 58, 30, longHair ? 28 : 18, 0, Math.PI, Math.PI * 2);
    g.fill();
    if (longHair) {
      g.beginPath();
      g.ellipse(x - 24, oy + 86, 8, 22, 0.2, 0, Math.PI * 2);
      g.ellipse(x + 24, oy + 86, 8, 22, -0.2, 0, Math.PI * 2);
      g.fill();
    }
    if (cap) {
      g.fillStyle = shirts[(i + 3) % shirts.length];
      g.beginPath();
      g.ellipse(x, oy + 54, 32, 12, 0, Math.PI, 0);
      g.fill();
      g.fillRect(x - 30, oy + 52, 60, 8);
    }
    g.fillStyle = "rgba(28, 16, 12, 0.85)";
    g.fillRect(x - 18, oy + 70, 12, 2.2);
    g.fillRect(x + 6, oy + 70, 12, 2.2);
    g.fillStyle = "#f4efe8";
    g.beginPath();
    g.ellipse(x - 11, oy + 78, 6.2, 3.6, 0, 0, Math.PI * 2);
    g.ellipse(x + 12, oy + 78, 6.2, 3.6, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1a120e";
    g.beginPath();
    g.arc(x - 10, oy + 78, 2.2, 0, Math.PI * 2);
    g.arc(x + 13, oy + 78, 2.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = shade(skin, -30);
    g.beginPath();
    g.ellipse(x + 1, oy + 88, 3.4, 6, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(140, 68, 56, 0.9)";
    g.beginPath();
    g.ellipse(x, oy + 98, 8, 3.2, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return { tex, cols, rows };
}

function spectatorPlane(atlas, index) {
  const geo = new THREE.PlaneGeometry(2.15, 5.3);
  const col = index % atlas.cols;
  const row = Math.floor(index / atlas.cols) % atlas.rows;
  const u0 = col / atlas.cols;
  const v0 = 1 - (row + 1) / atlas.rows;
  const u1 = (col + 1) / atlas.cols;
  const v1 = 1 - row / atlas.rows;
  const uv = geo.attributes.uv;
  uv.setXY(0, u0, v1);
  uv.setXY(1, u1, v1);
  uv.setXY(2, u0, v0);
  uv.setXY(3, u1, v0);
  uv.needsUpdate = true;
  return geo;
}

function buildCrowd(scene) {
  const seats = [];
  const addSeat = (x, y, z, yaw, row, col) => {
    if ((col * 3 + row) % 17 === 0) return;
    // Courtside chairs stay on the floor. A raised stand row is not courtside.
    const jitterX = (((col * 17 + row * 9) % 11) - 5) * 0.08;
    const jitterZ = (((col * 5 + row * 13) % 11) - 5) * 0.12;
    seats.push([x + jitterX, y, z + jitterZ, yaw + (((col + row) % 5) - 2) * 0.04, row, col]);
  };
  // Only courtside. No stands rows, no upper bowl, and no painted crowd.
  const courtsideY = 0.62;
  for (let i = 0; i < 34; i++) {
    const z = -40 + i * 2.4;
    // Leave the scorer's table clear on the camera sideline.
    if (Math.abs(z) > 8.2) addSeat(COURT_W / 2 + 3.7, courtsideY, z, -Math.PI / 2, 0, i);
    // Leave the team benches clear on the far sideline.
    const onBench = (z > -24.5 && z < -7.5) || (z > 7.5 && z < 24.5);
    if (!onBench) addSeat(-(COURT_W / 2 + 3.7), courtsideY, z, Math.PI / 2, 0, i + 4);
  }
  const torsoGeo = new THREE.CylinderGeometry(0.2, 0.17, 0.7, 16, 4);
  const shoulderGeo = new THREE.SphereGeometry(0.12, 12, 8);
  const headGeo = crowdHeadGeometry();
  const armGeo = new THREE.CapsuleGeometry(0.038, 0.34, 4, 8);
  const legGeo = new THREE.CapsuleGeometry(0.052, 0.34, 4, 8);
  const hairGeo = crowdHairGeometry();
  const eyeGeo = new THREE.SphereGeometry(0.026, 8, 6);
  const pupilGeo = new THREE.SphereGeometry(0.012, 6, 4);
  const mouthGeo = new THREE.SphereGeometry(0.022, 6, 4);
  const handGeo = new THREE.SphereGeometry(0.032, 8, 6);
  const capGeo = new THREE.SphereGeometry(0.16, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.48);
  const seatGeo = new THREE.BoxGeometry(0.78, 0.7, 0.1);
  const neckGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.1, 8);
  const cloth = new THREE.MeshLambertMaterial({ roughness: 0.74 });
  const skinMat = new THREE.MeshLambertMaterial({ map: crowdFaceTexture(), roughness: 0.62 });
  const neckMat = new THREE.MeshLambertMaterial({ color: 0xffffff, roughness: 0.62 });
  const hairMat = new THREE.MeshLambertMaterial({ roughness: 0.8 });
  const seatMat = new THREE.MeshLambertMaterial({ color: 0x2c4660, roughness: 0.78 });
  const torsos = new THREE.InstancedMesh(torsoGeo, cloth, seats.length);
  const shoulders = new THREE.InstancedMesh(shoulderGeo, cloth, seats.length);
  const heads = new THREE.InstancedMesh(headGeo, skinMat, seats.length);
  const arms = new THREE.InstancedMesh(armGeo, cloth, seats.length);
  const armsR = new THREE.InstancedMesh(armGeo, cloth, seats.length);
  const legs = new THREE.InstancedMesh(legGeo, cloth, seats.length);
  const legsR = new THREE.InstancedMesh(legGeo, cloth, seats.length);
  const hairs = new THREE.InstancedMesh(hairGeo, hairMat, seats.length);
  const caps = new THREE.InstancedMesh(capGeo, cloth, seats.length);
  const necks = new THREE.InstancedMesh(neckGeo, neckMat, seats.length);
  const backs = new THREE.InstancedMesh(seatGeo, seatMat, seats.length);
  const eyeWhite = new THREE.MeshLambertMaterial({ color: 0xf4efe8, roughness: 0.45 });
  const eyeDark = new THREE.MeshLambertMaterial({ color: 0x1a120c, roughness: 0.4 });
  const mouthMat = new THREE.MeshLambertMaterial({ color: 0x7a4038, roughness: 0.55 });
  const eyes = new THREE.InstancedMesh(eyeGeo, eyeWhite, seats.length * 2);
  const pupils = new THREE.InstancedMesh(pupilGeo, eyeDark, seats.length * 2);
  const mouths = new THREE.InstancedMesh(mouthGeo, mouthMat, seats.length);
  const hands = new THREE.InstancedMesh(handGeo, neckMat, seats.length * 2);
  const dummy = new THREE.Object3D();
  const shirts = [0xc43b45, 0x2f8f96, 0xe0c06a, 0xf4efe4, 0x3d6ea5, 0xc47a45, 0x4d7eb8, 0x6f9a62, 0xd46a88, 0xf0d7a2, 0xfff8ee, 0x3a3a3a];
  const skins = [0xf0d2b4, 0xe0b48a, 0xc68642, 0x8d5524, 0x6b3f24, 0x4a2e1c, 0xd7a574];
  const hairsColors = [0x1a120c, 0x3a2818, 0x6a4a2c, 0x2a2018, 0x8a6840, 0x111111, 0x5a4030];
  seats.forEach((seat, i) => {
    const lean = ((seat[4] * 3 + seat[5]) % 5) * 0.03;
    const shirt = new THREE.Color(shirts[(seat[4] * 7 + seat[5] * 3) % shirts.length]);
    dummy.position.set(seat[0], seat[1] + 0.08, seat[2] - Math.cos(seat[3]) * 0.28);
    dummy.rotation.set(0, seat[3], 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    backs.setMatrixAt(i, dummy.matrix);
    dummy.position.set(seat[0], seat[1] + 0.68, seat[2]);
    dummy.rotation.set(lean, seat[3], 0);
    const build = (1.16 + ((seat[4] * 5 + seat[5] * 3) % 13) * 0.015) * 1.72;
    dummy.scale.set(build * (0.82 + (i % 7) * 0.05), build * (0.9 + (i % 9) * 0.04), build * (0.78 + (i % 6) * 0.05));
    dummy.updateMatrix();
    torsos.setMatrixAt(i, dummy.matrix);
    torsos.setColorAt(i, shirt);
    dummy.position.y = seat[1] + 0.94;
    dummy.scale.set(1.85 * build, 0.42 * build, 0.86 * build);
    dummy.updateMatrix();
    shoulders.setMatrixAt(i, dummy.matrix);
    shoulders.setColorAt(i, shirt);
    dummy.position.y = seat[1] + 1.08 * build;
    dummy.scale.set(build, build, build);
    dummy.updateMatrix();
    necks.setMatrixAt(i, dummy.matrix);
    necks.setColorAt(i, new THREE.Color(skins[(seat[5] * 5 + seat[4]) % skins.length]));
    dummy.position.y = seat[1] + 1.22 * build;
    dummy.scale.set((0.86 + (i % 5) * 0.04) * build, (1.12 + (i % 4) * 0.05) * build, (0.82 + (i % 3) * 0.04) * build);
    dummy.updateMatrix();
    heads.setMatrixAt(i, dummy.matrix);
    const skinTone = new THREE.Color(skins[(seat[5] * 5 + seat[4]) % skins.length]);
    heads.setColorAt(i, skinTone);
    const longHair = (seat[4] + seat[5]) % 4 === 0;
    dummy.position.y = seat[1] + (longHair ? 1.26 : 1.3) * build;
    dummy.scale.set((longHair ? 1.08 : 0.9) * build, (longHair ? 1.12 : 0.62) * build, (longHair ? 1.06 : 0.88) * build);
    dummy.updateMatrix();
    hairs.setMatrixAt(i, dummy.matrix);
    hairs.setColorAt(i, new THREE.Color(hairsColors[(seat[4] + seat[5] * 2) % hairsColors.length]));
    const faceYaw = seat[3];
    const faceX = Math.sin(faceYaw);
    const faceZ = Math.cos(faceYaw);
    for (const eyeSide of [-1, 1]) {
      const eyeIndex = i * 2 + (eyeSide < 0 ? 0 : 1);
      dummy.position.set(
        seat[0] + faceX * 0.11 * build + Math.cos(faceYaw) * eyeSide * 0.045 * build,
        seat[1] + 1.24 * build,
        seat[2] + faceZ * 0.11 * build - Math.sin(faceYaw) * eyeSide * 0.045 * build
      );
      dummy.rotation.set(0, faceYaw, 0);
      dummy.scale.set(build * 0.85, build * 0.62, build * 0.62);
      dummy.updateMatrix();
      eyes.setMatrixAt(eyeIndex, dummy.matrix);
      dummy.position.x += faceX * 0.012 * build;
      dummy.position.z += faceZ * 0.012 * build;
      dummy.scale.set(build, build, build);
      dummy.updateMatrix();
      pupils.setMatrixAt(eyeIndex, dummy.matrix);
    }
    dummy.position.set(seat[0] + faceX * 0.12 * build, seat[1] + 1.14 * build, seat[2] + faceZ * 0.12 * build);
    dummy.rotation.set(0, faceYaw, 0);
    dummy.scale.set(build * 1.3, build * 0.45, build * 0.5);
    dummy.updateMatrix();
    mouths.setMatrixAt(i, dummy.matrix);
    const capped = (seat[4] + seat[5] * 3) % 6 === 0;
    dummy.position.y = seat[1] + (capped ? 1.34 : -4) * build;
    dummy.scale.set(capped ? 1.02 * build : 0.001, capped ? 0.7 * build : 0.001, capped ? 1.02 * build : 0.001);
    dummy.updateMatrix();
    caps.setMatrixAt(i, dummy.matrix);
    caps.setColorAt(i, new THREE.Color(shirts[(seat[5] + seat[4] * 2) % shirts.length]));
    const side = Math.sin(seat[3]);
    const fwd = Math.cos(seat[3]);
    const cheer = (seat[4] + seat[5]) % 5 === 0;
    const fold = (seat[4] * 2 + seat[5]) % 4 === 0;
    dummy.position.set(seat[0] + side * 0.3, seat[1] + (cheer ? 0.92 : fold ? 0.62 : 0.7), seat[2] + fwd * 0.3);
    dummy.rotation.set(cheer ? -2.2 : fold ? -1.35 : -0.55 - (i % 4) * 0.08, seat[3], cheer ? 0.12 : fold ? 0.55 : 0.22);
    dummy.scale.set(build, build * (0.92 + (i % 3) * 0.06), build);
    dummy.updateMatrix();
    arms.setMatrixAt(i, dummy.matrix);
    arms.setColorAt(i, shirt);
    dummy.position.set(seat[0] - side * 0.3, seat[1] + (cheer ? 0.9 : fold ? 0.6 : 0.7), seat[2] - fwd * 0.3);
    dummy.rotation.set(cheer ? -2.05 : fold ? -1.2 : -0.42 - (i % 5) * 0.06, seat[3], cheer ? -0.1 : fold ? -0.5 : -0.2);
    dummy.updateMatrix();
    armsR.setMatrixAt(i, dummy.matrix);
    armsR.setColorAt(i, shirt);
    const handTone = new THREE.Color(skins[(seat[5] * 5 + seat[4]) % skins.length]);
    dummy.position.set(seat[0] + side * 0.34, seat[1] + (cheer ? 1.18 : fold ? 0.48 : 0.52), seat[2] + fwd * 0.34);
    dummy.rotation.set(0, seat[3], 0);
    dummy.scale.set(build, build * 1.15, build * 0.7);
    dummy.updateMatrix();
    hands.setMatrixAt(i * 2, dummy.matrix);
    hands.setColorAt(i * 2, handTone);
    dummy.position.set(seat[0] - side * 0.34, seat[1] + (cheer ? 1.16 : fold ? 0.46 : 0.52), seat[2] - fwd * 0.34);
    dummy.updateMatrix();
    hands.setMatrixAt(i * 2 + 1, dummy.matrix);
    hands.setColorAt(i * 2 + 1, handTone);
    dummy.position.set(seat[0] + side * 0.1, seat[1] + 0.28, seat[2] + fwd * 0.12);
    dummy.rotation.set(-1.15, seat[3], 0.08);
    dummy.updateMatrix();
    legs.setMatrixAt(i, dummy.matrix);
    const pants = new THREE.Color([0x1c2430, 0x2a3340, 0x3a2a22, 0x243044, 0x1a1a1a][(seat[4] + seat[5]) % 5]);
    legs.setColorAt(i, pants);
    dummy.position.set(seat[0] - side * 0.1, seat[1] + 0.28, seat[2] - fwd * 0.12);
    dummy.rotation.set(-1.15, seat[3], -0.08);
    dummy.updateMatrix();
    legsR.setMatrixAt(i, dummy.matrix);
    legsR.setColorAt(i, pants);
  });
  for (const mesh of [torsos, shoulders, heads, arms, armsR, legs, legsR, hairs, caps, necks, backs, eyes, pupils, mouths, hands]) {
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = false;
    scene.add(mesh);
  }
  return { torsos, shoulders, heads, arms, armsR, legs, legsR, hairs, caps, necks, backs, eyes, pupils, mouths, seats };
}

function buildBenches(scene) {
  const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a2a, roughness: 0.62 });
  const pad = new THREE.MeshLambertMaterial({ color: 0x1b3d63, roughness: 0.55 });
  const seats = { home: [], away: [] };
  const place = (side, z0) => {
    const x = -(COURT_W / 2 + 7.2);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 16), wood);
    bench.position.set(x, 1.15, z0);
    bench.castShadow = true;
    bench.receiveShadow = true;
    scene.add(bench);
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.1, 15.4), pad);
    cushion.position.set(x, 1.28, z0);
    scene.add(cushion);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 16), wood);
    back.position.set(x - 0.7, 1.7, z0);
    scene.add(back);
    for (let i = 0; i < 4; i++) seats[side].push({ x: x + 0.15, z: z0 - 5.4 + i * 3.4 });
  };
  place("home", -16);
  place("away", 16);
  return seats;
}

function buildArena(scene) {
  const railMat = new THREE.MeshLambertMaterial({ color: 0xc4a15a, roughness: 0.42, metalness: 0.28 });
  const seatDark = new THREE.MeshLambertMaterial({ color: 0x3d5d7a, roughness: 0.74 });
  const seatMid = new THREE.MeshLambertMaterial({ color: 0x4d7190, roughness: 0.72 });
  const riserMat = new THREE.MeshLambertMaterial({ color: 0x345068, roughness: 0.84 });

  function standBlock(x, z, w, d, y, h, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  for (let row = 0; row < 10; row++) {
    const y = 1.05 + row * 1.05;
    const mat = row % 2 ? seatMid : seatDark;
    standBlock(0, BASELINE + 9.2 + row * 2.15, 86, 1.9, y, 0.42, mat);
    standBlock(0, BASELINE + 9.2 + row * 2.15, 86, 1.9, y - 0.42, 0.55, riserMat);
    standBlock(0, -(BASELINE + 9.2 + row * 2.15), 86, 1.9, y, 0.42, mat);
    standBlock(0, -(BASELINE + 9.2 + row * 2.15), 86, 1.9, y - 0.42, 0.55, riserMat);
    standBlock(COURT_W / 2 + 11.5 + row * 2.05, 0, 1.85, 118, y, 0.42, mat);
    standBlock(COURT_W / 2 + 11.5 + row * 2.05, 0, 1.85, 118, y - 0.42, 0.55, riserMat);
    standBlock(-(COURT_W / 2 + 11.5 + row * 2.05), 0, 1.85, 118, y, 0.42, mat);
    standBlock(-(COURT_W / 2 + 11.5 + row * 2.05), 0, 1.85, 118, y - 0.42, 0.55, riserMat);
  }

  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, COURT_L + 6), railMat);
  rail.position.set(COURT_W / 2 + 5.2, 1.15, 0);
  scene.add(rail);
  const rail2 = rail.clone();
  rail2.position.x = -(COURT_W / 2 + 5.2);
  scene.add(rail2);
  // Sideline and baseline pads. Bare boards read as a practice gym.
  const padMat = new THREE.MeshLambertMaterial({ color: 0x1a3148, roughness: 0.7 });
  const padTrim = new THREE.MeshLambertMaterial({ color: 0xc4a15a, roughness: 0.45 });
  for (const side of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, COURT_L - 8), padMat);
    pad.position.set(side * (COURT_W / 2 + 1.15), 0.52, 0);
    pad.castShadow = true;
    scene.add(pad);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, COURT_L - 8), padTrim);
    lip.position.set(side * (COURT_W / 2 + 1.15), 1.06, 0);
    scene.add(lip);
  }
  for (const end of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(18, 1.05, 0.42), padMat);
    pad.position.set(0, 0.52, end * (BASELINE + 1.35));
    scene.add(pad);
  }

  const wallMat = new THREE.MeshLambertMaterial({
    color: 0x3d5670,
    roughness: 0.82,
    emissive: 0x24384c,
    emissiveIntensity: 0.22,
    side: THREE.DoubleSide,
  });
  const wallH = 36;
  const wallY = 18;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(150, wallH, 1.2), wallMat);
  backWall.position.set(0, wallY, BASELINE + 36);
  scene.add(backWall);
  const backWall2 = backWall.clone();
  backWall2.position.z = -(BASELINE + 36);
  scene.add(backWall2);
  const sideWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, wallH, 180), wallMat);
  sideWall.position.set(COURT_W / 2 + 38, wallY, 0);
  scene.add(sideWall);
  const sideWall2 = sideWall.clone();
  sideWall2.position.x = -(COURT_W / 2 + 38);
  scene.add(sideWall2);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 200),
    new THREE.MeshLambertMaterial({
      color: 0xb7c6d4,
      roughness: 0.78,
      emissive: 0x6d8498,
      emissiveIntensity: 0.38,
      side: THREE.DoubleSide,
    })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 32;
  scene.add(ceiling);

  // Upper bowl so a courtside camera sees seating instead of an empty black band.
  for (let row = 0; row < 6; row++) {
    const y = 13.4 + row * 1.15;
    const mat = row % 2 ? seatMid : seatDark;
    standBlock(0, BASELINE + 22.5 + row * 2.2, 104, 1.9, y, 0.46, mat);
    standBlock(0, -(BASELINE + 22.5 + row * 2.2), 104, 1.9, y, 0.46, mat);
    standBlock(COURT_W / 2 + 24.5 + row * 2.15, 0, 1.9, 142, y, 0.46, mat);
    standBlock(-(COURT_W / 2 + 24.5 + row * 2.15), 0, 1.9, 142, y, 0.46, mat);
  }
  const fasciaMat = new THREE.MeshLambertMaterial({ color: 0x4d6880, roughness: 0.66 });
  const bowlFill = new THREE.MeshLambertMaterial({ color: 0x34506a, roughness: 0.86, side: THREE.DoubleSide });
  // Empty upper walls. A painted bowl of heads reads as the bobblehead crowd.
  const fillBack = new THREE.Mesh(new THREE.PlaneGeometry(168, 42), bowlFill);
  fillBack.position.set(0, 20, BASELINE + 35.2);
  scene.add(fillBack);
  const fillBack2 = fillBack.clone();
  fillBack2.position.z = -(BASELINE + 35.2);
  fillBack2.rotation.y = Math.PI;
  scene.add(fillBack2);
  const fillSide = new THREE.Mesh(new THREE.PlaneGeometry(188, 42), bowlFill);
  fillSide.position.set(COURT_W / 2 + 37.2, 20, 0);
  fillSide.rotation.y = -Math.PI / 2;
  scene.add(fillSide);
  const fillSide2 = fillSide.clone();
  fillSide2.position.x = -(COURT_W / 2 + 37.2);
  fillSide2.rotation.y = Math.PI / 2;
  scene.add(fillSide2);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(96, 1.1, 0.4), fasciaMat);
  fascia.position.set(0, 12.4, BASELINE + 17.2);
  scene.add(fascia);
  const fascia2 = fascia.clone();
  fascia2.position.z = -(BASELINE + 17.2);
  scene.add(fascia2);

  const lampMat = new THREE.MeshLambertMaterial({ color: 0xfff8ea, emissive: 0xfff3d2, emissiveIntensity: 1.35 });
  for (const [x, z] of [[-28, 24], [28, 24], [-28, -24], [28, -24], [0, 0], [-28, 0], [28, 0], [0, 24], [0, -24]]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 1.8), lampMat);
    lamp.position.set(x, 29.2, z);
    scene.add(lamp);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.5, 2.3), new THREE.MeshLambertMaterial({ color: 0x2a3848, roughness: 0.55 }));
    housing.position.set(x, 29.55, z);
    scene.add(housing);
  }

  // Finals presentation: baseline ribbon boards, a scorer's table, and hanging series banners.
  const ribbonMat = new THREE.MeshLambertMaterial({ color: 0x1b3d63, emissive: 0x163250, emissiveIntensity: 0.45, roughness: 0.4 });
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(42, 1.15, 0.18), ribbonMat);
  ribbon.position.set(0, 1.7, BASELINE + 6.4);
  scene.add(ribbon);
  const ribbon2 = ribbon.clone();
  ribbon2.position.z = -(BASELINE + 6.4);
  scene.add(ribbon2);
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.05, 14), new THREE.MeshLambertMaterial({ color: 0x1a2836, roughness: 0.5 }));
  table.position.set(COURT_W / 2 + 4.6, 0.7, 0);
  table.castShadow = true;
  scene.add(table);
  const bannerMat = new THREE.MeshLambertMaterial({ color: 0x8d1a28, roughness: 0.62, side: THREE.DoubleSide });
  const bannerMat2 = new THREE.MeshLambertMaterial({ color: 0x146666, roughness: 0.62, side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) {
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 7.2), i % 2 ? bannerMat2 : bannerMat);
    banner.position.set(-18 + i * 12, 24.5, BASELINE + 33.5);
    scene.add(banner);
    const bannerB = banner.clone();
    bannerB.position.z = -(BASELINE + 33.5);
    bannerB.rotation.y = Math.PI;
    scene.add(bannerB);
  }

  // Player tunnels at the corners, the way teams enter an NBA floor.
  const tunnelMat = new THREE.MeshLambertMaterial({ color: 0x10161e, roughness: 0.7 });
  const tunnelTrim = new THREE.MeshLambertMaterial({ color: 0xc4a15a, roughness: 0.4 });
  for (const [x, z, yaw] of [
    [-18, BASELINE + 8.2, 0],
    [18, BASELINE + 8.2, 0],
    [-18, -(BASELINE + 8.2), Math.PI],
    [18, -(BASELINE + 8.2), Math.PI],
  ]) {
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(5.4, 4.2, 1.2), tunnelMat);
    mouth.position.set(x, 2.2, z);
    mouth.rotation.y = yaw;
    scene.add(mouth);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.28, 1.4), tunnelTrim);
    lintel.position.set(x, 4.4, z);
    scene.add(lintel);
  }
}

export function createCourt(canvas, labelRoot, options = {}) {
  if (labelRoot) labelRoot.replaceChildren();

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
  // Software and weak GPUs stall when every limb casts a shadow. Contact blobs keep the players grounded.
  renderer.shadowMap.enabled = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x3d5670);
  scene.fog = new THREE.Fog(0x3d5670, 260, 460);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 400);
    camera.fov = 34;
    camera.position.set(COURT_W / 2 + 8.6, 6.15, -3.2);
    camera.lookAt(0, 3.4, 0);

  scene.add(new THREE.HemisphereLight(0xfff8ee, 0xc4a070, 0.7));
  scene.add(new THREE.AmbientLight(0xfff6ea, 0.18));

  const key = new THREE.DirectionalLight(0xfff4e0, 1.72);
  key.position.set(16, 38, 10);
  key.castShadow = false;
  key.shadow.mapSize.set(512, 512);
  key.shadow.radius = 2.4;
  key.shadow.camera.near = 4;
  key.shadow.camera.far = 100;
  key.shadow.camera.left = -42;
  key.shadow.camera.right = 42;
  key.shadow.camera.top = 52;
  key.shadow.camera.bottom = -52;
  key.shadow.bias = -0.0007;
  key.shadow.normalBias = 0.02;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xe7f0ff, 0.58);
  fill.position.set(-24, 20, -12);
  scene.add(fill);
  const portraitKey = new THREE.DirectionalLight(0xfff1dc, 0);
  portraitKey.position.set(4, 8, 10);
  scene.add(portraitKey);

  const courtGlow = new THREE.SpotLight(0xfff6e4, 32, 120, Math.PI / 4.2, 0.38, 1.02);
  courtGlow.position.set(0, 30, 0);
  courtGlow.target.position.set(0, 0, 0);
  scene.add(courtGlow);
  scene.add(courtGlow.target);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(COURT_W + 18, COURT_L + 16),
    new THREE.MeshPhysicalMaterial({
      map: woodTexture(),
      roughness: 0.22,
      metalness: 0.03,
      clearcoat: 0.78,
      clearcoatRoughness: 0.12,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

    const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(COURT_W + 36, COURT_L + 34),
    new THREE.MeshLambertMaterial({ color: 0x1c2a38, roughness: 0.88 })
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.03;
  apron.receiveShadow = true;
  scene.add(apron);

  // Padded sideline boards. Bare floor running into the stands reads as a gym, not an arena.
  const padMat = new THREE.MeshLambertMaterial({ color: 0x1a3348, roughness: 0.7 });
  const padTrim = new THREE.MeshLambertMaterial({ color: 0xc4a15a, roughness: 0.45 });
  for (const side of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, COURT_L + 2), padMat);
    pad.position.set(side * (COURT_W / 2 + 2.4), 0.68, 0);
    pad.castShadow = true;
    scene.add(pad);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, COURT_L + 2.1), padTrim);
    trim.position.set(side * (COURT_W / 2 + 2.4), 1.38, 0);
    scene.add(trim);
  }

  paintCourt(scene);
  paintLogos(scene, null, null);
  buildArena(scene);
  const crowd = buildCrowd(scene);
  const benches = buildBenches(scene);
  const ballBoys = { 1: makeBallBoy(1), "-1": makeBallBoy(-1) };
  scene.add(ballBoys[1], ballBoys[-1]);
  let crowdCheer = 0;
  let crowdKind = "";
  const crowdDummy = new THREE.Object3D();

  function reactCrowd(kind) {
    crowdKind = kind || "make";
    crowdCheer = kind === "dunk" || kind === "block" || kind === "deep" ? 2.8 : 1.8;
  }

  function updateCrowd(dt, t) {
    if (!crowd || crowdCheer <= 0) return;
    crowdCheer = Math.max(0, crowdCheer - dt);
    const wave = Math.sin(Math.min(1, crowdCheer) * Math.PI);
    const lift = wave * (crowdKind === "dunk" || crowdKind === "block" ? 0.55 : 0.32);
    crowd.seats.forEach((seat, i) => {
      if (i % 3 === 2 && crowdKind !== "dunk") return;
      crowdDummy.position.set(seat[0], seat[1] + 0.68 + lift, seat[2]);
      crowdDummy.rotation.set(0, seat[3], 0);
      const build = (1.16 + ((seat[4] * 5 + seat[5] * 3) % 13) * 0.015) * 1.72;
      crowdDummy.scale.set(build * 0.96, build * (1.02 + lift * 0.35), build * 0.94);
      crowdDummy.updateMatrix();
      crowd.torsos.setMatrixAt(i, crowdDummy.matrix);
      if (crowd.shoulders) {
      crowdDummy.position.y = seat[1] + 0.94 + lift;
      crowdDummy.scale.set(1.55 * build, 0.42 * build, 0.86 * build);
        crowdDummy.updateMatrix();
        crowd.shoulders.setMatrixAt(i, crowdDummy.matrix);
      }
      crowdDummy.position.y = seat[1] + 1.22 * build + lift;
      crowdDummy.scale.set(0.9 * build, 1.08 * build, 0.86 * build);
      crowdDummy.updateMatrix();
      crowd.heads.setMatrixAt(i, crowdDummy.matrix);
      const longHair = (seat[4] + seat[5]) % 4 === 0;
      crowdDummy.position.y = seat[1] + (longHair ? 1.26 : 1.3) * build + lift;
      crowdDummy.scale.set((longHair ? 1.06 : 0.98) * build, (longHair ? 1.05 : 0.82) * build, (longHair ? 1.04 : 0.98) * build);
      crowdDummy.updateMatrix();
      crowd.hairs.setMatrixAt(i, crowdDummy.matrix);
      if (crowd.eyes) {
        const faceYaw = seat[3];
        const faceX = Math.sin(faceYaw);
        const faceZ = Math.cos(faceYaw);
        for (const eyeSide of [-1, 1]) {
          const eyeIndex = i * 2 + (eyeSide < 0 ? 0 : 1);
          crowdDummy.position.set(
            seat[0] + faceX * 0.11 * build + Math.cos(faceYaw) * eyeSide * 0.045 * build,
            seat[1] + 1.24 * build + lift,
            seat[2] + faceZ * 0.11 * build - Math.sin(faceYaw) * eyeSide * 0.045 * build
          );
          crowdDummy.rotation.set(0, faceYaw, 0);
          crowdDummy.scale.set(build, build * 0.72, build * 0.7);
          crowdDummy.updateMatrix();
          crowd.eyes.setMatrixAt(eyeIndex, crowdDummy.matrix);
          crowdDummy.position.x += faceX * 0.012 * build;
          crowdDummy.position.z += faceZ * 0.012 * build;
          crowdDummy.scale.set(build, build, build);
          crowdDummy.updateMatrix();
          crowd.pupils.setMatrixAt(eyeIndex, crowdDummy.matrix);
        }
        crowdDummy.position.set(seat[0] + faceX * 0.12 * build, seat[1] + 1.14 * build + lift, seat[2] + faceZ * 0.12 * build);
        crowdDummy.scale.set(build * 1.3, build * 0.45, build * 0.5);
        crowdDummy.updateMatrix();
        crowd.mouths.setMatrixAt(i, crowdDummy.matrix);
      }
      if (crowd.caps && (seat[4] + seat[5] * 3) % 6 === 0) {
        crowdDummy.position.y = seat[1] + 1.34 + lift;
        crowdDummy.scale.set(1.02 * build, 0.7 * build, 1.02 * build);
        crowdDummy.updateMatrix();
        crowd.caps.setMatrixAt(i, crowdDummy.matrix);
      }
    });
    crowd.torsos.instanceMatrix.needsUpdate = true;
    if (crowd.shoulders) crowd.shoulders.instanceMatrix.needsUpdate = true;
    crowd.heads.instanceMatrix.needsUpdate = true;
    crowd.hairs.instanceMatrix.needsUpdate = true;
    if (crowd.caps) crowd.caps.instanceMatrix.needsUpdate = true;
    if (crowd.eyes) {
      crowd.eyes.instanceMatrix.needsUpdate = true;
      crowd.pupils.instanceMatrix.needsUpdate = true;
      crowd.mouths.instanceMatrix.needsUpdate = true;
    }
    void t;
  }

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(BALL_RADIUS, 36, 28),
    new THREE.MeshLambertMaterial({ map: ballTexture(), roughness: 0.62, metalness: 0.02, emissive: 0x6a2a08, emissiveIntensity: 0.22 })
  );
  ball.castShadow = true;
  ball.position.set(0, 4, 0);
  ball.scale.setScalar(1);
  scene.add(ball);

  let home = null;
  let away = null;
  const figures = new Map();
  let hoopPos = null;
  let hoopNeg = null;
  let raf = 0;
  let running = true;
  let courtLive = true;
  let netShake = 0;
  let netAge = 0;
  let cameraOption = "b";
  let cameraMode = "sideline";
  let focus = new THREE.Vector3(0, 4, 0);
  let shotAnchor = null;
  const camAnchor = new THREE.Vector3(0, 4, 0);
  let camZ = -3;
  let camY = 6.15;
  let camSide = 1;
  let camSideHold = 0;
  let ballMode = "free";
  let ballGuide = null;
  let dribbleOwner = null;
  let attackDir = 1;
  let pausedFn = () => false;
  let speedFn = () => 1;
  let liveEvent = null;
  let tripIndex = 0;
  let rimReached = false;
    let makeShown = false;
    let playShown = false;
    let shownPass = false;
    let shownPasserId = null;
  let inboundPending = null;
  let portraitHold = false;
  let freeThrowSign = 0;
  let tipView = false;
  let retrieveSign = 0;
  let pendingMake = null;
  let shotReleased = false;
  let livePass = null;
  let passSpan = 12;
  let netHoldUntil = 0;
  let netHoldSign = 1;
  let stealLive = null;
  let inboundHoldAt = 0;
  let inboundPass = null;
  let inboundDone = false;
  let outletPass = null;
  let outletHoldAt = 0;
  let ballDriven = false;
  const clock = new THREE.Clock();
  let animTime = 0;
  const look = new THREE.Vector3();
  const desired = new THREE.Vector3();

  function clearFigures() {
    for (const fig of figures.values()) scene.remove(fig);
    figures.clear();
  }

  function setMatchup(homeTeam, awayTeam) {
    home = homeTeam;
    away = awayTeam;
    clearFigures();
    if (hoopPos) scene.remove(hoopPos);
    if (hoopNeg) scene.remove(hoopNeg);
    hoopPos = makeHoop(1);
    hoopNeg = makeHoop(-1);
    scene.add(hoopPos, hoopNeg);
    const homePaint = new THREE.Color(homeTeam.colors.floor || homeTeam.colors.primary);
    const awayPaint = new THREE.Color(awayTeam.colors.floor || awayTeam.colors.primary);
    for (const paint of paintMeshes) {
      // Home attacks +Z in the opening period, so the far key carries the home color.
      paint.material.color.copy(paint.userData.zSign > 0 ? homePaint : awayPaint);
    }
    for (const p of homeTeam.players) {
      const fig = makePlayer(homeTeam, p);
      fig.userData.side = "home";
      figures.set(p.id, fig);
      scene.add(fig);
    }
    for (const p of awayTeam.players) {
      const fig = makePlayer(awayTeam, p);
      fig.userData.side = "away";
      figures.set(p.id, fig);
      scene.add(fig);
    }
    paintLogos(scene, homeTeam, awayTeam);
    liveEvent = null;
    applyLineup(null, true);
    placeTip(true);
  }

  function lineupIds(team, event) {
    const side = team === home ? "home" : "away";
    if (event?.lineup?.[side]) return event.lineup[side];
    return team.players.filter((p) => p.starter).map((p) => p.id);
  }

  function applyLineup(event, snap = false) {
    if (!home || !away) return;
    const homeOn = new Set(lineupIds(home, event));
    const awayOn = new Set(lineupIds(away, event));
    const benchIndex = { home: 0, away: 0 };
    for (const fig of figures.values()) {
      const side = fig.userData.side;
      const on = side === "home" ? homeOn.has(fig.userData.player.id) : awayOn.has(fig.userData.player.id);
      fig.userData.sitting = !on;
      fig.visible = true;
      if (!on) {
        const seat = benches[side][benchIndex[side]++] || benches[side][0];
        if (snap) fig.position.set(seat.x, 0.42, seat.z);
        fig.userData.tx = seat.x;
        fig.userData.tz = seat.z;
        fig.userData.pose = "sit";
        fig.userData.faceYaw = Math.PI / 2;
        if (snap) fig.rotation.y = Math.PI / 2;
      } else if (fig.userData.pose === "sit") {
        const gap = Math.hypot(fig.position.x - fig.userData.tx, fig.position.z - fig.userData.tz);
        fig.userData.pose = gap > 0.55 ? "run" : "idle";
      }
    }
  }

  function onCourtId(team, event, pos) {
    const ids = lineupIds(team, event);
    const match = ids.map((id) => team.players.find((p) => p.id === id)).find((p) => p && (!pos || p.pos === pos));
    return (match || team.players.find((p) => p.id === ids[0]))?.id;
  }

  function attackSign(event) {
    // A missing flag used to mean "attack -Z". Period starts have to name the basket,
    // and if the flag is absent the offense still attacks its own end.
    if (event?.attackPositiveZ === true) return 1;
    if (event?.attackPositiveZ === false) return -1;
    if (event?.offenseId && home && event.offenseId === home.id) return 1;
    if (event?.offenseId && away && event.offenseId === away.id) return -1;
    return 1;
  }

  function ballAttackDir() {
    // After a make or a defensive rebound, the team with the ball attacks the other basket.
    // A stale direction from the last shot freezes the new handler on the baseline.
    const owner = dribbleOwner ? figures.get(dribbleOwner) : null;
    if (owner && liveEvent?.offenseId && home && away) {
      const offenseSign = attackSign(liveEvent);
      return owner.userData.team.id === liveEvent.offenseId ? offenseSign : -offenseSign;
    }
    return attackDir;
  }

  function spots(team, offense, sign, event = liveEvent) {
    const hoop = sign * HOOP_Z;
    const players = lineupIds(team, event).map((id) => team.players.find((p) => p.id === id)).filter(Boolean);
    const offenseSpot = {
      PG: [1.6, hoop - sign * 30.2],
      SG: [10.2, hoop - sign * 20.4],
      SF: [-2.4, hoop - sign * 20.4],
      PF: [8.4, hoop - sign * 11.2],
      C: [-1.2, hoop - sign * 6.8],
    };
    const defenseSpot = {
      PG: [1.2, hoop - sign * 24.2],
      SG: [8.6, hoop - sign * 15.4],
      SF: [-1.6, hoop - sign * 15.4],
      PF: [6.8, hoop - sign * 7.6],
      C: [-0.4, hoop - sign * 4.2],
    };
    const trip = tripIndex || event?.index || 0;
    return players.map((p, i) => {
      const spot = (offense ? offenseSpot : defenseSpot)[p.pos] || [0, hoop - sign * 18];
      // Standing spots move several feet from one possession to the next.
      const x = spot[0] + (((trip * 5 + i * 7) % 11) - 5) * 2.4 + ((trip % 5) - 2) * 1.8;
      const z = spot[1] + sign * (((trip * 2 + i * 3) % 9) - 4) * 2.4;
      // Keep the camera sideline open. A player parked at x=22 fills the broadcast frame with his back.
      // Keep the watched play on the camera side. A far-wing pass is a speck, and the hands disappear.
      return { id: p.id, x: THREE.MathUtils.clamp(x, -4.5, 12.2), z };
    });
  }

  function parkPlayers(instant = false) {
    if (!home) return;
    const homeSpots = spots(home, true, 1, liveEvent);
    const awaySpots = spots(away, false, 1, liveEvent);
    for (const s of [...homeSpots, ...awaySpots]) {
      const fig = figures.get(s.id);
      if (!fig) continue;
      if (instant) fig.position.set(s.x, 0, s.z);
      fig.userData.tx = s.x;
      fig.userData.tz = s.z;
      fig.userData.homeX = s.x;
      fig.userData.homeZ = s.z;
      fig.userData.pose = instant ? "idle" : "run";
      fig.userData.jump = 0;
      fig.userData.faceYaw = Math.atan2(-s.x * 0.15, attackDir * HOOP_Z - s.z);
    }
  }

  function tipSpot(team, player) {
    // Home defends -Z and stands on that side of the center line. Away stands on +Z.
    const zSign = team === home ? -1 : 1;
    const table = {
      C: [team === home ? -1.55 : 1.55, zSign * 1.2],
      PG: [-7.2, zSign * 5.5],
      SG: [6.6, zSign * 5.7],
      SF: [-12.4, zSign * 3.2],
      PF: [12.1, zSign * 3.4],
    };
    return table[player.pos] || [0, zSign * 6];
  }

  function placeTip(instant = false) {
    if (!home || !away) return;
    for (const team of [home, away]) {
      for (const id of lineupIds(team, liveEvent)) {
        const player = team.players.find((p) => p.id === id);
        const fig = figures.get(id);
        if (!player || !fig) continue;
        const [x, z] = tipSpot(team, player);
        if (instant) fig.position.set(x, 0, z);
        fig.userData.tx = x;
        fig.userData.tz = z;
        fig.userData.homeX = x;
        fig.userData.homeZ = z;
        fig.userData.pose = instant ? "idle" : "run";
        fig.userData.jump = 0;
        fig.userData.faceYaw = Math.atan2(0 - x, 0 - z);
      }
    }
  }

  function setPose(fig, pose) {
    if (fig) fig.userData.pose = pose;
  }

  function setCamera() {
    cameraMode = "sideline";
  }

  function setCameraOption() {
    cameraOption = "b";
    if (cameraOption === "b") camera.fov = CAM_FOV;
  }

  function setPaused(fn) {
    pausedFn = typeof fn === "function" ? fn : () => false;
  }

  function setSpeed(fn) {
    speedFn = typeof fn === "function" ? fn : () => 1;
  }

  function playbackRate() {
    const rate = Number(speedFn());
    return Number.isFinite(rate) && rate > 0 ? rate : 1;
  }

  function blockScore(cx, cz, bx, bz) {
    let score = 0;
    const vx = bx - cx;
    const vz = bz - cz;
    const len2 = vx * vx + vz * vz || 1;
    for (const fig of figures.values()) {
      const t = ((fig.position.x - cx) * vx + (fig.position.z - cz) * vz) / len2;
      if (t < 0.02 || t > 0.9) continue;
      const px = cx + vx * t;
      const pz = cz + vz * t;
      const dist = Math.hypot(fig.position.x - px, fig.position.z - pz);
      const radius = t < 0.38 ? 4.4 : 2.7;
      if (dist < radius) score += (radius - dist) * (1.5 - t) * (t < 0.38 ? 2.4 : 1);
    }
    return score;
  }

  function ballOccluded(cx, cy, cz) {
    const bx = ball.position.x;
    const by = ball.position.y;
    const bz = ball.position.z;
    const vx = bx - cx;
    const vy = by - cy;
    const vz = bz - cz;
    const len2 = vx * vx + vy * vy + vz * vz || 1;
    for (const fig of figures.values()) {
      const px = fig.position.x;
      const pz = fig.position.z;
      const t = ((px - cx) * vx + (pz - cz) * vz) / Math.max(1e-4, vx * vx + vz * vz);
      if (t < 0.05 || t > 0.92) continue;
      const qx = cx + vx * t;
      const qy = cy + vy * t;
      const qz = cz + vz * t;
      const bodyTop = fig.position.y + (fig.userData.heightFt || 6.6) * 1.02;
      const bodyBot = fig.position.y + 0.2;
      if (Math.hypot(px - qx, pz - qz) < 2.15 && qy > bodyBot && qy < bodyTop) return true;
    }
    return false;
  }

  function ballHandler() {
    if (shotAnchor) return shotAnchor;
    if (dribbleOwner && figures.has(dribbleOwner)) return figures.get(dribbleOwner);
    let best = null;
    let bestD = 5.5;
    for (const fig of figures.values()) {
      const d = Math.hypot(fig.position.x - ball.position.x, fig.position.z - ball.position.z);
      if (d < bestD) {
        bestD = d;
        best = fig;
      }
    }
    return best;
  }

  function sightBlocked(cx, cy, cz, tx, ty, tz, ignore) {
    const vx = tx - cx;
    const vy = ty - cy;
    const vz = tz - cz;
    const len2 = vx * vx + vz * vz || 1;
    for (const fig of figures.values()) {
      if (fig === ignore) continue;
      const t = ((fig.position.x - cx) * vx + (fig.position.z - cz) * vz) / len2;
      if (t < 0.04 || t > 0.92) continue;
      const qx = cx + vx * t;
      const qy = cy + vy * t;
      const qz = cz + vz * t;
      const top = fig.position.y + (fig.userData.heightFt || 6.6) * 1.02;
      if (Math.hypot(fig.position.x - qx, fig.position.z - qz) < 1.7 && qy > 0.3 && qy < top) return true;
    }
    return false;
  }

  const CAM_SIDE = 1;
  const CAM_OUTSIDE = 8.6;
  const CAM_X = CAM_SIDE * (COURT_W / 2 + CAM_OUTSIDE);
  const CAM_Y = 6.15;
  const CAM_FOV = 34;

  function applyCamera(dt) {
    if (portraitHold) return;
    // One sideline, one distance, one field of view. The camera only slides along that sideline.
    camSide = CAM_SIDE;
    let playCamX = CAM_X;
    let targetZ;
    let lookX;
    let lookY;
    let lookZ;
    if (tipView) {
      // Rise on the same sideline so both teams read on opposite sides of the center circle.
      targetZ = 0;
      lookX = 0;
      lookY = 4.4;
      lookZ = 0;
    } else if (freeThrowSign) {
      // Stand beside the free-throw line on this same sideline. Looking straight
      // across puts the shooter in profile, facing the basket, instead of from behind.
      const lineZ = freeThrowSign * (BASELINE - 19.55);
      targetZ = lineZ;
      lookX = 0;
      lookY = 6.5;
      lookZ = lineZ + freeThrowSign * 3.2;
    } else if (livePass?.fromId && livePass?.toId) {
      // Stay close enough that the hands, the ball, and the receiver read. A wide frame turns the pass into a speck.
      const from = figures.get(livePass.fromId);
      const to = figures.get(livePass.toId);
      const span = from && to ? Math.hypot(from.position.x - to.position.x, from.position.z - to.position.z) : 12;
      const fromX = from ? from.position.x : ball.position.x;
      const toX = to ? to.position.x : ball.position.x;
      const fromZ = from ? from.position.z : ball.position.z;
      const toZ = to ? to.position.z : ball.position.z;
      const pushing = Boolean(from && from.userData.passPhase !== "release");
      if (pushing) {
        lookX = fromX * 0.62 + ball.position.x * 0.38;
        lookZ = fromZ * 0.62 + ball.position.z * 0.38;
        lookY = Math.max(4.7, ball.position.y);
        targetZ = THREE.MathUtils.clamp(fromZ, -38, 38);
      } else {
        // Keep the passer, the ball in the air, and the receiver in the same frame.
        lookX = fromX * 0.3 + ball.position.x * 0.38 + toX * 0.32;
        lookZ = fromZ * 0.3 + ball.position.z * 0.38 + toZ * 0.32;
        lookY = Math.max(5.2, ball.position.y);
        targetZ = THREE.MathUtils.clamp((fromZ + toZ) * 0.5, -38, 38);
      }
      passSpan = Math.max(10, span);
      playCamX = CAM_SIDE * (COURT_W / 2 + (pushing ? 1.4 : 2.6));
    } else if (![...figures.values()].some((fig) => (fig.userData.pose === "shoot" || fig.userData.pose === "dunk") && ball.position.distanceTo(fig.position) < 6.4) && (makeShown && animTime < netHoldUntil || netShake > 0.05 || (ball.position.y > 8.4 && Math.abs(Math.abs(ball.position.z) - HOOP_Z) < 2.2 && Math.abs(ball.position.x) < 2.4))) {
      // Look into the rim from the court side so the ball in the net, the moving net, the support, and the players stay in frame.
      const hoopZ = Math.sign((makeShown ? netHoldSign : 0) || ball.position.z || attackDir || 1) * HOOP_Z;
      const maker = figures.get(liveEvent?.shooterId);
      const makerZ = maker ? maker.position.z : hoopZ - Math.sign(hoopZ) * 16;
      // A three is released well away from the rim. Frame the net and the shooter together.
      const farMake = Math.abs(hoopZ - makerZ) > 12;
      // Stand between the wing and the rim so the shooter, the ball in the net, and the support share the frame.
      targetZ = THREE.MathUtils.clamp(farMake ? makerZ * 0.46 + hoopZ * 0.54 : hoopZ - Math.sign(hoopZ) * 10.5, -40, 40);
      lookX = farMake && maker ? maker.position.x * 0.38 + 0.2 : 0.15;
      lookY = farMake ? 7.2 : 9.05;
      lookZ = farMake ? makerZ * 0.42 + hoopZ * 0.58 : hoopZ;
      playCamX = CAM_SIDE * (COURT_W / 2 + (farMake ? 9.2 : 2.6));
    } else if (!livePass && [...figures.values()].some((fig) => fig.userData.pose === "shoot" || fig.userData.pose === "dunk") && (!shotReleased || (figures.get(liveEvent?.shooterId) && ball.position.distanceTo(figures.get(liveEvent.shooterId).position) < 8))) {
      // Hold the frame on the shooter so the release and the shooting form are readable.
      const shooter = [...figures.values()].find((fig) => fig.userData.pose === "shoot" || fig.userData.pose === "dunk") || figures.get(liveEvent?.shooterId);
      const shotZ = shooter ? shooter.position.z : ball.position.z;
      targetZ = THREE.MathUtils.clamp(shotZ, -40, 40);
      lookX = shooter ? shooter.position.x : ball.position.x;
      lookY = 6.4;
      lookZ = shotZ;
      playCamX = CAM_SIDE * (COURT_W / 2 + 2.4);
    } else if (retrieveSign && (inboundPending || Math.abs(ball.position.z - retrieveSign * BASELINE) < 16)) {
      // Stay on this sideline and slide to the scored basket so the ball boy,
      // the inbounder behind the baseline, and the ball stay in the same frame.
      // The inbounder stands off the stanchion so the post does not hide him.
      targetZ = retrieveSign * (BASELINE - 1.4);
      lookX = 7.2;
      lookY = 4.4;
      lookZ = retrieveSign * (BASELINE + 0.8);
    } else {
      // Once the ball leaves the baseline, follow the possession. A leftover
      // retrieve flag must not leave the camera on an empty end of the floor.
      if (retrieveSign && !inboundPending) retrieveSign = 0;
      // A dunk finishes at the rim. Stopping the slide at 38 leaves the rise off the edge of the frame.
      const rimPlay = Boolean(liveEvent && (liveEvent.shotType === "dunk" || liveEvent.shotType === "layup") && Math.abs(ball.position.z) > 32);
      targetZ = THREE.MathUtils.clamp(ball.position.z, rimPlay ? -43.5 : -38, rimPlay ? 43.5 : 38);
      const handler = dribbleOwner ? figures.get(dribbleOwner) : null;
      const marker = handler ? [...figures.values()].find((fig) => fig.userData.guardId === dribbleOwner) : null;
      lookX = handler && marker ? (handler.position.x * 0.46 + marker.position.x * 0.54) : ball.position.x * 0.45;
      lookY = 4.8;
      lookZ = handler && marker ? (handler.position.z * 0.52 + marker.position.z * 0.48) : ball.position.z;
      if (handler) {
        // Keep the handler and the defender in front of him large enough to read as guarding.
        targetZ = THREE.MathUtils.clamp(handler.position.z + ((attackDir || 1) * 2.4), rimPlay ? -43.5 : -38, rimPlay ? 43.5 : 38);
        playCamX = CAM_SIDE * (COURT_W / 2 + 2.2);
      }
    }
    const inboundCam = Boolean(retrieveSign && (inboundPending || Math.abs(ball.position.z - retrieveSign * BASELINE) < 16));
    // A low, tight sideline fills the frame with the backs of the near players and hides the ball.
    const shooterNow = [...figures.values()].find((fig) => fig.userData.pose === "shoot" || fig.userData.pose === "dunk");
    const formOnScreen = Boolean(shooterNow && ball.position.distanceTo(shooterNow.position) < 6.4);
    const rimCam = !formOnScreen && (Boolean(makeShown && animTime < netHoldUntil) || netShake > 0.05 || (ball.position.y > 8.4 && Math.abs(Math.abs(ball.position.z) - HOOP_Z) < 2.2 && Math.abs(ball.position.x) < 2.4));
    const shotCam = Boolean(!livePass && !rimCam && shooterNow && (!shotReleased || ball.position.distanceTo(shooterNow.position) < 6.4));
    const guardCamEarly = Boolean(!livePass && !rimCam && !shotCam && dribbleOwner);
    const snapCam = Boolean(livePass || shotCam || rimCam || guardCamEarly);
    const follow = dt <= 0 ? 1 : 1 - Math.exp(-dt * (snapCam ? 12 : 3.4));
    camZ += (targetZ - camZ) * follow;
    const makerNow = figures.get(liveEvent?.shooterId);
    const farMake = Boolean(rimCam && makerNow && Math.abs(Math.abs(ball.position.z) - Math.abs(makerNow.position.z)) > 12);
    const wantY = tipView ? 15.4 : freeThrowSign ? 9.2 : livePass ? 6.4 : rimCam ? (farMake ? 9.4 : 9.5) : shotCam ? 7.2 : inboundCam ? 8.4 : guardCamEarly ? 6.8 : 14.8;
    camY += (wantY - camY) * follow;
    const passPushing = Boolean(livePass?.fromId && figures.get(livePass.fromId)?.userData.passPhase !== "release");
    camera.fov = tipView ? 44 : freeThrowSign ? 32 : livePass ? (passPushing ? 28 : 36) : rimCam ? (farMake ? 54 : 28) : shotCam ? 26 : inboundCam ? 36 : guardCamEarly ? 30 : 34;
    camera.updateProjectionMatrix();
    desired.set(playCamX, camY, camZ);
    look.set(lookX, lookY, lookZ);
    const posFollow = dt <= 0 ? 1 : 1 - Math.exp(-dt * (snapCam ? 9 : 4.2));
    camera.position.lerp(desired, posFollow);
    camera.position.x = playCamX;
    camera.position.y = camY;
    if (rimCam || shotCam || livePass || guardCamEarly) {
      camZ = targetZ;
      camY = wantY;
      camera.position.set(playCamX, camY, camZ);
      focus.copy(look);
    }
    focus.lerp(look, dt <= 0 ? 1 : 1 - Math.exp(-dt * (snapCam ? 10 : 5)));
    camera.lookAt(focus);
  }


  function resize() {
    const parent = canvas.parentElement;
    const w = parent.clientWidth || 640;
    const h = parent.clientHeight || 420;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }

  function ease(current, target, dt, rate) {
    return current + (target - current) * (1 - Math.exp(-dt * rate));
  }

  function updateNetVisuals(dt) {
    if (netShake > 0 && dt > 0) {
      netAge += dt;
      netShake = Math.max(0, netShake - dt / 1.15);
    }
    for (const hoop of [hoopPos, hoopNeg]) {
      if (!hoop?.userData?.net) continue;
      const sign = hoop === hoopPos ? 1 : -1;
      if (netShake > 0 && sign === netHoldSign) {
        setNetDeformed(hoop.userData.net, netShake, netAge);
        hoop.userData.net.userData.deformed = true;
      } else if (hoop.userData.net.userData.deformed) {
        resetNet(hoop.userData.net);
        hoop.userData.net.userData.deformed = false;
      }
    }
  }

  function animateLimbs(fig, dt, t) {
    const data = fig.userData;
    // Sitting players use a separate bench pose.
    if (data.sitting || data.pose === "sit") {
      data.legL.rotation.x = ease(data.legL.rotation.x, -0.62, dt, 10);
      data.legR.rotation.x = ease(data.legR.rotation.x, -0.62, dt, 10);
      data.legL.userData.knee.rotation.x = ease(data.legL.userData.knee.rotation.x, 1.32, dt, 10);
      data.legR.userData.knee.rotation.x = ease(data.legR.userData.knee.rotation.x, 1.32, dt, 10);
      data.armL.rotation.x = ease(data.armL.rotation.x, -0.18, dt, 10);
      data.armR.rotation.x = ease(data.armR.rotation.x, -0.18, dt, 10);
      data.armL.userData.elbow.rotation.x = ease(data.armL.userData.elbow.rotation.x, -0.7, dt, 10);
      data.armR.userData.elbow.rotation.x = ease(data.armR.userData.elbow.rotation.x, -0.7, dt, 10);
      data.hips.position.y = ease(data.hips.position.y, (data.hipY || 3.4) - 0.72, dt, 8);
      fig.position.y = 0.42;
      fig.rotation.y = data.faceYaw ?? Math.PI / 2;
      return;
    }
    if (data.hipY) data.hips.position.y = ease(data.hips.position.y, data.pose === "guard" ? data.hipY - 0.58 : data.hipY, dt, 8);
    const speed = data.moveSpeed || 0;
    // Drive the cycle from actual floor travel, not from distance to a moving target.
    const trail = data.trail || [];
    const net = trail.length ? Math.hypot(fig.position.x - trail[0].x, fig.position.z - trail[0].z) : 0;
    const moving = (data.stepped || 0) > 0.045 && (data.travelWindow || 0) > 0.28 && speed > 2.6 && net > 1.05;
    const cadence = moving ? Math.min(13.4, Math.max(5.6, 4.6 + speed * 0.5)) : 0;
    const stride = moving ? Math.min(0.7, Math.max(0.36, 0.28 + speed * 0.024)) : 0;
    if (moving) data.gait += dt * cadence;
    const phase = data.gait;
    const swing = moving ? Math.sin(phase) * stride : 0;
    const pose = data.pose;
    const rate = 14;
    const jumping = (data.jump || 0) > 0.35;
    const planted = data.inboundHold || (!moving && !jumping);
    const guarding = pose === "guard";
    const contesting = pose === "contest";

    // Running is a full leg cycle: thighs alternate, knees lift through the swing,
    // and the shoe articulates instead of the whole leg sliding as one column.
    const runFlex = moving ? Math.min(0.62, 0.3 + speed * 0.014) : 0;
    const kneeBend = pose === "dunk" && jumping ? 1.18 : jumping ? 0.72 : guarding ? 0.9 : moving ? 0.06 : pose === "dribble" ? 0.16 : 0.12;
    let legLTarget = planted ? 0.05 : swing;
    let legRTarget = planted ? -0.03 : -swing;
    let kneeLTarget = planted ? 0.12 : kneeBend + runFlex * Math.max(0, -Math.cos(phase));
    let kneeRTarget = planted ? 0.1 : kneeBend + runFlex * Math.max(0, Math.cos(phase));
    let legLZTarget = guarding ? -0.15 : -0.025;
    let legRZTarget = guarding ? 0.15 : 0.025;
    if (guarding) {
      if (moving) {
        legLTarget = -0.34 + swing * 0.65;
        legRTarget = -0.3 - swing * 0.65;
        kneeLTarget = 0.32 + runFlex * 0.85 * Math.max(0, -Math.cos(phase));
        kneeRTarget = 0.3 + runFlex * 0.85 * Math.max(0, Math.cos(phase));
      } else {
        legLTarget = -0.68;
        legRTarget = -0.56;
        kneeLTarget = 0.98;
        kneeRTarget = 0.88;
      }
    } else if (jumping) {
      legLTarget = pose === "dunk" ? 0.3 : 0.18;
      legRTarget = pose === "dunk" ? -0.18 : -0.1;
      kneeLTarget = kneeBend;
      kneeRTarget = kneeBend * 0.95;
    }

    const snapPlant = pose !== "guard" && pose !== "contest" && (data.inboundHold || planted) && (data.moveSpeed || 0) < 0.8;
    const legRate = planted ? 22 : rate;
    if (snapPlant) {
      data.legL.rotation.x = legLTarget;
      data.legR.rotation.x = legRTarget;
      data.legL.userData.knee.rotation.x = kneeLTarget;
      data.legR.userData.knee.rotation.x = kneeRTarget;
    } else {
      data.legL.rotation.x = ease(data.legL.rotation.x, legLTarget, dt, legRate);
      data.legR.rotation.x = ease(data.legR.rotation.x, legRTarget, dt, legRate);
      data.legL.userData.knee.rotation.x = ease(data.legL.userData.knee.rotation.x, kneeLTarget, dt, legRate);
      data.legR.userData.knee.rotation.x = ease(data.legR.userData.knee.rotation.x, kneeRTarget, dt, legRate);
    }
    data.legL.rotation.z = ease(data.legL.rotation.z, legLZTarget, dt, 10);
    data.legR.rotation.z = ease(data.legR.rotation.z, legRZTarget, dt, 10);
    if (data.legL.userData.shoe) {
      const shoeL = moving
        ? THREE.MathUtils.clamp(-(data.legL.rotation.x + data.legL.userData.knee.rotation.x) * 0.28 + Math.max(0, swing / Math.max(0.001, stride)) * 0.24, -0.42, 0.34)
        : 0;
      const shoeR = moving
        ? THREE.MathUtils.clamp(-(data.legR.rotation.x + data.legR.userData.knee.rotation.x) * 0.28 + Math.max(0, -swing / Math.max(0.001, stride)) * 0.24, -0.42, 0.34)
        : 0;
      data.legL.userData.shoe.rotation.x = ease(data.legL.userData.shoe.rotation.x, shoeL, dt, 16);
      data.legR.userData.shoe.rotation.x = ease(data.legR.userData.shoe.rotation.x, shoeR, dt, 16);
    }

    // Positive shoulder rotation moves a hanging arm backward. Forward is negative.
    const armRest = moving ? -0.08 : -0.03;
    const elbowBend = moving ? -1.18 : -0.78;
    let armL = armRest - swing * 0.85;
    let armR = armRest + swing * 0.85;
    let elbowL = elbowBend;
    let elbowR = elbowBend;
    let armLY = 0;
    let armRY = 0;
    let armLZ = -0.04;
    let armRZ = 0.04;
    if (pose === "dunk") {
      armL = -2.92;
      armR = -3.08;
      elbowL = -0.06;
      elbowR = -0.02;
    } else if (pose === "shoot") {
      const form = SHOOT_FORM[data.player.id] || SHOOT_FORM.jordan;
      armL = form.armL;
      armR = form.armR;
      elbowL = form.elbowL;
      elbowR = form.elbowR;
    } else if (pose === "dribble") {
      // The dribbling shoulder and elbow follow the same bounce phase as the ball.
      const wave = Math.sin(t * 8.4);
      const push = (1 - wave) * 0.5;
      armL = -0.1 - swing * 0.38;
      armR = -0.24 - push * 0.58;
      elbowL = -0.72;
      elbowR = -0.86 + push * 0.6;
      armRZ = 0.12;
    } else if (data.inboundHold) {
      armL = -1.02;
      armR = -1.06;
      elbowL = -1.42;
      elbowR = -1.38;
      armLY = 0.42;
      armRY = -0.42;
      armLZ = 0.62;
      armRZ = -0.62;
    } else if (guarding) {
      // Low defensive stance, hands active without becoming a rigid T-pose.
      const handWave = Math.sin(t * 3.6 + fig.position.z * 0.13) * 0.06;
      armL = -0.22 - swing * 0.34 + handWave;
      armR = -0.18 + swing * 0.34 - handWave;
      elbowL = -0.66;
      elbowR = -0.62;
      armLY = 0.58;
      armRY = -0.58;
      armLZ = 0.82;
      armRZ = -0.82;
    } else if (contesting) {
      armL = -2.35;
      armR = -2.42;
      elbowL = -0.18;
      elbowR = -0.14;
    } else if (pose === "pass") {
      // Chest pass: bent hold, then both forearms extend through the release.
      const kind = data.passKind || "chest";
      const progress = data.passProgress ?? (data.passPhase === "release" ? 1 : 0);
      const extension = THREE.MathUtils.smoothstep(progress, 0.28, 0.55);
      if (kind === "overhead") {
        armL = THREE.MathUtils.lerp(-2.35, -2.05, extension);
        armR = THREE.MathUtils.lerp(-2.42, -2.12, extension);
        elbowL = THREE.MathUtils.lerp(-0.55, -0.12, extension);
        elbowR = THREE.MathUtils.lerp(-0.5, -0.1, extension);
      } else if (kind === "bounce") {
        armL = THREE.MathUtils.lerp(-0.82, -1.15, extension);
        armR = THREE.MathUtils.lerp(-0.88, -1.22, extension);
        elbowL = THREE.MathUtils.lerp(-0.72, -0.18, extension);
        elbowR = THREE.MathUtils.lerp(-0.68, -0.16, extension);
      } else {
        armL = THREE.MathUtils.lerp(-1.48, -1.92, extension);
        armR = THREE.MathUtils.lerp(-1.52, -1.96, extension);
        elbowL = THREE.MathUtils.lerp(-0.28, -0.02, extension);
        elbowR = THREE.MathUtils.lerp(-0.26, -0.02, extension);
      }
      armLY = THREE.MathUtils.lerp(0.38, 0.08, extension);
      armRY = THREE.MathUtils.lerp(-0.38, -0.08, extension);
      armLZ = THREE.MathUtils.lerp(0.28, 0.04, extension);
      armRZ = THREE.MathUtils.lerp(-0.28, -0.04, extension);
    } else if (pose === "catch") {
      armL = -1.28;
      armR = -1.34;
      elbowL = -0.62;
      elbowR = -0.58;
      armLY = 0.38;
      armRY = -0.38;
      armLZ = 0.22;
      armRZ = -0.22;
    } else if (!moving) {
      // Even a standing player breathes and settles his arms instead of locking them.
      const idle = Math.sin(t * 1.9 + fig.position.x * 0.31) * 0.025;
      armL += idle;
      armR -= idle;
    }
    if (data.inboundHold || pose === "pass" || pose === "catch" || pose === "shoot" || guarding || contesting) {
      data.armL.rotation.x = armL;
      data.armR.rotation.x = armR;
      data.armL.rotation.y = armLY;
      data.armR.rotation.y = armRY;
      data.armL.rotation.z = armLZ;
      data.armR.rotation.z = armRZ;
      data.armL.userData.elbow.rotation.x = elbowL;
      data.armR.userData.elbow.rotation.x = elbowR;
    } else {
      data.armL.rotation.x = ease(data.armL.rotation.x, armL, dt, rate);
      data.armR.rotation.x = ease(data.armR.rotation.x, armR, dt, rate);
      data.armL.rotation.y = ease(data.armL.rotation.y, armLY, dt, rate);
      data.armR.rotation.y = ease(data.armR.rotation.y, armRY, dt, rate);
      data.armL.rotation.z = ease(data.armL.rotation.z, armLZ, dt, rate);
      data.armR.rotation.z = ease(data.armR.rotation.z, armRZ, dt, rate);
      data.armL.userData.elbow.rotation.x = ease(data.armL.userData.elbow.rotation.x, elbowL, dt, rate);
      data.armR.userData.elbow.rotation.x = ease(data.armR.userData.elbow.rotation.x, elbowR, dt, rate);
    }
    const holding = pose === "dribble" || pose === "pass" || pose === "catch" || pose === "shoot" || pose === "dunk" || data.inboundHold;
    if (data.handL) {
      const inbound = Boolean(data.inboundHold);
      if (inbound) {
        data.handL.rotation.set(0.35, -0.35, 0.85);
      } else {
        data.handL.rotation.x = ease(data.handL.rotation.x, holding ? 1.05 : 0.42, dt, 12);
        data.handL.rotation.y = ease(data.handL.rotation.y, holding ? -0.55 : -0.18, dt, 12);
        data.handL.rotation.z = ease(data.handL.rotation.z, holding ? 0.28 : 0.08, dt, 12);
      }
    }
    if (data.handR) {
      const inbound = Boolean(data.inboundHold);
      if (inbound) {
        data.handR.rotation.set(0.35, 0.35, -0.85);
      } else {
        data.handR.rotation.x = ease(data.handR.rotation.x, holding ? 1.12 : 0.42, dt, 12);
        data.handR.rotation.y = ease(data.handR.rotation.y, holding ? 0.55 : 0.18, dt, 12);
        data.handR.rotation.z = ease(data.handR.rotation.z, holding ? -0.28 : -0.08, dt, 12);
      }
    }
    const curl = holding ? 0.85 : 0.28;
    curlHand(data.handL, curl);
    curlHand(data.handR, curl);

    // One full gait cycle contains two steps, so the body rises once for each foot plant.
    const bob = moving ? Math.abs(Math.sin(phase)) * Math.min(0.12, 0.045 + speed * 0.003) : Math.sin(t * 2.2 + fig.position.x) * 0.014;
    fig.position.y = bob + (data.jump || 0);
    const lean = moving ? (guarding ? 0.05 : 0.12) : pose === "dribble" ? 0.07 : pose === "shoot" ? -0.04 : guarding ? 0.04 : 0;
    data.hips.rotation.x = ease(data.hips.rotation.x, lean, dt, 8);
    data.hips.rotation.z = ease(data.hips.rotation.z, moving ? Math.sin(phase) * 0.035 : 0, dt, 8);

    // Face the basket, or the direction of travel. Pose actions keep their chosen yaw.
    let targetYaw = data.faceYaw ?? fig.rotation.y;
    if (pose === "pass" || pose === "catch" || pose === "shoot" || guarding || contesting) {
      targetYaw = data.faceYaw ?? fig.rotation.y;
    } else if (moving && Math.hypot(data.moveX || 0, data.moveZ || 0) > 0.0004) {
      targetYaw = Math.atan2(data.moveX, data.moveZ);
    } else if (dribbleOwner && data.player.id === dribbleOwner) {
      targetYaw = Math.atan2(0 - fig.position.x, ballAttackDir() * HOOP_Z - fig.position.z);
    }
    let yaw = fig.rotation.y;
    let delta = targetYaw - yaw;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    fig.rotation.y = yaw + delta * Math.min(1, dt * 8);
  }

  function openLane() {
    // Bodies between the sideline camera and the play hide the pass, the shot, and the defender.
    if (makeShown && animTime < netHoldUntil) return;
    const passer = livePass?.fromId ? figures.get(livePass.fromId) : null;
    const receiver = livePass?.toId ? figures.get(livePass.toId) : null;
    const shooter = [...figures.values()].find((fig) => fig.userData.pose === "shoot" || fig.userData.pose === "dunk");
    const handler = dribbleOwner ? figures.get(dribbleOwner) : null;
    const focus = passer || shooter || handler;
    const focusX = focus ? focus.position.x : ball.position.x;
    const focusZ = focus ? focus.position.z : ball.position.z;
    const keep = new Set();
    if (livePass?.fromId) keep.add(livePass.fromId);
    if (livePass?.toId) keep.add(livePass.toId);
    if (shooter) keep.add(shooter.userData.player.id);
    if (dribbleOwner) keep.add(dribbleOwner);
    for (const fig of figures.values()) {
      if (fig.userData.guardId && keep.has(fig.userData.guardId)) keep.add(fig.userData.player.id);
    }
    const nearX = receiver ? Math.max(focusX, receiver.position.x) : focusX;
    for (const fig of figures.values()) {
      if (fig.userData.sitting || keep.has(fig.userData.player.id)) continue;
      if (fig.userData.guardId && !(livePass && Math.hypot(fig.position.x - ball.position.x, fig.position.z - ball.position.z) < 3.2)) continue;
      if (fig.userData.pose === "pass" || fig.userData.pose === "catch" || fig.userData.pose === "shoot" || fig.userData.pose === "dunk") continue;
      const onCameraSide = fig.position.x * camSide > 4.2;
      const nearBall = livePass && Math.hypot(fig.position.x - ball.position.x, fig.position.z - ball.position.z) < 3.6;
      const blocks = (livePass && (onCameraSide || nearBall)) || (fig.position.x * camSide > Math.abs(nearX) + 1.4 && Math.abs(fig.position.z - focusZ) < 9);
      if (!blocks) continue;
      // Step off the sight line through the normal movement system. Directly moving
      // the body here made players slide across each other without a stride.
      if (livePass && onCameraSide) fig.userData.tx = camSide * 2.4;
      const clearZ = THREE.MathUtils.clamp(fig.position.z + (fig.position.z >= focusZ ? 7.5 : -7.5), -44, 44);
      fig.userData.tz = clearZ;
    }
  }

  function stickDefense() {
    if (!liveEvent || tipView || freeThrowSign || portraitHold) return;
    if (liveEvent.type === "tip" || liveEvent.type === "period_end" || liveEvent.type === "game_end" || liveEvent.type === "timeout" || liveEvent.type === "freethrow") return;
    const offense = liveEvent.offenseId === home?.id ? home : away;
    const defense = offense === home ? away : home;
    if (!offense || !defense) return;
    const hoop = (attackDir || 1) * HOOP_Z;
    const ballManId = dribbleOwner || livePass?.toId || liveEvent.shooterId;
    const offIds = lineupIds(offense, liveEvent);
    for (const defId of lineupIds(defense, liveEvent)) {
      const defenderFig = figures.get(defId);
      if (!defenderFig || defenderFig.userData.sitting) continue;
      if (liveEvent.type === "turnover" && liveEvent.steal && stealLive && defenderFig.userData.player.id === stealLive.stealerId && dribbleOwner !== stealLive.stealerId) continue;
      const manId = offIds.find((oid) => figures.get(oid)?.userData.player.pos === defenderFig.userData.player.pos);
      const man = manId ? figures.get(manId) : null;
      if (!man) continue;
      const dx = 0 - man.position.x;
      const dz = hoop - man.position.z;
      const len = Math.hypot(dx, dz) || 1;
      const onBall = man.userData.player.id === ballManId;
      const shooting = man.userData.pose === "shoot" || man.userData.pose === "dunk";
      const gapWanted = shooting ? 2.8 : onBall ? 3.05 : 3.2;
      const side = shooting ? 1.85 : onBall ? 1.7 : 1.9;
      // Stand goal-side and a step toward the camera so the defender is in front of his man and the ball stays visible.
      // Stand on the basket side of the man, a step off the camera line so both bodies stay visible.
      const camStep = livePass ? -1.8 : onBall ? -1.35 : -0.9;
      let nx = THREE.MathUtils.clamp(man.position.x + camStep + (onBall ? 0 : (-dz / len) * side * 0.35), -6.5, 13.2);
      // The broadcast camera has to see the defender between the man and the basket, not behind him.
      let nz = man.position.z + Math.sign(hoop - man.position.z || 1) * Math.min(gapWanted, Math.max(2.6, Math.abs(hoop - man.position.z) * 0.5));
      // A defender standing on the passer hides the hands and the ball.
      if (livePass && man.userData.player.id === livePass.fromId) {
        nx = THREE.MathUtils.clamp(man.position.x - 2.6, -6.5, 13.2);
        nz = man.position.z + Math.sign(hoop - man.position.z || 1) * 3.4;
      }
      defenderFig.userData.tx = nx;
      defenderFig.userData.tz = nz;
      defenderFig.userData.guardId = man.userData.player.id;
      const manGap = Math.hypot(defenderFig.position.x - man.position.x, defenderFig.position.z - man.position.z);
      // A defender who is still closing runs; once he is on his man he slides in stance.
      // Snapping him onto the mark made every defensive possession look like skating.
      if (shooting && manGap < 7.2) defenderFig.userData.pose = "contest";
      else if (manGap < 5.4) defenderFig.userData.pose = "guard";
      else defenderFig.userData.pose = "run";
      defenderFig.userData.faceYaw = Math.atan2(man.position.x - defenderFig.position.x, man.position.z - defenderFig.position.z);
    }
  }

  function tick() {
    if (!running || !courtLive) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(tick);
    if (portraitHold) {
      const held = [...figures.values(), ballBoys[1], ballBoys[-1]].find((fig) => fig?.visible);
      if (held?.userData?.armL && held.userData.armR) {
        held.userData.armL.rotation.set(-0.04, 0, -0.24);
        held.userData.armR.rotation.set(-0.04, 0, 0.24);
        held.userData.armL.userData.elbow.rotation.set(0.12, 0, 0);
        held.userData.armR.userData.elbow.rotation.set(0.12, 0, 0);
        if (held.userData.handL) {
          // Palms face forward so the close view sees a hand, not the thin edge.
          // A slight turn shows the thumb and the curl. A hard turn sticks one finger out like a spike.
          held.userData.handL.rotation.set(0.02, 0.08, 0.04);
          held.userData.handR.rotation.set(0.02, -0.08, -0.04);
          curlHand(held.userData.handL, 0.22);
          curlHand(held.userData.handR, 0.22);
          held.userData.handL.userData.fingers?.forEach((finger, i) => { finger.rotation.z = (i - 1.5) * -0.04; });
          held.userData.handR.userData.fingers?.forEach((finger, i) => { finger.rotation.z = (i - 1.5) * -0.04; });
        }
      }
      renderer.render(scene, camera);
      return;
    }
    // A watched game stays at real speed. Motion follows the game clock.
    // A hitch must not jump the play. Motion and the shot stay on the same short step.
    const rawDt = Math.min(0.25, clock.getDelta());
    const dt = pausedFn() ? 0 : rawDt * playbackRate();
    const parent = canvas.parentElement;
    if (parent && (parent.clientWidth !== renderer.domElement.clientWidth || parent.clientHeight !== renderer.domElement.clientHeight)) {
      resize();
    }
    if (dt > 0) animTime += dt;
    const t = animTime;
    if (dt > 0) {
      openLane();
      for (const fig of figures.values()) {
        const tx = THREE.MathUtils.clamp(fig.userData.tx ?? fig.position.x, -23.6, 23.6);
        // The inbounder has to stand behind the baseline. A tighter clamp pulled him back onto the court.
        const outLimit = BASELINE + 3.4;
        const tz = THREE.MathUtils.clamp(fig.userData.tz ?? fig.position.z, -outLimit, outLimit);
        fig.userData.tx = tx;
        fig.userData.tz = tz;
        const dx = tx - fig.position.x;
        const dz = tz - fig.position.z;
        const dist = Math.hypot(dx, dz);
        // Court units are feet. 17 ft/s is a realistic NBA run, not a slow drift.
        const step = Math.min(dist, 17 * dt);
        const fromX = fig.position.x;
        const fromZ = fig.position.z;
        // An inbounder with the ball stands still. A leftover stride reads as a kicked leg.
        if (fig.userData.inboundHold) {
          fig.userData.moveSpeed = 0;
          fig.userData.stepped = 0;
        } else if (dist > 0.28) {
          let stepX = (dx / dist) * step;
          let stepZ = (dz / dist) * step;
          // A dribbler may step back to the spot the play needs. Blocking that step
          // left him frozen past the play, jogging in place or standing under the rim.
          if (fig.userData.pose === "dribble" && fig.userData.player.id === dribbleOwner) {
            // A dribble goes toward the basket this handler is attacking.
            // Using the previous shot's direction left the inbound receiver standing on the baseline.
            const drive = ballAttackDir();
            if (stepZ * drive < 0) stepZ = 0;
            if (Math.abs(stepX) > Math.abs(stepZ) * 1.15) stepX *= 0.35;
            const targetAhead = (tz - fig.position.z) * drive > 0.35;
            if (targetAhead && Math.abs(stepX) > Math.abs(stepZ) && Math.abs(tz - fig.position.z) > 1.2) {
              stepX *= 0.28;
              stepZ = drive * Math.max(Math.abs(stepZ), step * 0.72);
            }
            const nextZ = fig.position.z + stepZ;
            // The inbound starts behind the rim. Only the baseline stops the dribble.
            if ((nextZ - drive * (BASELINE - 0.8)) * drive > 0) {
              stepZ = 0;
              if ((tz - fig.position.z) * drive > 0) stepX = 0;
            }
          }
          fig.position.x += stepX;
          fig.position.z += stepZ;
        }
        fig.userData.fromX = fromX;
        fig.userData.fromZ = fromZ;
      }
      // Players do not occupy the same spot. Two short positional passes keep
      // shoulders, hips, and feet from interpenetrating without a visible teleport.
      const standing = [...figures.values()].filter((fig) => !fig.userData.sitting);
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < standing.length; i++) {
          for (let j = i + 1; j < standing.length; j++) {
            const a = standing[i];
            const b = standing[j];
            const dx = b.position.x - a.position.x;
            const dz = b.position.z - a.position.z;
            const gap = Math.hypot(dx, dz);
            if (gap >= 2.55) continue;
            const angle = (i + 1) * 2.399 + (j + 1) * 1.713;
            const nx = gap > 0.001 ? dx / gap : Math.cos(angle);
            const nz = gap > 0.001 ? dz / gap : Math.sin(angle);
            const push = (2.55 - gap) * 0.5;
            a.position.x -= nx * push;
            a.position.z -= nz * push;
            b.position.x += nx * push;
            b.position.z += nz * push;
          }
        }
      }
      for (const fig of standing) {
        fig.position.x = THREE.MathUtils.clamp(fig.position.x, -23.8, 23.8);
        fig.position.z = THREE.MathUtils.clamp(fig.position.z, -(BASELINE + 3.4), BASELINE + 3.4);
      }
      stickDefense();
      openLane();
      for (const fig of figures.values()) {
        const fromX = fig.userData.fromX ?? fig.position.x;
        const fromZ = fig.userData.fromZ ?? fig.position.z;
        const moveX = fig.position.x - fromX;
        const moveZ = fig.position.z - fromZ;
        const traveled = Math.hypot(moveX, moveZ);
        const instant = traveled / Math.max(dt, 0.001);
        fig.userData.stepped = traveled;
        fig.userData.travelWindow = (fig.userData.travelWindow || 0) * Math.exp(-dt * 7) + traveled;
        fig.userData.moveSpeed = traveled < 0.012 ? 0 : ease(fig.userData.moveSpeed || 0, instant, dt, 8);
        const trail = fig.userData.trail || [];
        trail.push({ x: fig.position.x, z: fig.position.z, t: animTime });
        while (trail.length && animTime - trail[0].t > 0.55) trail.shift();
        fig.userData.trail = trail;
        const net = trail.length ? Math.hypot(fig.position.x - trail[0].x, fig.position.z - trail[0].z) : 0;
        if (traveled > 0.03 && net > 0.18) {
          fig.userData.moveX = moveX;
          fig.userData.moveZ = moveZ;
        } else {
          fig.userData.moveX = 0;
          fig.userData.moveZ = 0;
          fig.userData.moveSpeed = 0;
          fig.userData.travelWindow *= 0.45;
          // Standing still is not a run. The cycle stays off until the player crosses the floor again.
          if (fig.userData.pose === "run") fig.userData.pose = "idle";
        }
        animateLimbs(fig, dt, t);
      }
      for (const boy of [ballBoys[1], ballBoys[-1]]) {
        const dx = (boy.userData.tx ?? boy.position.x) - boy.position.x;
        const dz = (boy.userData.tz ?? boy.position.z) - boy.position.z;
        const dist = Math.hypot(dx, dz);
        const step = Math.min(dist, (boy.userData.carrying || retrieveSign ? 16 : 14) * dt);
        const fromX = boy.position.x;
        const fromZ = boy.position.z;
        if (dist > 0.28) {
          boy.position.x += (dx / dist) * step;
          boy.position.z += (dz / dist) * step;
        }
        const traveled = Math.hypot(boy.position.x - fromX, boy.position.z - fromZ);
        boy.userData.stepped = traveled;
        boy.userData.travelWindow = (boy.userData.travelWindow || 0) * Math.exp(-dt * 7) + traveled;
        boy.userData.moveSpeed = traveled < 0.012 ? 0 : ease(boy.userData.moveSpeed || 0, traveled / Math.max(dt, 0.001), dt, 8);
        const trail = boy.userData.trail || [];
        trail.push({ x: boy.position.x, z: boy.position.z, t: animTime });
        while (trail.length && animTime - trail[0].t > 0.55) trail.shift();
        boy.userData.trail = trail;
        const net = trail.length ? Math.hypot(boy.position.x - trail[0].x, boy.position.z - trail[0].z) : 0;
        if (traveled > 0.03 && net > 0.18) {
          boy.userData.moveX = boy.position.x - fromX;
          boy.userData.moveZ = boy.position.z - fromZ;
        } else {
          boy.userData.moveX = 0;
          boy.userData.moveZ = 0;
          boy.userData.moveSpeed = 0;
          boy.userData.travelWindow *= 0.5;
          // A stopped ball boy plants both feet. A leftover stride reads as a kicked leg.
          if (boy.userData.pose === "run" || boy.userData.pose === "pass") boy.userData.pose = "idle";
          boy.userData.legL.rotation.x = 0.05;
          boy.userData.legR.rotation.x = -0.03;
          boy.userData.legL.userData.knee.rotation.x = 0.12;
          boy.userData.legR.userData.knee.rotation.x = 0.1;
        }
        animateLimbs(boy, dt, t);
      }
    } else {
      // A paused inbound must not freeze a half-swung leg. A jumper keeps the bent knees of the dunk.
      const plant = (fig) => {
        if (!fig?.userData?.legL || fig.userData.sitting) return;
        const pose = fig.userData.pose;
        if (pose === "guard" || pose === "contest" || pose === "shoot" || pose === "dunk" || pose === "pass" || pose === "catch") {
          animateLimbs(fig, 1, animTime);
          return;
        }
        if ((fig.userData.jump || 0) > 0.35) {
          const bend = fig.userData.pose === "dunk" ? 1.18 : 0.72;
          fig.userData.legL.rotation.x = 0.18;
          fig.userData.legR.rotation.x = -0.12;
          fig.userData.legL.userData.knee.rotation.x = bend;
          fig.userData.legR.userData.knee.rotation.x = bend;
          return;
        }
        fig.userData.legL.rotation.x = 0.05;
        fig.userData.legR.rotation.x = -0.03;
        fig.userData.legL.userData.knee.rotation.x = 0.12;
        fig.userData.legR.userData.knee.rotation.x = 0.1;
      };
      for (const fig of figures.values()) {
        plant(fig);
        fig.userData.moveSpeed = 0;
        fig.userData.stepped = 0;
        if (fig.userData.pose === "run") fig.userData.pose = "idle";
        if (fig.userData.inboundHold) animateLimbs(fig, 1, animTime);
      }
      for (const boy of [ballBoys[1], ballBoys[-1]]) {
        plant(boy);
        boy.userData.moveSpeed = 0;
        boy.userData.pose = "idle";
      }
      if (inboundPending && dribbleOwner === inboundPending.playerId) {
        const owner = figures.get(inboundPending.playerId);
        if (owner) {
          owner.updateMatrixWorld(true);
          const left = new THREE.Vector3();
          const right = new THREE.Vector3();
          if (owner.userData.handL?.userData?.palm) {
            left.copy(owner.userData.handL.userData.palm);
            owner.userData.handL.localToWorld(left);
          }
          if (owner.userData.handR?.userData?.palm) {
            right.copy(owner.userData.handR.userData.palm);
            owner.userData.handR.localToWorld(right);
          }
          const mid = left.add(right).multiplyScalar(0.5);
          if (mid.lengthSq() > 0.01) ball.position.copy(mid);
        }
      }
    }
    if (dt > 0) {
      if (ballMode === "dribble" && dribbleOwner) {
        const owner = figures.get(dribbleOwner);
        if (owner) {
          const hand = owner.userData.handR;
          const hold = new THREE.Vector3();
          if (hand?.userData?.palm) {
            hold.copy(hand.userData.palm);
            hand.localToWorld(hold);
          } else if (hand) hand.getWorldPosition(hold);
          else hold.set(owner.position.x, 3.2, owner.position.z);
          // An inbounder holds the ball in front of his body, facing the court.
          // A bounce behind the baseline hides who has it.
          if (inboundPending && dribbleOwner === inboundPending.playerId) {
            owner.userData.inboundHold = true;
            owner.userData.pose = "pass";
            // The ball sits in both hands, in front of the inbounder, so the hold is visible.
            const left = new THREE.Vector3();
            const right = new THREE.Vector3();
            if (owner.userData.handL?.userData?.palm) {
              left.copy(owner.userData.handL.userData.palm);
              owner.userData.handL.localToWorld(left);
            } else owner.userData.handL?.getWorldPosition(left);
            if (owner.userData.handR?.userData?.palm) {
              right.copy(owner.userData.handR.userData.palm);
              owner.userData.handR.localToWorld(right);
            } else owner.userData.handR?.getWorldPosition(right);
            owner.updateMatrixWorld(true);
            if (owner.userData.handL?.userData?.palm) {
              left.copy(owner.userData.handL.userData.palm);
              owner.userData.handL.localToWorld(left);
            }
            if (owner.userData.handR?.userData?.palm) {
              right.copy(owner.userData.handR.userData.palm);
              owner.userData.handR.localToWorld(right);
            }
            const mid = left.clone().add(right).multiplyScalar(0.5);
            if (mid.lengthSq() < 0.01) mid.copy(handPoint(owner, 3.9));
            // The ball sits in the hands. Lifting it off the palms leaves a gap.
            ball.position.set(mid.x, mid.y, mid.z);
            ballDriven = true;
          } else {
            owner.userData.inboundHold = false;
            const wave = Math.sin(t * 8.4);
            const bounce = (wave + 1) * 0.5;
            const radius = BALL_RADIUS;
            // The bottom of the bounce is the floor itself, not a hover height.
            const floor = radius + 0.015;
            const speedNow = owner.userData.moveSpeed || 0;
            const forwardX = Math.sin(owner.rotation.y);
            const forwardZ = Math.cos(owner.rotation.y);
            const rightX = Math.cos(owner.rotation.y);
            const rightZ = -Math.sin(owner.rotation.y);
            const ahead = speedNow > 1.6 ? 0.78 : 0.34;
            const beside = new THREE.Vector3(
              owner.position.x + forwardX * ahead + rightX * 0.58,
              floor,
              owner.position.z + forwardZ * ahead + rightZ * 0.58
            );
            const peak = THREE.MathUtils.clamp(hold.y - radius * 0.16, floor + 1.15, 3.95);
            // Horizontal position follows the hand only near the top. At the bottom the
            // ball is on the floor ahead/right of the dribbler, so the whole motion reads.
            const blend = bounce * bounce * (3 - 2 * bounce);
            const target = new THREE.Vector3(
              THREE.MathUtils.lerp(beside.x, hold.x, blend),
              floor + bounce * (peak - floor),
              THREE.MathUtils.lerp(beside.z, hold.z, blend)
            );
            // A ball arriving from a pass still travels into the dribble instead of teleporting.
            const gap = ball.position.distanceTo(target);
            if (gap > 1.15) {
              const reach = 48 * dt;
              if (gap > reach) ball.position.lerp(target, reach / gap);
              else ball.position.copy(target);
            } else ball.position.copy(target);
            ballDriven = true;
          }
        }
      } else if (ballMode === "guide" && ballGuide) {
        const gap = ball.position.distanceTo(ballGuide);
        const reach = 36 * dt;
        if (gap > reach) ball.position.lerp(ballGuide, reach / gap);
        else ball.position.copy(ballGuide);
      }
      if (makeShown && animTime < netHoldUntil) {
        ballMode = "free";
        dribbleOwner = null;
        ballDriven = true;
      }
      ball.scale.setScalar(livePass ? 1.15 : 1);
      if (livePass?.fromId && livePass?.toId) {
        const from = figures.get(livePass.fromId);
        const to = figures.get(livePass.toId);
        if (from && to) {
          const holding = from.userData.passPhase !== "release";
          if (holding || ball.position.y < 3.4) {
            if (holding) {
              const left = handPoint(from, 4.5);
              const right = handPoint(from, 4.5);
              from.updateMatrixWorld(true);
              const palmL = from.userData.handL ? from.userData.handL.localToWorld(from.userData.handL.userData.palm.clone()) : left;
              const palmR = from.userData.handR ? from.userData.handR.localToWorld(from.userData.handR.userData.palm.clone()) : right;
              ball.position.copy(palmL).add(palmR).multiplyScalar(0.5);
              ball.position.y = Math.max(ball.position.y, 4.15);
            } else {
              ball.position.y = Math.max(ball.position.y, 4.25);
            }
          }
        }
      }
      ball.rotation.x += dt * 5;
      ball.rotation.z += dt * 2.4;
      updateCrowd(dt, t);
      updateNetVisuals(dt);
      applyCamera(dt);
    } else {
      stickDefense();
      for (const fig of figures.values()) animateLimbs(fig, 0, animTime);
      // Snap the courtside frame while paused so the held ball stays centered.
      ball.scale.setScalar(livePass ? 1.15 : 1);
      updateNetVisuals(0);
      applyCamera(0);
    }
    renderer.render(scene, camera);
  }

  function passKindFor(from, to, seed = 0) {
    const dist = from && to ? Math.hypot(from.position.x - to.position.x, from.position.z - to.position.z) : 12;
    void dist;
    void seed;
    // A watched pass is a chest pass. An overhead hold reads as a shot.
    return "chest";
  }

  function lerpBall(from, to, u, arc = 0, kind = null) {
    ballMode = "free";
    ballGuide = null;
    ballDriven = true;
    // The first part of a pass stays in the hands so the push is visible. A ball that leaves at once reads as a toss.
    const held = kind === "chest" || kind === "bounce" || kind === "overhead";
    const travel = held ? Math.max(0, (u - 0.3) / 0.7) : u;
    ball.position.lerpVectors(from, to, travel);
    if (kind === "bounce") {
      // A bounce pass drops to the floor, then comes up into the hands.
      const floor = BALL_RADIUS + 0.05;
      const base = from.y + (to.y - from.y) * travel;
      const dip = travel < 0.55 ? travel / 0.55 : (1 - travel) / 0.45;
      ball.position.y = travel <= 0 ? from.y : base + (floor - base) * Math.sin(Math.PI * Math.min(1, Math.max(0, dip)));
    } else if (kind === "overhead") {
      ball.position.y = from.y + (to.y - from.y) * travel + Math.sin(Math.PI * travel) * Math.max(arc, 1.35);
    } else if (kind === "chest") {
      // A chest pass leaves the hands and travels. A flat line disappears between the bodies.
      ball.position.y = from.y + (to.y - from.y) * travel + Math.sin(Math.PI * travel) * 0.42;
    } else {
      ball.position.y = from.y + (to.y - from.y) * u + Math.sin(Math.PI * u) * arc;
    }
  }

  function passChest(fig, kind = "chest", toward = null) {
    if (!fig) return new THREE.Vector3(0, 4.2, 0);
    const yaw = toward
      ? Math.atan2(toward.position.x - fig.position.x, toward.position.z - fig.position.z)
      : fig.rotation.y;
    const reach = kind === "overhead" ? 0.7 : 1.35;
    const y = kind === "overhead" ? (fig.userData.hipY || 3.4) + 2.9 : 4.55;
    return new THREE.Vector3(
      fig.position.x + Math.sin(yaw) * reach,
      y + (fig.position.y || 0),
      fig.position.z + Math.cos(yaw) * reach
    );
  }

  function drivePass(from, to, u, kind) {
    if (!from || !to) return kind || "chest";
    const passKind = kind === "bounce" ? "chest" : (kind || "chest");
    from.userData.pose = "pass";
    from.userData.passKind = passKind;
    from.userData.passPhase = u < 0.3 ? "hold" : "release";
    from.userData.passProgress = u;
    to.userData.pose = "catch";
    // Turn the passer a little toward the sideline so both hands and the ball stay visible.
    const passYaw = Math.atan2(to.position.x - from.position.x, to.position.z - from.position.z);
    from.userData.faceYaw = passYaw + (from.userData.passPhase === "release" ? 0.12 : 0.42);
    to.userData.faceYaw = Math.atan2(from.position.x - to.position.x, from.position.z - to.position.z);
    from.rotation.y = from.userData.faceYaw;
    livePass = { fromId: from.userData.player.id, toId: to.userData.player.id };
    ballMode = "free";
    dribbleOwner = null;
    lerpBall(passChest(from, passKind, to), passChest(to, "chest", from), u, passKind === "overhead" ? 1.35 : 0.2, passKind);
    return passKind;
  }

  function markPass(fig, to, seed = 0) {
    if (!fig) return "chest";
    const kind = passKindFor(fig, to, seed);
    fig.userData.pose = "pass";
    fig.userData.passKind = kind;
    return kind;
  }

  function guideBall(x, y, z) {
    ballMode = "guide";
    dribbleOwner = null;
    ballDriven = true;
    if (!ballGuide) ballGuide = new THREE.Vector3(x, y, z);
    else ballGuide.set(x, y, z);
  }

  async function animate(duration, fn) {
    let elapsed = 0;
    let last = performance.now();
    return new Promise((resolve) => {
      const step = (now) => {
        // Cap the step so a slow frame cannot skip a free throw or a shot.
        const delta = Math.min(250, now - last);
        if (!pausedFn()) elapsed += delta * playbackRate();
        last = now;
        const u = Math.min(1, elapsed / Math.max(16, duration));
        try {
          fn(u, elapsed);
        } catch (err) {
          console.warn("play step failed", err);
        }
        if (u < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  function handPoint(fig, y = 4.4) {
    if (!fig) return new THREE.Vector3(0, y, 0);
    const hand = fig.userData.handR || fig.userData.handL;
    if (hand) {
      const point = new THREE.Vector3();
      if (hand.userData.palm) point.copy(hand.userData.palm);
      hand.localToWorld(point);
      if (point.y < 1) point.y = y;
      return point;
    }
    return new THREE.Vector3(
      fig.position.x + Math.sin(fig.rotation.y) * 0.7,
      y,
      fig.position.z + Math.cos(fig.rotation.y) * 0.7
    );
  }

  function freezePlay() {
    ballMode = "free";
    dribbleOwner = null;
    shotAnchor = null;
    stealLive = null;
    livePass = null;
    guideBall(ball.position.x, BALL_RADIUS, ball.position.z);
    for (const boy of [ballBoys[1], ballBoys[-1]]) {
      boy.userData.tx = boy.userData.homeX;
      boy.userData.tz = boy.userData.homeZ;
    }
    for (const fig of figures.values()) {
      fig.userData.jump = 0;
      fig.userData.moveSpeed = 0;
      if (fig.userData.sitting) {
        fig.userData.pose = "sit";
        continue;
      }
      fig.userData.tx = fig.position.x;
      fig.userData.tz = fig.position.z;
      fig.userData.pose = "idle";
    }
  }

  function periodIsOver(event, nextEvent) {
    if (!event) return false;
    if (event.type === "freethrow" && event.attempt < event.fta) return false;
    if (nextEvent?.type === "freethrow") return false;
    if ((event.clock ?? 1) > 0.05) return false;
    if (!nextEvent) return event.type === "period_end" || event.type === "game_end";
    return nextEvent.type === "period_end" || nextEvent.type === "game_end" || nextEvent.type === "substitution" || nextEvent.period !== event.period;
  }

  function holdBall(fig) {
    if (!fig) return;
    // Ownership changes, but the ball still has to travel to that player's hands.
    ballMode = "dribble";
    ballGuide = null;
    dribbleOwner = fig.userData.player.id;
    fig.userData.pose = "dribble";
    fig.userData.passPhase = null;
    fig.userData.passProgress = null;
    // A finished pass must not leave the passer frozen in the push.
    for (const other of figures.values()) {
      if (other !== fig && (other.userData.pose === "pass" || other.userData.pose === "catch")) {
        other.userData.pose = "idle";
      }
    }
    shotAnchor = null;
    ballDriven = true;
    livePass = null;
  }

  function holdInbound(fig, scoredSign) {
    if (!fig) return;
    holdBall(fig);
    fig.userData.inboundHold = true;
    fig.userData.moveSpeed = 0;
    fig.userData.stepped = 0;
    fig.userData.legL.rotation.x = 0.05;
    fig.userData.legR.rotation.x = -0.03;
    fig.userData.legL.userData.knee.rotation.x = 0.12;
    fig.userData.legR.userData.knee.rotation.x = 0.1;
    fig.userData.faceYaw = Math.atan2(0, -scoredSign);
    fig.userData.tx = 7.2;
    fig.userData.tz = scoredSign * (BASELINE + 2.6);
    if (Math.hypot(fig.position.x - 7.2, fig.position.z - scoredSign * (BASELINE + 2.6)) < 0.7) {
      fig.position.x = 7.2;
      fig.position.z = scoredSign * (BASELINE + 2.6);
    }
    fig.userData.moveSpeed = 0;
    fig.userData.stepped = 0;
    fig.userData.legL.rotation.x = 0.06;
    fig.userData.legR.rotation.x = -0.04;
    fig.userData.legL.userData.knee.rotation.x = 0.14;
    fig.userData.legR.userData.knee.rotation.x = 0.12;
    ballMode = "dribble";
    fig.userData.pose = "pass";
    // Pose the arms before reading the palms. A stale hand position leaves the ball off the fingers.
    animateLimbs(fig, 1, animTime);
    fig.updateMatrixWorld(true);
    const left = new THREE.Vector3();
    const right = new THREE.Vector3();
    if (fig.userData.handL?.userData?.palm) {
      left.copy(fig.userData.handL.userData.palm);
      fig.userData.handL.localToWorld(left);
    } else fig.userData.handL?.getWorldPosition(left);
    if (fig.userData.handR?.userData?.palm) {
      right.copy(fig.userData.handR.userData.palm);
      fig.userData.handR.localToWorld(right);
    } else fig.userData.handR?.getWorldPosition(right);
    const mid = left.clone().add(right).multiplyScalar(0.5);
    if (mid.lengthSq() < 0.01) mid.copy(handPoint(fig, 3.9));
    ball.position.set(mid.x, mid.y, mid.z);
    fig.userData.pose = "pass";
  }

  function boyClearOfInbound(boy, inbounder, scoredSign) {
    if (!boy || !inbounder) return true;
    const gap = Math.hypot(boy.position.x - inbounder.position.x, boy.position.z - inbounder.position.z);
    // In front means between the inbounder and the court, where the pass has to travel.
    const inFront = (inbounder.position.z - boy.position.z) * scoredSign > 0.2
      && Math.abs(boy.position.x - inbounder.position.x) < 8;
    const inLane = Math.abs(boy.position.x - inbounder.position.x) < 7
      && Math.abs(boy.position.z - inbounder.position.z) < 10;
    return gap >= 13.5 && !inFront && !inLane;
  }

  function retrieveMadeBall(scoredSign, inboundTeam, stopT, event) {
    retrieveSign = scoredSign;
    const boy = ballBoys[scoredSign > 0 ? 1 : -1];
    const otherBoy = ballBoys[scoredSign > 0 ? -1 : 1];
    if (otherBoy) {
      otherBoy.userData.tx = otherBoy.userData.homeX;
      otherBoy.userData.tz = otherBoy.userData.homeZ;
    }
    const inbounder = figures.get(onCourtId(inboundTeam, event, "PG"));
    const hoopZ = scoredSign * HOOP_Z;
    // The inbounder stands behind the baseline, at the back of the court.
    const baseZ = scoredSign * (BASELINE + 2.6);
    // Once the inbounder has the ball, keep it there. Clearing the owner every frame made the ball look loose.
    if (inbounder && dribbleOwner === inbounder.userData.player.id) {
      holdInbound(inbounder, scoredSign);
      boy.userData.carrying = false;
      // Park the ball boy on the far sideline. Standing beside the inbounder hid the hold.
      boy.userData.tx = boy.userData.homeX;
      boy.userData.tz = boy.userData.homeZ;
      // If the handoff left him beside the inbounder, send him straight to the sideline.
      if (!boyClearOfInbound(boy, inbounder, scoredSign) || (boy.position.z - scoredSign * BASELINE) * scoredSign < 1.2) {
        // A boy still in front of the inbounder, or still on the court, leaves the lane now.
        const side = scoredSign >= 0 ? 1 : -1;
        boy.position.x = side * 22.2;
        boy.position.z = scoredSign * (BASELINE + 8.2);
        boy.userData.tx = boy.position.x;
        boy.userData.tz = boy.position.z;
        boy.userData.pose = "idle";
        boy.userData.moveSpeed = 0;
      }
      return;
    }
    ballMode = "free";
    dribbleOwner = null;
    shotAnchor = null;
    if (inbounder) {
      inbounder.userData.tx = 7.2;
      inbounder.userData.tz = baseZ;
      const inboundGap = Math.hypot(inbounder.position.x - 7.2, inbounder.position.z - baseZ);
      inbounder.userData.pose = inboundGap > 0.45 ? "run" : "idle";
      inbounder.userData.faceYaw = Math.atan2(0, -scoredSign);
    }
    // The boy stays on his sideline for the whole inbound. Walking the ball out put him in front of the inbounder.
    const side = scoredSign >= 0 ? 1 : -1;
    boy.userData.carrying = false;
    boy.userData.tx = side * 22.2;
    boy.userData.tz = scoredSign * (BASELINE + 8.2);
    boy.userData.pose = Math.hypot(boy.position.x - boy.userData.tx, boy.position.z - boy.userData.tz) > 0.6 ? "run" : "idle";
    if ((boy.position.z - scoredSign * BASELINE) * scoredSign < 1.2 || (inbounder && Math.hypot(boy.position.x - inbounder.position.x, boy.position.z - inbounder.position.z) < 14)) {
      boy.position.x = side * 22.2;
      boy.position.z = scoredSign * (BASELINE + 8.2);
      boy.userData.tx = boy.position.x;
      boy.userData.tz = boy.position.z;
      boy.userData.pose = "idle";
    }
    const inboundReady = Boolean(inbounder && Math.abs(inbounder.position.z) >= BASELINE + 1.4);
    if (inboundReady) {
      holdInbound(inbounder, scoredSign);
      return;
    }
    guideBall(7.2, BALL_RADIUS, baseZ);
  }

  function nearestInboundMate(inboundTeam, inbounder, event) {
    const mates = lineupIds(inboundTeam, event)
      .filter((id) => id !== inbounder.userData.player.id)
      .map((id) => figures.get(id))
      .filter(Boolean);
    mates.sort((a, b) => Math.hypot(a.position.x - inbounder.position.x, a.position.z - inbounder.position.z)
      - Math.hypot(b.position.x - inbounder.position.x, b.position.z - inbounder.position.z));
    return mates[0] || null;
  }

  function advanceInbound(scoredSign, inboundTeam, defendTeam, event) {
    if (inboundDone) {
      inboundPending = null;
      inboundPass = null;
      return true;
    }
    if (!inboundPending) return true;
    layoutInbound(scoredSign, inboundTeam, defendTeam, event);
    const inbounder = figures.get(inboundPending.playerId);
    if (!inboundPass) retrieveMadeBall(scoredSign, inboundTeam, 0, event);
    const holding = Boolean(inbounder && dribbleOwner === inbounder.userData.player.id && Math.abs(inbounder.position.z) >= BASELINE + 1.2);
    if (holding && inbounder) holdInbound(inbounder, scoredSign);
    if (holding && !inboundHoldAt) inboundHoldAt = animTime;
    // Hold the ball behind the baseline long enough to see it, then pass it in.
    const boyNow = ballBoys[scoredSign > 0 ? 1 : -1];
    const boyClear = !inbounder || boyClearOfInbound(boyNow, inbounder, scoredSign);
    if (holding && inboundHoldAt && animTime - inboundHoldAt > 1.05 && boyClear && !inboundPass && inbounder) {
      const receiver = nearestInboundMate(inboundTeam, inbounder, event);
      if (receiver) {
        inbounder.userData.inboundHold = false;
        inboundPass = {
          from: inbounder,
          to: receiver,
          at: animTime,
          start: ball.position.clone(),
        };
        ballMode = "free";
        dribbleOwner = null;
        inboundPass.kind = markPass(inbounder, receiver, event?.index || 0);
        livePass = { fromId: inbounder.userData.player.id, toId: receiver.userData.player.id };
      }
    }
    if (inboundPass?.from && inboundPass?.to) {
      const u = Math.min(1, (animTime - inboundPass.at) / 1.0);
      const inboundKind = inboundPass.kind || markPass(inboundPass.from, inboundPass.to, event?.index || 0);
      drivePass(inboundPass.from, inboundPass.to, u, inboundKind);
      if (u >= 1) {
        holdBall(inboundPass.to);
        if (inboundPass.from) inboundPass.from.userData.inboundHold = false;
        inboundPass.to.userData.inboundHold = false;
        livePass = null;
        inboundPending = null;
        retrieveSign = 0;
        inboundPass = null;
        inboundHoldAt = 0;
        inboundDone = true;
        // The team that was scored on now attacks the other basket.
        attackDir = -scoredSign;
        outletHoldAt = animTime;
        return true;
      }
    }
    return false;
  }

  async function settleInbound(scoredSign, inboundTeam, defendTeam, event) {
    if (!inboundPending) return;
    const started = performance.now();
    while (performance.now() - started < 9000 && inboundPending) {
      if (!pausedFn() && advanceInbound(scoredSign, inboundTeam, defendTeam, event)) return;
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  }

  function runOutlet(newOffense, newDefense, newSign, event) {
    // After the inbound or the rebound, the ball keeps moving. A handler who stands on the ball is a stall.
    attackDir = newSign;
    if (outletPass?.from && outletPass?.to) {
      const u = Math.min(1, (animTime - outletPass.at) / 1.25);
      ballMode = "free";
      dribbleOwner = null;
      const outletKind = outletPass.kind || markPass(outletPass.from, outletPass.to, event?.index || 0);
      drivePass(outletPass.from, outletPass.to, u, outletKind);
      if (u >= 1) {
        holdBall(outletPass.to);
        outletPass = null;
        outletHoldAt = animTime;
        livePass = null;
      }
      return;
    }
    const handler = dribbleOwner ? figures.get(dribbleOwner) : null;
    const offenseIds = lineupIds(newOffense, event);
    if (handler && offenseIds.includes(handler.userData.player.id)) {
      handler.userData.inboundHold = false;
      handler.userData.pose = "dribble";
      const top = newSign * (HOOP_Z - 26);
      const ahead = (top - handler.position.z) * newSign > 1.2;
      handler.userData.tx = ahead ? handler.position.x * 0.4 : handler.position.x;
      handler.userData.tz = ahead ? handler.position.z + newSign * 8 : handler.position.z + newSign * 1.6;
      handler.userData.faceYaw = Math.atan2(-handler.position.x * 0.15, newSign * HOOP_Z - handler.position.z);
      if (!outletHoldAt) outletHoldAt = animTime;
      if (animTime - outletHoldAt > 0.32) {
        let mate = null;
        let best = 1.4;
        for (const id of offenseIds) {
          const fig = figures.get(id);
          if (!fig || fig === handler) continue;
          const d = Math.hypot(fig.position.x - handler.position.x, fig.position.z - handler.position.z);
          // Pass ahead, toward the basket this team is attacking.
          const aheadMate = (fig.position.z - handler.position.z) * newSign > -2;
          if (aheadMate && d > best) {
            best = d;
            mate = fig;
          }
        }
        if (!mate) {
          for (const id of offenseIds) {
            const fig = figures.get(id);
            if (!fig || fig === handler) continue;
            const d = Math.hypot(fig.position.x - handler.position.x, fig.position.z - handler.position.z);
            if (d > best) {
              best = d;
              mate = fig;
            }
          }
        }
        // A rebounder boxed in by teammates still has to pass. Waiting for a 3-foot gap left him standing on the ball.
        if (!mate) {
          mate = offenseIds.map((id) => figures.get(id)).find((fig) => fig && fig !== handler) || null;
        }
        if (mate) {
          outletPass = { from: handler, to: mate, at: animTime, start: handPoint(handler, 4.5).clone(), kind: markPass(handler, mate, event?.index || 0) };
          outletHoldAt = 0;
        }
      }
    }
    for (const id of offenseIds) {
      const fig = figures.get(id);
      if (!fig || fig === handler) continue;
      fig.userData.tx = fig.position.x * 0.82;
      fig.userData.tz = fig.position.z + newSign * 6.5;
      if ((fig.userData.tz - newSign * (BASELINE - 3)) * newSign > 0) fig.userData.tz = newSign * (BASELINE - 3);
      fig.userData.pose = "run";
      fig.userData.faceYaw = Math.atan2(-fig.position.x * 0.1, newSign * HOOP_Z - fig.position.z);
    }
    for (const id of lineupIds(newDefense, event)) {
      const fig = figures.get(id);
      if (!fig) continue;
      fig.userData.tx = fig.position.x * 0.85;
      fig.userData.tz = fig.position.z + newSign * 5.5;
      if ((fig.userData.tz - newSign * (BASELINE - 4)) * newSign > 0) fig.userData.tz = newSign * (BASELINE - 4);
      fig.userData.pose = "run";
    }
  }

  function sendUnit(team, onOffense, sign, t = 0) {
    for (const spot of spots(team, onOffense, sign, liveEvent)) {
      const fig = figures.get(spot.id);
      if (!fig) continue;
      fig.userData.homeX = spot.x;
      fig.userData.homeZ = spot.z;
      fig.userData.tx = spot.x;
      fig.userData.tz = spot.z;
      fig.userData.pose = "run";
      fig.userData.faceYaw = Math.atan2(-spot.x * 0.2, sign * HOOP_Z - spot.z);
    }
    if (!onOffense) {
      stickDefense();
      for (const id of lineupIds(team, liveEvent)) {
        const fig = figures.get(id);
        if (!fig || fig.userData.tx == null) continue;
        const gap = Math.hypot(fig.position.x - fig.userData.tx, fig.position.z - fig.userData.tz);
        fig.userData.pose = gap > 1.1 ? "run" : "guard";
      }
    }
  }

  function layoutInbound(scoredSign, inboundTeam, defendTeam, event) {
    const inboundId = onCourtId(inboundTeam, event, "PG");
    const lanes = [-17.5, -7.5, 8.5, 17];
    let lane = 0;
    for (const id of lineupIds(inboundTeam, event)) {
      const fig = figures.get(id);
      if (!fig) continue;
      if (id === inboundId) {
        fig.userData.tx = 7.2;
        fig.userData.tz = scoredSign * (BASELINE + 2.6);
        fig.userData.faceYaw = Math.atan2(0, -scoredSign);
      } else {
        fig.userData.tx = lanes[lane] || 0;
        fig.userData.tz = scoredSign * (BASELINE - 8.5 - lane * 2.6);
        fig.userData.faceYaw = Math.atan2(0, -scoredSign);
        lane += 1;
      }
      const inboundGap = Math.hypot(fig.position.x - fig.userData.tx, fig.position.z - fig.userData.tz);
      fig.userData.pose = inboundGap > 0.55 ? "run" : "idle";
    }
    lineupIds(defendTeam, event).forEach((id, i) => {
      const fig = figures.get(id);
      if (!fig) return;
      fig.userData.tx = [-13, -4.5, 5.5, 14, 0.5][i] || 0;
      fig.userData.tz = scoredSign * (BASELINE - 15 - (i % 2) * 3.5);
      const defendGap = Math.hypot(fig.position.x - fig.userData.tx, fig.position.z - fig.userData.tz);
      fig.userData.pose = defendGap > 0.55 ? "run" : "idle";
      fig.userData.faceYaw = Math.atan2(0, scoredSign);
    });
  }

  function buildPassChain(event, offense) {
    const ids = lineupIds(offense, event);
    const shooterId = event.shooterId && ids.includes(event.shooterId) ? event.shooterId : ids[0];
    const startId = event.passerId && ids.includes(event.passerId) && event.passerId !== shooterId
      ? event.passerId
      : (ids.find((id) => id !== shooterId) || shooterId);
    const chain = [startId];
    const mid = ids.find((id) => id !== startId && id !== shooterId);
    if (mid) chain.push(mid);
    if (shooterId && chain[chain.length - 1] !== shooterId) chain.push(shooterId);
    if (chain.length < 2) {
      const other = ids.find((id) => id !== chain[0]);
      if (other) {
        chain.push(other);
        if (shooterId && chain[chain.length - 1] !== shooterId) chain.push(shooterId);
      }
    }
    return chain;
  }

  let rimPrevY = null;
  function noteMake(sign) {
    // The score can change only after the ball is shown inside the rim, dropping through.
    // A long frame can jump the ball from above the rim to the floor. That crossing still counts.
    const y = ball.position.y;
    const inRim = Math.abs(ball.position.x) < 0.85 && Math.abs(ball.position.z - sign * HOOP_Z) < 0.85;
    // The rim is at 10 feet and the net ends near 8.0. The make is shown while the ball is in the net.
    const inside = y < 9.72 && y > 8.15;
    const crossed = rimPrevY != null && rimPrevY >= 9.72 && y < 9.72;
    if (inRim && (inside || crossed)) {
      if (!makeShown) {
        netShake = 1;
        netAge = 0;
        netHoldSign = sign;
        netHoldUntil = animTime + 0.9;
      }
      makeShown = true;
      rimReached = true;
    }
    rimPrevY = y;
  }

  function dropThroughRim(sign, u) {
    ballMode = "free";
    ballGuide = null;
    dribbleOwner = null;
    // Through the rim and into the net first. Then out the bottom onto the floor.
    const t = Math.min(1, Math.max(0, u));
    const held = Math.min(1, t / 0.78);
    const fall = t <= 0.78 ? 0 : (t - 0.78) / 0.22;
    // Hold the ball inside the net, below the rim, so the make and the moving net stay visible.
    const yIn = 9.02;
    let y = t <= 0.78
      ? 9.78 - held * (9.78 - yIn)
      : Math.max(BALL_RADIUS, yIn - fall * (yIn - BALL_RADIUS));
    ball.position.set(0, y, sign * HOOP_Z);
    ballDriven = true;
    noteMake(sign);
  }

  function startBreakMotion() {
    freezePlay();
  }

  function shotFlightSeconds(event) {
    if (event.shotType === "dunk") return 0.92;
    if (event.shotType === "layup") return 0.7;
    if (event.shotType === "three") return 1.05;
    return 0.85;
  }

  function lineUpFreeThrow(event, offense, defense, sign, shooter, shooting = false) {
    const standZ = sign * (BASELINE - 19.55);
    const used = new Set(shooter ? [shooter.userData.player.id] : []);
    const offIds = lineupIds(offense, event).filter((id) => !used.has(id));
    const defIds = lineupIds(defense, event).filter((id) => !used.has(id));
    // NBA free throw: both sides of the lane, defense nearest the basket, then offense, alternating.
    const trip = tripIndex + (event.attempt || 1);
    const jitter = ((trip % 5) - 2) * 2.85;
    const lane = [
      { id: defIds[0], x: -6.15 - jitter, dist: 6.3 + (trip % 3) * 0.35 },
      { id: defIds[1], x: 6.15 + jitter, dist: 6.5 - (trip % 3) * 0.28 },
      { id: offIds[0], x: -6.55 + jitter * 0.6, dist: 9.1 + ((trip + 1) % 3) * 0.42 },
      { id: offIds[1], x: 6.55 - jitter * 0.6, dist: 9.3 - ((trip + 2) % 3) * 0.36 },
      { id: defIds[2], x: -6.25 - jitter * 0.7, dist: 11.9 + (trip % 4) * 0.28 },
      { id: defIds[3], x: 6.25 + jitter * 0.7, dist: 12.1 - (trip % 4) * 0.22 },
    ];
    for (const slot of lane) {
      if (!slot.id || used.has(slot.id)) continue;
      const fig = figures.get(slot.id);
      if (!fig) continue;
      used.add(slot.id);
      fig.userData.tx = slot.x;
      fig.userData.tz = sign * (BASELINE - slot.dist);
      fig.userData.pose = Math.hypot(fig.position.x - slot.x, fig.position.z - fig.userData.tz) > 0.55 ? "run" : "idle";
      fig.userData.faceYaw = Math.atan2(0 - slot.x, sign * HOOP_Z - fig.userData.tz);
    }
    let extra = 0;
    for (const id of [...offIds, ...defIds]) {
      if (used.has(id)) continue;
      const fig = figures.get(id);
      if (!fig) continue;
      used.add(id);
      const side = extra % 2 === 0 ? -1 : 1;
      fig.userData.tx = side * (14.8 + (extra % 3) * 0.7 + jitter);
      fig.userData.tz = standZ - sign * (6.8 + (extra % 2) * 1.8 + jitter);
      fig.userData.pose = Math.hypot(fig.position.x - fig.userData.tx, fig.position.z - fig.userData.tz) > 0.55 ? "run" : "idle";
      fig.userData.faceYaw = Math.atan2(0 - fig.position.x, sign * HOOP_Z - fig.position.z);
      extra += 1;
    }
    if (shooter) {
      const away = Math.hypot(shooter.position.x, shooter.position.z - standZ);
      const standShift = ((tripIndex + (event.attempt || 1)) % 5 - 2) * 2.45;
      shooter.userData.tx = standShift;
      shooter.userData.tz = standZ + sign * ((((event.attempt || 1) + tripIndex) % 3) - 1) * 0.85;
      shooter.userData.faceYaw = Math.atan2(0 - shooter.position.x, sign * HOOP_Z - shooter.position.z);
      if (shooting) {
        shooter.userData.pose = "shoot";
      } else {
        // Walk to the line. A dribble pose would refuse the step back from the rim.
        shooter.userData.pose = away > 1.15 ? "run" : "dribble";
      }
    }
    return standZ;
  }

  async function playFreeThrow(event, durationMs, nextEvent, offense, defense, sign) {
    const shooter = figures.get(event.shooterId);
    const rebounder = figures.get(event.rebounderId);
    const totalSec = Math.max(4.8, durationMs / 1000);
    const rim = new THREE.Vector3(0, 9.78, sign * HOOP_Z);
    const missSide = ((event.index || 0) + (event.attempt || 1)) % 2 === 0 ? 1 : -1;
        const miss = new THREE.Vector3(missSide * 1.15, 10.15, sign * (HOOP_Z - 0.15));
    // Keep the release, flight, and result inside the stoppage even if the walk runs long.
    const flightLen = 1.2;
    const resultLen = 1.7;
    const latestStart = Math.max(2.2, totalSec - 0.75 - 0.55 - flightLen - resultLen - 0.35);
    let phase = "";
    let phaseFrom = ball.position.clone();
    let dribbleAt = null;
    let gatherAt = null;
    let flightAt = null;
    let resultAt = null;
    const enter = (name) => {
      if (phase === name) return;
      phase = name;
      phaseFrom = ball.position.clone();
    };

    setCamera("sideline");
    rimReached = false;
    inboundPending = null;
    retrieveSign = 0;
    freeThrowSign = sign;
    camZ = sign * (BASELINE - 19.55);
    lineUpFreeThrow(event, offense, defense, sign, shooter);

    await animate(durationMs, (_u, elapsed) => {
      const t = elapsed / 1000;
      const shooting = phase === "ftgather" || phase === "ftflight" || phase === "ftresult";
      const standZ = lineUpFreeThrow(event, offense, defense, sign, shooter, shooting);
      const atLine = Boolean(shooter && Math.hypot(shooter.position.x, shooter.position.z - standZ) < 1.35);
      const hand = shooter ? handPoint(shooter, 3.6) : null;
      const ballNear = Boolean(hand && ball.position.distanceTo(hand) < 1.7);
      const ready = atLine && ballNear;
      const mustShoot = t >= latestStart;

      if (dribbleAt == null && !ready && !mustShoot) {
        enter("ftwalk");
        if (shooter && hand) guideBall(hand.x, Math.max(1.15, hand.y - 0.35), hand.z);
        return;
      }

      if (dribbleAt == null) dribbleAt = t;
      if (gatherAt == null) gatherAt = dribbleAt + 0.75;
      if (flightAt == null) flightAt = gatherAt + 0.55;

      // Once the shooter is set, dribble, gather, shoot, and show the result.
      if (t < gatherAt) {
        enter("ftdribble");
        if (shooter) {
          holdBall(shooter);
          shooter.userData.pose = atLine ? "dribble" : "run";
          shooter.userData.tx = 0;
          shooter.userData.tz = standZ;
        }
        return;
      }

      if (t < flightAt) {
        enter("ftgather");
        ballMode = "free";
        dribbleOwner = null;
        ballGuide = null;
        if (shooter) {
          shooter.userData.pose = "shoot";
          shooter.userData.jump = Math.sin(Math.min(1, (t - gatherAt) / 0.55) * Math.PI) * 0.22;
          shooter.userData.faceYaw = Math.atan2(0 - shooter.position.x, sign * HOOP_Z - shooter.position.z);
        }
        const release = shooter ? handPoint(shooter, 7.4) : new THREE.Vector3(0, 7.2, standZ);
        release.y = Math.max(7.15, release.y);
        lerpBall(phaseFrom, release, Math.min(1, (t - gatherAt) / 0.55), 0.35);
        return;
      }

      if (t < flightAt + flightLen) {
        enter("ftflight");
        if (shooter) {
          shooter.userData.pose = "shoot";
          shooter.userData.jump = 0;
        }
        const u = Math.min(1, (t - flightAt) / flightLen);
        shotReleased = true;
        pendingMake = { sign, shooterId: event.shooterId, shotType: "freethrow", kind: "freethrow" };
        lerpBall(phaseFrom, event.made ? rim : miss, u, 3.8);
        if (event.made) noteMake(sign);
        else if (u > 0.92) playShown = true;
        return;
      }

      enter("ftresult");
      if (event.made) noteMake(sign);
      else playShown = true;
      if (shooter) {
        shooter.userData.pose = "shoot";
        shooter.userData.jump = 0;
      }
      if (resultAt == null) resultAt = t;
      const since = t - resultAt;
      if (event.made && since < resultLen) {
        const drop = Math.min(1, since / 1.55);
        dropThroughRim(sign, drop);
        reactCrowd("make");
        return;
      }
      if (!event.made && since < resultLen) {
        const u = Math.min(1, since / resultLen);
        ballMode = "free";
        ballGuide = null;
        // The miss hits the rim and kicks away. It does not sit on the iron.
        ball.position.lerp(
          new THREE.Vector3(miss.x + missSide * (1.1 + u * 1.8), Math.max(BALL_RADIUS, 9.4 - u * 6.4), miss.z - sign * (0.4 + u * 2.4)),
          0.72
        );
        return;
      }

      const last = event.attempt === event.fta;
      if (periodIsOver(event, nextEvent)) {
        freezePlay();
        return;
      }
      if (!last) {
        if (shooter) {
          const back = handPoint(shooter, 3.4);
          if (ball.position.distanceTo(back) > 1.45) guideBall(back.x, Math.max(1.2, back.y), back.z);
          else holdBall(shooter);
        }
        return;
      }
      if (event.made) {
        if (nextEvent?.type !== "freethrow" && !inboundDone) {
          inboundPending = inboundPending || { scoredSign: sign, playerId: onCourtId(defense, event, "PG") };
          layoutInbound(sign, defense, offense, event);
          // The free throw is over. Leave the line so the camera can show the baseline inbound.
          freeThrowSign = 0;
          advanceInbound(sign, defense, offense, event);
        } else if (inboundDone) {
          freeThrowSign = 0;
        }
        if (event.made) noteMake(sign);
        return;
      }
      if (rebounder) {
        rebounder.userData.tx = ball.position.x;
        rebounder.userData.tz = ball.position.z;
        rebounder.userData.pose = "run";
        if (Math.hypot(rebounder.position.x - ball.position.x, rebounder.position.z - ball.position.z) < 1.9) {
          holdBall(rebounder);
        } else {
          guideBall(ball.position.x, Math.max(BALL_RADIUS, ball.position.y), ball.position.z);
        }
      }
    });

    if (shooter) shooter.userData.jump = 0;
    freeThrowSign = 0;
    if (event.made && !makeShown) {
      // The stoppage ended before the ball was shown in the rim. Show the free throw, then the drop.
      pendingMake = { sign, shooterId: event.shooterId, shotType: "freethrow", kind: "freethrow" };
      await showMadeShot(pendingMake);
    }
    if (periodIsOver(event, nextEvent)) freezePlay();
    else if (event.attempt < event.fta && shooter) holdBall(shooter);
    else if (!event.made && rebounder) holdBall(rebounder);
    else if (event.made && nextEvent?.type !== "freethrow" && !inboundDone) {
      inboundPending = inboundPending || { scoredSign: sign, playerId: onCourtId(defense, event, "PG") };
      await settleInbound(sign, defense, offense, event);
    }
  }

  async function showMadeShot(pending) {
    // A made basket is shown: the shooter has the ball, releases it, and the ball drops through the rim.
    if (makeShown || !pending) return makeShown;
    const sign = pending.sign || attackDir || 1;
    const shooter = figures.get(pending.shooterId);
    const rim = new THREE.Vector3(0, 9.78, sign * HOOP_Z);
    const alreadyDropping = ball.position.y < 9.35 && Math.abs(ball.position.x) < 1.05 && Math.abs(ball.position.z - sign * HOOP_Z) < 1.05;
    if (alreadyDropping) {
      if (ball.position.y < 8.4) ball.position.set(0, 9.7, sign * HOOP_Z);
      await animate(1500, (u) => {
        ballMode = "free";
        dribbleOwner = null;
        dropThroughRim(sign, u);
      });
      return makeShown;
    }
    if (shooter) {
      const recorded = pending.shotSpot;
      const spotZ = pending.kind === "freethrow"
        ? sign * (BASELINE - 19.55)
        : pending.shotType === "dunk" || pending.shotType === "layup"
          ? sign * (HOOP_Z - 2.4)
          : recorded
            ? sign * (HOOP_Z - recorded.zFromHoop)
            : shooter.position.z;
      const spotX = pending.kind === "freethrow" ? 0 : recorded && pending.shotType !== "dunk" && pending.shotType !== "layup" ? recorded.x : (pending.shotType === "dunk" || pending.shotType === "layup" ? (recorded?.x || 0) * 0.35 : shooter.position.x);
      shooter.userData.tx = spotX;
      shooter.userData.tz = spotZ;
      shooter.userData.faceYaw = Math.atan2(0 - shooter.position.x, sign * HOOP_Z - shooter.position.z);
      const travelMs = Math.min(3200, Math.max(280, Math.hypot(shooter.position.x - spotX, shooter.position.z - spotZ) / 17 * 1000));
      if (Math.hypot(shooter.position.x - spotX, shooter.position.z - spotZ) > 1.15) {
        shooter.userData.pose = "run";
        await animate(travelMs, () => {
          holdBall(shooter);
          shooter.userData.pose = "run";
          shooter.userData.tx = spotX;
          shooter.userData.tz = spotZ;
        });
      }
      holdBall(shooter);
      shooter.userData.pose = pending.shotType === "dunk" ? "dunk" : "shoot";
      const hand = handPoint(shooter, pending.shotType === "dunk" ? 8.4 : 7.1);
      if (ball.position.distanceTo(hand) > 1.1) {
        const from = ball.position.clone();
        await animate(360, (u) => {
          ballMode = "free";
          dribbleOwner = null;
          lerpBall(from, hand, u, 0.35);
        });
      }
      const release = ball.position.clone();
      shotReleased = true;
      if (pending.shotType === "dunk") {
        await animate(920, (u) => {
          ballMode = "free";
          dribbleOwner = null;
          shooter.userData.pose = "dunk";
          shooter.userData.jump = Math.sin(Math.min(1, u * 1.05) * Math.PI) * 2.15;
          shooter.position.y = shooter.userData.jump;
          if (u < 0.62) {
            const rise = handPoint(shooter, 9.6);
            rise.y = Math.max(rise.y, 9.1 + u * 3.4);
            ball.position.lerp(rise, 0.5);
          } else {
            const drop = (u - 0.62) / 0.38;
            ball.position.lerp(new THREE.Vector3(0, 10.95 - drop * 3.7, sign * HOOP_Z), 0.62);
            noteMake(sign);
          }
        });
        shooter.userData.jump = 0;
      } else {
        const flightMs = pending.shotType === "three" ? 980 : pending.kind === "freethrow" ? 1100 : 760;
        await animate(flightMs, (u) => {
          ballMode = "free";
          dribbleOwner = null;
          lerpBall(release, rim, u, pending.shotType === "three" ? 5.2 : 3.6);
          noteMake(sign);
        });
      }
    }
    await animate(1500, (u) => {
      ballMode = "free";
      dribbleOwner = null;
      dropThroughRim(sign, u);
    });
    if (shooter) {
      shooter.userData.jump = 0;
      shooter.userData.pose = "idle";
    }
    return makeShown;
  }

  async function playEvent(event, durationMs, timing = {}) {
    if (!home || !event) return;
    liveEvent = event;
    tripIndex += 1;
    rimReached = false;
    makeShown = false;
    rimPrevY = null;
    netHoldUntil = 0;
    playShown = false;
    shownPass = false;
    shownPasserId = null;
    shotReleased = false;
    livePass = null;
    stealLive = null;
    inboundHoldAt = 0;
    inboundPass = null;
    inboundDone = false;
    outletPass = null;
    outletHoldAt = 0;
    ballDriven = false;
    pendingMake = null;
    if (event.type !== "freethrow") freeThrowSign = 0;
    if (event.type !== "tip") tipView = false;
    retrieveSign = 0;
    applyLineup(event);
    const nextEvent = timing.nextEvent || null;
    const offense = event.offenseId === home.id ? home : away;
    const defense = offense === home ? away : home;
    const sign = event.type === "tip" || event.type === "period_end" || event.type === "game_end"
      ? 1
      : attackSign(event);
    attackDir = sign;
    const totalSec = Math.max(0.4, durationMs / 1000);
    const liveSec = timing.liveMs != null ? Math.max(0, timing.liveMs / 1000) : totalSec;

    shotAnchor = null;
    for (const fig of figures.values()) {
      fig.userData.jump = 0;
      fig.userData.cutToShot = false;
      fig.userData.inboundHold = false;
    }

    if (event.type === "period") {
      // After the tip, both teams run to the basket this offense attacks. They do not stand frozen at center.
      setCamera("sideline");
      const signNow = attackSign(event);
      attackDir = signNow;
      for (const spot of [...spots(offense, true, signNow, event), ...spots(defense, false, signNow, event)]) {
        const fig = figures.get(spot.id);
        if (!fig) continue;
        fig.userData.tx = spot.x;
        fig.userData.tz = spot.z;
        fig.userData.pose = "run";
        fig.userData.faceYaw = Math.atan2(-spot.x * 0.15, signNow * HOOP_Z - spot.z);
      }
      const starter = figures.get(onCourtId(offense, event, "PG"));
      if (starter) holdBall(starter);
      playShown = true;
      // The opening of a quarter keeps the ball moving. One player holding it while everyone runs is a stall.
      let openPass = null;
      let openHoldUntil = 1.7;
      let openSwing = 0;
      await animate(durationMs, (_u, elapsed) => {
        const t = elapsed / 1000;
        if (openPass?.from && openPass?.to) {
          const u = Math.min(1, (t - openPass.at) / 1.75);
          livePass = { fromId: openPass.from.userData.player.id, toId: openPass.to.userData.player.id };
          ballMode = "free";
          dribbleOwner = null;
          const openKind = openPass.kind || markPass(openPass.from, openPass.to, event.index || 0);
          drivePass(openPass.from, openPass.to, u, openKind);
          if (u >= 1) {
            holdBall(openPass.to);
            openPass = null;
            livePass = null;
            openHoldUntil = t + 0.42;
          }
          return;
        }
        const handler = dribbleOwner ? figures.get(dribbleOwner) : null;
        if (!handler || t < openHoldUntil) return;
        const mates = lineupIds(offense, event)
          .map((id) => figures.get(id))
          .filter((fig) => fig && fig !== handler);
        if (!mates.length) return;
        const to = mates[openSwing % mates.length];
        openSwing += 1;
        openHoldUntil = t + 0.32;
        openPass = { from: handler, to, at: t, start: handPoint(handler, 4.5).clone(), kind: markPass(handler, to, event.index || 0) };
        // The opening still has to show defense. Static spots leave the other five unguarded.
        const hoop = signNow * HOOP_Z;
        for (const defId of lineupIds(defense, event)) {
          const defenderFig = figures.get(defId);
          if (!defenderFig) continue;
          const manId = lineupIds(offense, event).find((oid) => figures.get(oid)?.userData.player.pos === defenderFig.userData.player.pos);
          const man = manId ? figures.get(manId) : null;
          if (!man) continue;
          const dx = 0 - man.position.x;
          const dz = hoop - man.position.z;
          const len = Math.hypot(dx, dz) || 1;
          const gapWanted = man.userData.player.id === dribbleOwner ? 3.15 : 3.7;
          const side = man.userData.player.id === dribbleOwner ? 1.15 : 1.45;
          defenderFig.userData.tx = THREE.MathUtils.clamp(man.position.x + (dx / len) * gapWanted + (-dz / len) * side, -22.5, 22.5);
          defenderFig.userData.tz = man.position.z + (dz / len) * gapWanted + (dx / len) * side;
          defenderFig.userData.guardId = man.userData.player.id;
          const manGap = Math.hypot(defenderFig.position.x - man.position.x, defenderFig.position.z - man.position.z);
          defenderFig.userData.pose = manGap < 6.2 ? "guard" : "run";
          defenderFig.userData.faceYaw = Math.atan2(man.position.x - defenderFig.position.x, man.position.z - defenderFig.position.z);
        }
      });
      return;
    }

    if (event.type === "tip") {
      setCamera("sideline");
      tipView = true;
      camY = 11.8;
      camZ = 0;
      placeTip(true);
      const homeC = figures.get(onCourtId(home, event, "C"));
      const awayC = figures.get(onCourtId(away, event, "C"));
      if (homeC) {
        homeC.userData.faceYaw = 0;
        homeC.userData.pose = "idle";
      }
      if (awayC) {
        awayC.userData.faceYaw = Math.PI;
        awayC.userData.pose = "idle";
      }
      ballMode = "free";
      dribbleOwner = null;
      ball.position.set(0, 3.4, 0);
      const tipTeam = event.offenseId === home.id ? home : away;
      const catcher = figures.get(onCourtId(tipTeam, event, "PG"));
      const jumpAt = Math.min(1.15, totalSec * 0.26);
      const jumpLen = Math.min(2.1, totalSec * 0.46);
      await animate(durationMs, (_u, elapsed) => {
        const t = elapsed / 1000;
        const jumpU = (t - jumpAt) / jumpLen;
        if (jumpU > 0 && jumpU < 1) {
          ballMode = "free";
          ball.position.set(0, 3.4 + Math.sin(jumpU * Math.PI) * 7.2, 0);
          if (homeC) homeC.userData.jump = Math.sin(jumpU * Math.PI) * 3.7;
          if (awayC) awayC.userData.jump = Math.sin(jumpU * Math.PI) * 3.55;
          if (homeC) homeC.userData.pose = "shoot";
          if (awayC) awayC.userData.pose = "shoot";
        } else if (t >= jumpAt + jumpLen && catcher) {
          if (homeC) {
            homeC.userData.jump = 0;
            homeC.userData.pose = "idle";
          }
          if (awayC) {
            awayC.userData.jump = 0;
            awayC.userData.pose = "idle";
          }
          const winnerC = tipTeam === home ? homeC : awayC;
          if (winnerC) {
            winnerC.userData.jump = 0;
            winnerC.userData.pose = "idle";
          }
          // The tapped ball travels to the player who catches it. It does not jump into his hands.
          const hand = handPoint(catcher, 4.3);
          if (ball.position.distanceTo(hand) > 0.85) guideBall(hand.x, hand.y, hand.z);
          else {
            holdBall(catcher);
            playShown = true;
          }
        } else {
          ball.position.set(0, 3.4, 0);
          if (homeC) homeC.userData.jump = 0;
          if (awayC) awayC.userData.jump = 0;
        }
      });
      if (homeC) homeC.userData.jump = 0;
      if (awayC) awayC.userData.jump = 0;
      tipView = false;
      if (catcher && dribbleOwner === catcher.userData.player.id) playShown = true;
      return;
    }

    if (event.type === "period_end" || event.type === "game_end" || event.type === "timeout") {
      // The horn or the timeout whistle stops play. A short walk to the bench or tunnel, then everyone stops.
      setCamera("sideline");
      ballMode = "free";
      dribbleOwner = null;
      guideBall(ball.position.x, BALL_RADIUS, ball.position.z);
      const halftime = event.type === "period_end" && event.period === 2;
      const walk = event.type !== "game_end";
      const benchSlot = { home: 0, away: 0 };
      for (const fig of figures.values()) {
        fig.userData.jump = 0;
        if (fig.userData.sitting) {
          fig.userData.pose = "sit";
          continue;
        }
        const homeSide = fig.userData.team.id === home.id;
        if (walk) {
          // Each player walks to his own bench spot. One shared point stacks the whole team.
          const slot = benchSlot[homeSide ? "home" : "away"]++;
          fig.userData.tx = halftime ? (homeSide ? -16 : 16) : -(COURT_W / 2 - 1.4);
          fig.userData.tz = halftime
            ? (homeSide ? BASELINE + 2.2 + slot * 2.4 : -(BASELINE + 2.2 + slot * 2.4))
            : (homeSide ? -20 + slot * 3.1 : 6 + slot * 3.1);
          fig.userData.pose = "run";
        }
      }
      await animate(durationMs, (_u, elapsed) => {
        if (!walk || elapsed >= 4500) {
          freezePlay();
          // The stoppage call has to be spoken when the players stop, not after the long timeout clock.
          playShown = true;
        }
      });
      freezePlay();
      playShown = true;
      return;
    }

    if (event.type === "substitution") {
      setCamera("sideline");
      ballMode = "free";
      dribbleOwner = null;
      guideBall(ball.position.x, BALL_RADIUS, ball.position.z);
      const side = event.teamId === home.id ? home : away;
      const signNow = event.attackPositiveZ ? 1 : -1;
      const incoming = figures.get(event.inId);
      const outgoing = figures.get(event.outId);
      if (outgoing) {
        outgoing.userData.pose = "run";
      }
      if (incoming) {
        incoming.userData.sitting = false;
        incoming.userData.pose = "run";
        incoming.userData.tx = 0;
        incoming.userData.tz = signNow * 8;
      }
      for (const spot of [...spots(offense, offense === side, signNow, event), ...spots(defense, defense === side, signNow, event)]) {
        const fig = figures.get(spot.id);
        if (!fig || fig === incoming) continue;
        fig.userData.tx = spot.x;
        fig.userData.tz = spot.z;
        fig.userData.pose = "idle";
      }
      await animate(durationMs, () => {});
      if (periodIsOver(event, nextEvent) || nextEvent?.type === "period_end") freezePlay();
      return;
    }

    if (event.type === "freethrow") {
      await playFreeThrow(event, durationMs, nextEvent, offense, defense, sign);
      return;
    }

    const offSpots = spots(offense, true, sign);
    const defSpots = spots(defense, false, sign);
    if (inboundPending && !inboundDone && inboundPending.scoredSign === -sign) {
      // After a make, this team starts at the back of the court, not already in the frontcourt.
      layoutInbound(inboundPending.scoredSign, offense, defense, event);
    } else {
      inboundPending = null;
      for (const s of [...offSpots, ...defSpots]) {
        const fig = figures.get(s.id);
        if (fig) {
          fig.userData.tx = s.x;
          fig.userData.tz = s.z;
          fig.userData.pose = "run";
          fig.userData.faceYaw = Math.atan2(-s.x * 0.2, sign * HOOP_Z - s.z);
        }
      }
    }

    const shooter = figures.get(event.shooterId);
    const passer = figures.get(event.passerId) || shooter;
    const defender = figures.get(event.defenderId);
    const thief = figures.get(event.stealerId) || (defense ? figures.get(onCourtId(defense, event)) : null);
    const rebounder = figures.get(event.rebounderId);
    const shotSpot = { x: 0, z: sign * 28 };
    if (shooter) {
      if (event.shotSpot) {
        shotSpot.x = event.shotSpot.x + ((tripIndex % 5) - 2) * 1.15;
        shotSpot.z = sign * (HOOP_Z - event.shotSpot.zFromHoop);
      } else {
        const three = event.shotType === "three";
        const side = shooter.position.x >= 0 ? 1 : -1;
        shotSpot.x = (event.shotType === "dunk" || event.shotType === "layup" ? 1.5 : three ? 10.6 : 8) * side;
        shotSpot.z = sign * (HOOP_Z - (event.shotType === "dunk" || event.shotType === "layup" ? 2.4 : three ? 22.6 : 12.5));
      }
      // Keep the watched shot on the camera side. A far-wing release hides the form and the make.
      if (event.shotType !== "dunk" && event.shotType !== "layup") {
        shotSpot.x = THREE.MathUtils.clamp(shotSpot.x, 2.2, 12.2);
        if (event.shotType === "three") {
          // A three from the wing stays on the camera side. A shot from the middle of the floor hides the shooter.
          shotSpot.x = THREE.MathUtils.clamp(Math.max(shotSpot.x, 7.4), 7.4, 12.2);
          const hoopDist = Math.hypot(shotSpot.x, shotSpot.z - sign * HOOP_Z);
          if (hoopDist < 24.4) shotSpot.z = sign * (HOOP_Z - Math.max(22.8, event.shotSpot?.zFromHoop || 22.8));
        }
      }
      // Space to the wing first. Sending him to the shot spot now makes him run there and then back.
      const shooterSpot = spots(offense, true, sign).find((spot) => spot.id === shooter.userData.player.id);
      if (shooterSpot) {
        shooter.userData.tx = shooterSpot.x;
        shooter.userData.tz = shooterSpot.z;
      }
    }
    if (defender && shooter) {
      defender.userData.tx = shooter.userData.tx * 0.7;
      defender.userData.tz = shooter.userData.tz - sign * 2.2;
    }
    if (event.type === "foul" || event.type === "freethrow") {
      if (shooter) {
        shooter.userData.tx = 0;
        shooter.userData.tz = sign * (BASELINE - 20);
        shotSpot.x = 0;
        shotSpot.z = shooter.userData.tz;
      }
    }

    setCamera("sideline");
    const bringFrom = passer
      ? { x: passer.position.x, z: passer.position.z }
      : { x: 0, z: 0 };
    const holder = dribbleOwner ? figures.get(dribbleOwner) : null;
    const holderOnOffense = Boolean(holder && lineupIds(offense, event).includes(holder.userData.player.id));
    // The ball stays with the player who has it. It does not jump to the next shooter.
    if (holderOnOffense) {
      ballMode = "dribble";
      holder.userData.pose = "dribble";
    } else if (passer && Math.hypot(passer.position.x - ball.position.x, passer.position.z - ball.position.z) < 2.2) {
      holdBall(passer);
    } else {
      ballMode = "free";
      dribbleOwner = null;
    }

    const rim = new THREE.Vector3(0, 9.78, sign * HOOP_Z);
    const missSide = (event.index || 0) % 2 === 0 ? 1 : -1;
    const rimOut = ((event.index || 0) % 3) !== 0;
    const miss = rimOut
      ? new THREE.Vector3(missSide * 0.82, 10.02, sign * (HOOP_Z - 0.45))
      : new THREE.Vector3(missSide * 1.7, 8.7, sign * (HOOP_Z - 2.1));
    const line = new THREE.Vector3(0, 3.4, sign * (BASELINE - 19));
    let phase = "";
    let phaseFrom = ball.position.clone();
    let shotAt = null;
    const needsPass = Boolean(passer && shooter && passer !== shooter && event.type !== "turnover");
    const flightSec = shotFlightSeconds(event);
    const finishSec = 1.9;
    const gatherSec = 1.7;
    const passSec = needsPass ? 1.85 : 0;
    let actionSec = passSec + gatherSec + flightSec + finishSec;
    const liveWindow = Math.max(0.45, liveSec || totalSec);
    if (actionSec > liveWindow * 0.9) actionSec = liveWindow * 0.9;
    const scale = actionSec / (passSec + gatherSec + flightSec + finishSec);
    const passLen = passSec * scale;
    const gatherLen = gatherSec * scale;
    const flightLen = flightSec * scale;
    const finishLen = finishSec * scale;
    const actionStart = Math.max(0, liveWindow - (passLen + gatherLen + flightLen + finishLen));

    const enter = (name) => {
      if (phase === name) return;
      phase = name;
      phaseFrom = ball.position.clone();
      if (name === "pass") {
        ballMode = "free";
        dribbleOwner = null;
        setPose(passer, "pass");
      } else if (name === "steal") {
        ballMode = "free";
        dribbleOwner = null;
        livePass = null;
      } else if (name === "gather") {
        ballMode = "free";
        dribbleOwner = null;
        livePass = null;
        shotAnchor = shooter || null;
        if (shooter) {
          setPose(shooter, event.shotType === "dunk" ? "dunk" : "shoot");
          shooter.userData.faceYaw = Math.atan2(0 - shooter.position.x, sign * HOOP_Z - shooter.position.z);
        }
      } else if (name === "flight") {
        ballMode = "free";
        shotAnchor = shooter || null;
        phaseFrom = ball.position.clone();
      } else if (name === "finish") {
        if (!event.made && rebounder) {
          rebounder.userData.tx = THREE.MathUtils.clamp(rebounder.position.x, -6, 6);
          rebounder.userData.tz = sign * 33;
          setPose(rebounder, "run");
        }
        if (event.blocked) {
          reactCrowd("block");
          const blocker = figures.get(event.blockerId);
          if (blocker) {
            setPose(blocker, "shoot");
            blocker.userData.jump = 1.35;
          }
        }
      } else if (name === "ftgather") {
        ballMode = "free";
        dribbleOwner = null;
        if (shooter) setPose(shooter, event.type === "freethrow" ? "shoot" : "idle");
      } else if (name === "ftflight") {
        shotAnchor = shooter || null;
        phaseFrom = ball.position.clone();
      }
    };

    const guardMan = () => {
      const hoop = sign * HOOP_Z;
      const ballManId = dribbleOwner || event.shooterId;
      for (const spot of defSpots) {
        const defenderFig = figures.get(spot.id);
        if (!defenderFig) continue;
        // The stealer leaves his man and closes on the ball. Guarding through the steal hid the play.
        if (event.type === "turnover" && event.steal && thief && defenderFig === thief && dribbleOwner !== thief.userData.player.id) {
          continue;
        }
        const manSpot = offSpots.find((item) => figures.get(item.id)?.userData.player.pos === defenderFig.userData.player.pos);
        const man = manSpot ? figures.get(manSpot.id) : null;
        if (!man) {
          defenderFig.userData.tx = spot.x;
          defenderFig.userData.tz = spot.z;
          continue;
        }
        const dx = 0 - man.position.x;
        const dz = hoop - man.position.z;
        const len = Math.hypot(dx, dz) || 1;
        // Stay between the man and the basket, and move when the man moves.
        const onBall = man.userData.player.id === ballManId;
        const gapWanted = onBall ? 3.15 : 3.7;
        // A small step toward the sideline keeps the pair readable from the broadcast camera.
        const side = onBall ? 1.15 : 1.45;
        let nx = THREE.MathUtils.clamp(man.position.x + (dx / len) * gapWanted + (-dz / len) * side, -22.5, 22.5);
        let nz = man.position.z + (dz / len) * gapWanted + (dx / len) * side;
        // Stay between the man and the basket even after the sideline step.
        if ((hoop - nz) * (hoop - man.position.z) < 0 || Math.abs(hoop - nz) > Math.abs(hoop - man.position.z) - 1.1) {
          nz = man.position.z + Math.sign(hoop - man.position.z || 1) * Math.min(gapWanted, Math.abs(hoop - man.position.z) * 0.45);
        }
        defenderFig.userData.tx = nx;
        defenderFig.userData.tz = nz;
        defenderFig.userData.guardId = man.userData.player.id;
        const manGap = Math.hypot(defenderFig.position.x - man.position.x, defenderFig.position.z - man.position.z);
        const goalSide = (hoop - defenderFig.position.z) * (hoop - man.position.z) >= 0
          && Math.abs(hoop - defenderFig.position.z) <= Math.abs(hoop - man.position.z) + 0.6;
        const shooting = man.userData.pose === "shoot" || man.userData.pose === "dunk";
        defenderFig.userData.pose = shooting && manGap < 6.5 ? "contest" : manGap < 7.4 && goalSide ? "guard" : "run";
        defenderFig.userData.faceYaw = Math.atan2(man.position.x - defenderFig.position.x, man.position.z - defenderFig.position.z);
      }
    };

    const passChain = buildPassChain(event, offense);
    let chainAt = 0;
    let chainPass = null;
    let swingPass = null;
    let finalPass = null;
    let stealAtBall = null;
    let victimPass = null;
    const closeOnVictim = (victim) => {
      if (!thief || !victim || dribbleOwner === thief.userData.player.id) return 99;
      thief.userData.tx = victim.position.x;
      thief.userData.tz = victim.position.z + sign * 1.15;
      thief.userData.faceYaw = Math.atan2(victim.position.x - thief.position.x, victim.position.z - thief.position.z);
      const gap = Math.hypot(thief.position.x - victim.position.x, thief.position.z - victim.position.z);
      thief.userData.pose = gap > 1.7 ? "run" : "idle";
      return gap;
    };
    let swingCount = 0;
    let swingHoldUntil = 0;
    let heldSince = 0;
    let heldId = null;
    let outletHadBall = false;
    let lastSwingId = null;
    const outlet = passer || shooter;
    const initiation = (fig) => {
      const spot = offSpots.find((item) => item.id === fig.userData.player.id) || { x: 0.4, z: sign * (HOOP_Z - 26) };
      const fromHoop = Math.max(22, Math.min(28, HOOP_Z - Math.abs(spot.z)));
      const wide = Math.abs(spot.x) > 12 ? spot.x * 0.72 : spot.x * 0.35;
      return { x: wide, z: sign * (HOOP_Z - fromHoop) };
    };
    const spacedMate = (handler, skipId = null) => {
      let best = null;
      let bestD = 1.5;
      let fallback = null;
      let fallbackD = 1.5;
      for (const id of lineupIds(offense, event)) {
        const fig = figures.get(id);
        if (!fig || fig === handler) continue;
        const d = Math.hypot(fig.position.x - handler.position.x, fig.position.z - handler.position.z);
        if (d > fallbackD) {
          fallbackD = d;
          fallback = fig;
        }
        // Do not hand the ball straight back to the player who just passed it.
        if (skipId && fig.userData.player.id === skipId) continue;
        if (d > bestD) {
          bestD = d;
          best = fig;
        }
      }
      return best || fallback;
    };
    const runOffense = (t) => {
      if (event.type === "freethrow") return;
      if (inboundPending && !inboundDone) {
        layoutInbound(inboundPending.scoredSign, offense, defense, event);
        const inbounder = figures.get(inboundPending.playerId);
        const receiverId = passChain.find((id) => id !== inboundPending.playerId) || passChain[0];
        const receiver = figures.get(receiverId);
        // A finished inbound stays finished. Restarting it takes the ball back out of the receiver's hands.
        if (inboundPass) {
          advanceInbound(inboundPending.scoredSign, offense, defense, event);
          guardMan();
          return;
        }
        // A pass clears the dribbler. Do not send the ball boy back for the ball while that inbound pass is in the air.
        if (!chainPass && inbounder && dribbleOwner !== inbounder.userData.player.id) {
          livePass = null;
          retrieveMadeBall(inboundPending.scoredSign, offense, 4 + t, event);
          guardMan();
          return;
        }
        // Hold the ball behind the baseline, and send the ball boy away, before the inbound pass.
        if (!chainPass && inbounder && dribbleOwner === inbounder.userData.player.id) {
          retrieveMadeBall(inboundPending.scoredSign, offense, 4 + t, event);
          if (!inboundHoldAt) inboundHoldAt = animTime;
          const boy = ballBoys[inboundPending.scoredSign > 0 ? 1 : -1];
          // Keep the ball boy on the far sideline. Sending him back to a nearer home spot walks him into the inbound lane.
          const parkSign = inboundPending.scoredSign >= 0 ? 1 : -1;
          boy.userData.tx = parkSign * 22.2;
          boy.userData.tz = inboundPending.scoredSign * (BASELINE + 8.2);
          if (animTime - inboundHoldAt < 1.05 || !boyClearOfInbound(boy, inbounder, inboundPending.scoredSign)) {
            holdInbound(inbounder, inboundPending.scoredSign);
            guardMan();
            return;
          }
        }
        if (inbounder && receiver && inbounder !== receiver) {
          if (!chainPass) chainPass = { from: inbounder, to: receiver, at: t, start: handPoint(inbounder, 4.5).clone(), inbound: true };
          const u = Math.min(1, (t - chainPass.at) / 1.55);
          ballMode = "free";
          dribbleOwner = null;
          const inboundKind = markPass(inbounder, receiver, event.index || 0);
          drivePass(inbounder, receiver, u, inboundKind);
          if (u >= 1) {
            holdBall(receiver);
            inboundPending = null;
            retrieveSign = 0;
            chainPass = null;
            inboundDone = true;
            attackDir = sign;
            outletHoldAt = animTime;
            chainAt = Math.max(0, passChain.indexOf(receiver.userData.player.id));
          }
          guardMan();
          return;
        }
        inboundPending = null;
      }

      const fromFig = figures.get(passChain[Math.min(chainAt, passChain.length - 1)]);
      const toFig = figures.get(passChain[Math.min(chainAt + 1, passChain.length - 1)]);
      const passesLeft = Math.max(0, passChain.length - 1 - chainAt);
      const timeLeft = actionStart - t;
      if (chainPass && chainPass.from && chainPass.to) {
        const u = Math.min(1, (t - chainPass.at) / 1.75);
        ballMode = "free";
        dribbleOwner = null;
        livePass = { fromId: chainPass.from.userData.player.id, toId: chainPass.to.userData.player.id };
        const chainKind = markPass(chainPass.from, chainPass.to, (event.index || 0) + chainAt);
        drivePass(chainPass.from, chainPass.to, u, chainKind);
        if (u >= 1) {
          holdBall(chainPass.to);
          if (shooter && chainPass.to === shooter && passer && chainPass.from === passer) {
            shownPass = true;
            shownPasserId = passer.userData.player.id;
          }
          chainAt += 1;
          chainPass = null;
        }
        guardMan();
        return;
      }
      if (!swingPass && passesLeft > 0 && fromFig && toFig && fromFig !== toFig && dribbleOwner === fromFig.userData.player.id && timeLeft < passesLeft * 1.45 + 0.8) {
        chainPass = { from: fromFig, to: toFig, at: t, start: handPoint(fromFig, 4.6).clone() };
        guardMan();
        return;
      }

      if (swingPass && swingPass.from && swingPass.to) {
        const u = Math.min(1, (t - swingPass.at) / 1.75);
        ballMode = "free";
        dribbleOwner = null;
        livePass = { fromId: swingPass.from.userData.player.id, toId: swingPass.to.userData.player.id };
        const swingKind = markPass(swingPass.from, swingPass.to, (event.index || 0) + swingCount);
        drivePass(swingPass.from, swingPass.to, u, swingKind);
        if (u >= 1) {
          holdBall(swingPass.to);
          if (swingPass.returning) swingHoldUntil = 0;
          swingPass = null;
        }
        guardMan();
        return;
      }

      const handler = (dribbleOwner && figures.get(dribbleOwner)) || fromFig || passer;
      const handlerZ = handler ? handler.position.z * sign : 0;
      const halfCourt = handlerZ > 2;
      const handlerSpot = handler ? offSpots.find((spot) => spot.id === handler.userData.player.id) : null;
      // A wing player holding his spot is ready to pass. Waiting until he reaches the top left the ball stuck on one dribbler.
      const settled = Boolean(handler && (
        Math.hypot(handler.position.x - initiation(handler).x, handler.position.z - initiation(handler).z) < 2.4
        || (handlerSpot && Math.hypot(handler.position.x - handlerSpot.x, handler.position.z - handlerSpot.z) < 2.6)
      ));
      // The tip or the inbound can leave the ball with someone other than the passer.
      // Get it to the passer once the ball is across half court, then swing it.
      const handlerHasBall = Boolean(handler && dribbleOwner === handler.userData.player.id);
      if (handlerHasBall && handler.userData.player.id !== heldId) {
        heldId = handler.userData.player.id;
        heldSince = t;
      }
      if (!handlerHasBall) heldId = null;
      if (handlerHasBall && outlet && handler === outlet) outletHadBall = true;
      // Declared before the hold check. Reading it earlier threw, and the swallowed error left the handler standing on the ball.
      const shotWindow = t >= actionStart - 0.85;
      // A handler who has stood on the dribble passes. A long hold on one ball is not an NBA possession.
      // The shooter may keep the ball only once the shot is about to start. Everyone else keeps passing.
      const shooterAboutToShoot = Boolean(shooter && handler === shooter && shotWindow);
      if (handlerHasBall && !shooterAboutToShoot && heldId && t - heldSince > 0.28 && !(event.type === "turnover" && event.steal)) {
        const mate = spacedMate(handler, lastSwingId) || lineupIds(offense, event).map((id) => figures.get(id)).find((fig) => fig && fig !== handler);
        if (mate) {
          swingCount += 1;
          swingHoldUntil = t + 0.1;
          lastSwingId = handler.userData.player.id;
          swingPass = { from: handler, to: mate, at: t, start: handPoint(handler, 4.6).clone(), returning: false };
          heldId = null;
          guardMan();
          return;
        }
      }
      // After the shot window opens, the ball stays on the way to the shooter.
      // The shooter does not catch it at the rim and stand there for the rest of the possession.
      if (event.type !== "turnover" && handlerHasBall && shooter && handler === shooter && !shotWindow && halfCourt && t > 0.7 && t >= swingHoldUntil) {
        const mate = spacedMate(handler);
        if (mate) {
          swingHoldUntil = t + 0.16;
          lastSwingId = handler.userData.player.id;
          swingPass = { from: handler, to: mate, at: t, start: handPoint(handler, 4.6).clone(), returning: false };
          guardMan();
          return;
        }
      }
      // Get the ball to the named passer once. After that, the ball keeps moving to a new teammate.
      // A pass to the shooter waits for the shot window, so he is not left standing in the paint.
      const outletIsShooter = Boolean(outlet && shooter && outlet === shooter);
      if (handlerHasBall && outlet && handler !== outlet && !outletHadBall && halfCourt && (!outletIsShooter || shotWindow) && (swingHoldUntil === 0 || t >= swingHoldUntil || timeLeft < 2.6)) {
        swingPass = { from: handler, to: outlet, at: t, start: handPoint(handler, 4.6).clone(), returning: true };
        swingHoldUntil = 0;
        guardMan();
        return;
      }
      // Swing the ball to a spaced teammate. One player holding it for the whole possession is not an NBA set.
      const readyToPass = settled || t >= swingHoldUntil + 0.18;
      if (event.type !== "turnover" && handlerHasBall && halfCourt && readyToPass && !shotWindow && swingCount < 14 && timeLeft > 1.15 && t > 0.35 && t >= swingHoldUntil) {
        const mate = spacedMate(handler);
        // Pass to the shooter only when nobody else is spaced. Holding the ball because the
        // open man is the shooter left one player dribbling out the possession.
        const openMate = mate && mate.userData.player.id !== lastSwingId ? mate : spacedMate(handler, lastSwingId);
        if (openMate) {
          swingCount += 1;
          swingHoldUntil = t + 0.14;
          lastSwingId = handler.userData.player.id;
          swingPass = { from: handler, to: openMate, at: t, start: handPoint(handler, 4.6).clone(), returning: false };
          guardMan();
          return;
        }
      }
      // A handler who still has the ball after a short dribble passes it on. Standing on a dribble is not a possession.
      if (event.type !== "turnover" && handlerHasBall && !shooterAboutToShoot && heldId && t - heldSince > 0.42 && t >= swingHoldUntil) {
        const mate = spacedMate(handler, lastSwingId);
        if (mate) {
          swingCount += 1;
          swingHoldUntil = t + 0.14;
          lastSwingId = handler.userData.player.id;
          swingPass = { from: handler, to: mate, at: t, start: handPoint(handler, 4.6).clone(), returning: false };
          guardMan();
          return;
        }
      }

      const beat = Math.floor(Math.max(0, t) / 1.8);
      const late = t >= actionStart - 1.6;
      if (handler) {
        const dest = initiation(handler);
        // Before the shot, the ball stays above the paint. A handler who has already crossed the top holds that spot
        // instead of dribbling back toward half court.
        const paintLine = sign * (HOOP_Z - 16);
        if (!shotWindow && (handler.position.z - paintLine) * sign > 0) {
          dest.x = handler.position.x;
          dest.z = handler.position.z;
        } else if ((handler.position.z - dest.z) * sign > 1.2) {
          dest.x = handler.position.x;
          dest.z = handler.position.z;
        } else if (!shotWindow && Math.hypot(handler.position.x - dest.x, handler.position.z - dest.z) < 1.1) {
          // A handler who has reached his spot keeps moving toward the basket. Standing on a dribble is not a possession.
          dest.x = handler.position.x;
          dest.z = handler.position.z + sign * 2.2;
        }
        if (Math.hypot(dest.x - (handler.userData.tx ?? dest.x), dest.z - (handler.userData.tz ?? dest.z)) > 1.1) {
          handler.userData.tx = dest.x;
          handler.userData.tz = dest.z;
        }
        handler.userData.pose = "dribble";
        handler.userData.faceYaw = Math.atan2(0 - handler.position.x, sign * HOOP_Z - handler.position.z);
      }
      const cutterId = offSpots[(beat + 1) % Math.max(1, offSpots.length)]?.id;
      const cutter = figures.get(cutterId);
      for (const spot of offSpots) {
        const fig = figures.get(spot.id);
        if (!fig || fig === handler) continue;
        if (fig === shooter && (t >= actionStart - 1.15 || fig.userData.cutToShot)) {
          fig.userData.cutToShot = true;
          fig.userData.tx = event.shotType === "dunk" || event.shotType === "layup" ? shotSpot.x * 0.35 : shotSpot.x;
          fig.userData.tz = event.shotType === "dunk" || event.shotType === "layup" ? sign * (HOOP_Z - 2.4) : shotSpot.z;
          fig.userData.pose = Math.hypot(fig.position.x - fig.userData.tx, fig.position.z - fig.userData.tz) > 0.8 ? "run" : "idle";
          continue;
        }
        const backZ = -sign * (BASELINE - 16);
        const progress = halfCourt ? 1 : THREE.MathUtils.clamp((handlerZ + 18) / 26, 0.28, 0.78);
        const shift = ((beat + offSpots.indexOf(spot)) % 3) - 1;
        const holdX = spot.x + (halfCourt && !late ? shift * 2.4 : 0);
        const holdZ = backZ + (spot.z - backZ) * progress;
        // One player cuts to the rim and the rest keep their spacing. The cut is a trip across the floor, not a jog in place.
        const cutting = !late && halfCourt && fig === cutter && fig !== shooter;
        const cutX = holdX * 0.22;
        const cutZ = sign * (HOOP_Z - 6.2);
        const destX = cutting ? cutX : holdX;
        const destZ = cutting ? cutZ : holdZ;
        if (fig.userData.tx == null || Math.hypot(destX - fig.userData.tx, destZ - fig.userData.tz) > 1.2) {
          fig.userData.tx = destX;
          fig.userData.tz = destZ;
        }
        fig.userData.pose = Math.hypot(fig.position.x - fig.userData.tx, fig.position.z - fig.userData.tz) > 0.8 ? "run" : "idle";
        fig.userData.faceYaw = Math.atan2((handler?.position.x || 0) - fig.position.x, (handler?.position.z || sign * HOOP_Z) - fig.position.z);
      }
      guardMan();
    };

    const bringUp = (t) => {
      if (!passer || event.type === "freethrow") return;
      runOffense(t);
      return;
      const span = Math.max(1.1, actionStart * 0.72);
      const u = Math.min(1, t / span);
      const top = { x: 0.4, z: sign * (HOOP_Z - 27) };
      passer.userData.pose = "dribble";
      let dest = top;
      if (u < 0.45) {
        const p = u / 0.45;
        dest = {
          x: bringFrom.x + (top.x - bringFrom.x) * p,
          z: bringFrom.z + (top.z - bringFrom.z) * p,
        };
      } else if (passer === shooter && event.shotType !== "dunk") {
        const p = (u - 0.45) / 0.55;
        dest = {
          x: top.x + (shotSpot.x - top.x) * p,
          z: top.z + (shotSpot.z - top.z) * p,
        };
      }
      // A dribble advances toward the basket. Do not send the handler backward or on a random path.
      if ((dest.z - passer.position.z) * sign < 0.15) {
        dest = { x: passer.position.x + (dest.x - passer.position.x) * 0.35, z: passer.position.z + sign * 2.2 };
      }
      if ((dest.z - sign * HOOP_Z) * sign > 0) dest.z = sign * (HOOP_Z - 1.2);
      // Near the rim, stop the extra dribbles and face the basket.
      if (Math.abs(passer.position.z - sign * HOOP_Z) < 7 && passer === shooter) {
        dest = { x: passer.position.x, z: passer.position.z };
        passer.userData.pose = "idle";
      }
      passer.userData.tx = dest.x;
      passer.userData.tz = dest.z;
      passer.userData.faceYaw = Math.atan2(dest.x - passer.position.x, dest.z - passer.position.z);
      for (const spot of offSpots) {
        const fig = figures.get(spot.id);
        if (!fig || fig === passer) continue;
        const pos = fig.userData.player.pos;
        if (fig === shooter) {
          fig.userData.tx = event.shotType === "dunk" ? shotSpot.x * 0.35 : shotSpot.x;
          fig.userData.tz = event.shotType === "dunk" ? sign * (HOOP_Z - 2.3) : shotSpot.z;
          fig.userData.pose = "run";
          continue;
        }
        // Off-ball players space to their spots and stay there. No random cuts back and forth.
        fig.userData.tx = spot.x;
        fig.userData.tz = spot.z;
        fig.userData.pose = Math.hypot(fig.position.x - spot.x, fig.position.z - spot.z) > 1.4 ? "run" : "idle";
      }
      guardMan();
    };

    // Absolute seconds keep the shot, pass, and rebound at NBA speed while the clock runs.
    await animate(durationMs, (_u, elapsed) => {
      const t = elapsed / 1000;
      ballDriven = ballMode === "dribble" || ballMode === "guide";
      const passerHasBall = Boolean(passer && dribbleOwner === passer.userData.player.id);
      const shooterHasBall = Boolean(shooter && dribbleOwner === shooter.userData.player.id);
      const offenseHasBall = Boolean(dribbleOwner && lineupIds(offense, event).includes(dribbleOwner));
      const shotUnderway = phase === "pass" || phase === "gather" || phase === "flight" || phase === "finish" || phase === "steal";
      // A steal starts only after the named player has the ball. Leaving it loose made the call wait on a chase.
      if (event.type === "turnover" && event.steal && stealAtBall == null) {
        const victim = shooter || passer;
        if (victim && dribbleOwner !== victim.userData.player.id) {
          const holder = dribbleOwner ? figures.get(dribbleOwner) : null;
          if (holder && holder !== victim) {
            if (!victimPass || victimPass.toId !== victim.userData.player.id) {
              victimPass = { at: t, start: ball.position.clone(), fromId: holder.userData.player.id, toId: victim.userData.player.id, kind: markPass(holder, victim, event.index || 0) };
            }
            const u = Math.min(1, (t - victimPass.at) / 1.35);
            ballMode = "free";
            dribbleOwner = null;
            livePass = { fromId: victimPass.fromId, toId: victimPass.toId };
            const victimKind = victimPass.kind || markPass(holder, victim, event.index || 0);
            drivePass(holder, victim, u, victimKind);
            if (u >= 1) {
              holdBall(victim);
              victimPass = null;
              livePass = null;
            }
          } else {
            victim.userData.tx = ball.position.x;
            victim.userData.tz = ball.position.z;
            victim.userData.pose = "run";
            const hand = handPoint(victim, 4.1);
            if (ball.position.distanceTo(hand) > 1.35) guideBall(hand.x, Math.max(1.2, hand.y), hand.z);
            else holdBall(victim);
          }
          guardMan();
          closeOnVictim(victim);
          return;
        }
      }
      if (!inboundPending && !dribbleOwner && ballMode === "free" && !swingPass && !chainPass && !finalPass && !shotReleased && !shotUnderway && event.type !== "freethrow" && event.type !== "turnover") {
        let chaser = null;
        let best = Infinity;
        for (const id of lineupIds(offense, event)) {
          const fig = figures.get(id);
          if (!fig) continue;
          const d = Math.hypot(fig.position.x - ball.position.x, fig.position.z - ball.position.z);
          if (d < best) {
            best = d;
            chaser = fig;
          }
        }
        if (chaser) {
          chaser.userData.tx = ball.position.x;
          chaser.userData.tz = ball.position.z;
          chaser.userData.pose = best > 0.7 ? "run" : "idle";
          if (best < 1.7) holdBall(chaser);
          else {
            guideBall(ball.position.x, Math.max(BALL_RADIUS, ball.position.y), ball.position.z);
          }
          guardMan();
          return;
        }
      }
      // A pass clears the dribble owner while the ball is in the air. That is not a loose ball.
      // Chasing it here froze the pass in mid-air and left the possession standing still.
      if (!inboundPending && !swingPass && !chainPass && !finalPass && passer && !offenseHasBall && !shotUnderway && event.type !== "freethrow" && event.type !== "turnover") {
        const current = dribbleOwner ? figures.get(dribbleOwner) : null;
        if (current && lineupIds(offense, event).includes(current.userData.player.id)) {
          enter("pass");
          const passU = Math.min(1, t / 0.62);
          const outletKind = markPass(current, passer, event.index || 0);
          drivePass(current, passer, passU, outletKind);
          if (passU >= 1) holdBall(passer);
        } else {
          // One player retrieves a loose ball. Everyone else still spaces and defends.
          let chaser = passer;
          let best = Math.hypot(passer.position.x - ball.position.x, passer.position.z - ball.position.z);
          for (const id of lineupIds(offense, event)) {
            const fig = figures.get(id);
            if (!fig) continue;
            const d = Math.hypot(fig.position.x - ball.position.x, fig.position.z - ball.position.z);
            if (d < best) {
              best = d;
              chaser = fig;
            }
          }
          for (const spot of offSpots) {
            const fig = figures.get(spot.id);
            if (!fig || fig === chaser) continue;
            fig.userData.tx = spot.x;
            fig.userData.tz = spot.z;
            fig.userData.pose = Math.hypot(fig.position.x - spot.x, fig.position.z - spot.z) > 0.7 ? "run" : "idle";
          }
          chaser.userData.tx = ball.position.x;
          chaser.userData.tz = ball.position.z;
          chaser.userData.pose = "run";
          if (best < 1.7) holdBall(chaser);
        }
        guardMan();
        return;
      }
      const timeForShot = Math.max(1.8, passLen + gatherLen + flightLen + finishLen + 0.35);
      const remain = totalSec - t;
      const shotCommitted = shotAt != null || stealAtBall != null || phase === "gather" || phase === "flight" || phase === "finish" || phase === "steal" || phase === "ftgather" || phase === "ftflight";
      if (shooter && (event.type === "shot" || event.andOneMade) && (t >= actionStart - 3.4 || remain < timeForShot + 2.4)) {
        shooter.userData.tx = event.shotType === "dunk" || event.shotType === "layup" ? shotSpot.x * 0.3 : shotSpot.x;
        shooter.userData.tz = event.shotType === "dunk" || event.shotType === "layup" ? sign * (HOOP_Z - 2.2) : shotSpot.z;
      }
      // Keep the set offense only until the named action. Once that action starts, do not swing the ball away again.
      const passInAir = Boolean(swingPass || chainPass);
      const mustAct = remain <= timeForShot || t >= actionStart;
      if (!shotCommitted && !finalPass && (!mustAct || passInAir)) {
        enter("dribble");
        runOffense(t);
        guardMan();
        if (event.type === "turnover" && event.steal) closeOnVictim(shooter || passer);
        return;
      }
      guardMan();
      const passTo = (target, y = 4.4) => {
        if (!target) return false;
        if (dribbleOwner === target.userData.player.id) {
          finalPass = null;
          return true;
        }
        if (!finalPass || finalPass.toId !== target.userData.player.id) {
          finalPass = { at: t, start: ball.position.clone(), toId: target.userData.player.id, fromId: dribbleOwner };
        }
        enter("pass");
        livePass = { fromId: finalPass.fromId, toId: target.userData.player.id };
        const visualPassLen = THREE.MathUtils.clamp((passLen || 1.55) * 0.55, 0.68, 1.05);
        const passU = Math.min(1, (t - finalPass.at) / visualPassLen);
        const fromFig = finalPass.fromId ? figures.get(finalPass.fromId) : passer;
        const finalKind = markPass(fromFig, target, event.index || 0);
        if (fromFig && fromFig !== target) drivePass(fromFig, target, passU, finalKind);
        if (passU >= 1) {
          holdBall(target);
          if (passer && target === shooter && fromFig === passer) {
            shownPass = true;
            shownPasserId = passer.userData.player.id;
          }
          finalPass = null;
          return true;
        }
        return false;
      };
      if (finalPass && !shotCommitted) {
        // Finish the pass that is already in the air. Starting a new one resets the ball to the passer.
        const target = figures.get(finalPass.toId);
        if (target && !passTo(target, target === shooter ? 4.4 : 4.3)) return;
      }
      const passerNow = Boolean(passer && dribbleOwner === passer.userData.player.id);
      const shooterNow = Boolean(shooter && dribbleOwner === shooter.userData.player.id);
      if (needsPass && shooter && !shooterNow && !shotCommitted) {
        // Get the ball to the passer, then to the shooter. The shot waits until that catch.
        if (passer && !passerNow) {
          passTo(passer, 4.3);
          return;
        }
        const rimFinish = event.shotType === "dunk" || event.shotType === "layup";
        const tx = rimFinish ? shotSpot.x * 0.35 : shotSpot.x;
        const tz = rimFinish ? sign * (HOOP_Z - 2.4) : shotSpot.z;
        const spotGap = Math.hypot(shooter.position.x - tx, shooter.position.z - tz);
        shooter.userData.tx = tx;
        shooter.userData.tz = tz;
        shooter.userData.pose = spotGap > 0.8 ? "run" : "idle";
        // Do not feed the shooter while he is still running to the recorded spot.
        if (spotGap > (rimFinish ? 1.7 : 1.15)) {
          guardMan();
          return;
        }
        passTo(shooter, 4.4);
        return;
      } else if (shooter && !shooterNow && !shotCommitted && event.type !== "turnover" && event.type !== "foul") {
        const rimFinish = event.shotType === "dunk" || event.shotType === "layup";
        const tx = rimFinish ? shotSpot.x * 0.35 : shotSpot.x;
        const tz = rimFinish ? sign * (HOOP_Z - 2.4) : shotSpot.z;
        const spotGap = Math.hypot(shooter.position.x - tx, shooter.position.z - tz);
        shooter.userData.tx = tx;
        shooter.userData.tz = tz;
        if (spotGap > (rimFinish ? 1.7 : 1.15)) {
          shooter.userData.pose = "run";
          guardMan();
          return;
        }
        passTo(shooter, 4.3);
        return;
      }
      if (event.type === "turnover") {
        const victim = shooter || passer;
        // After the steal, the ball stays with the defender. Passing it back would call a play that did not happen.
        if (stealAtBall != null && thief && t >= stealAtBall + 1.35) {
          holdBall(thief);
          playShown = true;
          thief.userData.tx = thief.position.x * 0.4;
          thief.userData.tz = -sign * 8;
          return;
        }
        // The steal is from the player named in the call. The ball has to be in that player's hands first.
        if (stealAtBall == null && victim && dribbleOwner !== victim.userData.player.id) {
          passTo(victim, 4.2);
          guardMan();
          closeOnVictim(victim);
          return;
        }
        // Do not call the steal, or pull the ball away, until the defender is on the ballhandler.
        const stealGap = closeOnVictim(victim);
        if (stealAtBall == null && stealGap > 2.35) {
          if (victim) holdBall(victim);
          guardMan();
          closeOnVictim(victim);
          return;
        }
        if (stealAtBall == null) stealAtBall = t;
        stealLive = {
          stealerId: thief?.userData.player.id || null,
          victimId: victim?.userData.player.id || null,
        };
        livePass = null;
        const stealLen = 1.35;
        if (t < stealAtBall + stealLen) {
          enter("steal");
          if (victim) victim.userData.pose = "dribble";
          closeOnVictim(victim);
          // Keep the steal at chest height. A dribbling hand can be on the floor and hide the steal.
          const from = new THREE.Vector3(victim.position.x + 0.7, 4.15, victim.position.z);
          const end = thief
            ? new THREE.Vector3(thief.position.x + 0.7, 4.05, thief.position.z)
            : new THREE.Vector3(2, 2.4, sign * 20);
          lerpBall(from, end, Math.min(1, (t - stealAtBall) / stealLen), 0.55);
        } else if (periodIsOver(event, nextEvent)) {
          freezePlay();
          playShown = true;
          stealLive = null;
        } else {
          holdBall(thief);
          stealLive = null;
          playShown = true;
          if (thief) {
            thief.userData.tx = thief.position.x * 0.4;
            thief.userData.tz = -sign * 8;
          }
        }
        return;
      }

      if (event.type === "foul" && !event.andOneMade) {
        // Show the contact first. Then the whistle stops play and the shooter walks to the line.
        const fouler = figures.get(event.foulerId) || defender;
        const contactEnd = actionStart + 0.9;
        if (t < contactEnd) {
          if (fouler && shooter) {
            fouler.userData.tx = shooter.position.x + (shooter.position.x >= 0 ? -1.15 : 1.15);
            fouler.userData.tz = shooter.position.z - sign * 0.35;
            const foulGap = Math.hypot(fouler.position.x - fouler.userData.tx, fouler.position.z - fouler.userData.tz);
            fouler.userData.pose = foulGap > 0.4 ? "run" : "idle";
            fouler.userData.faceYaw = Math.atan2(shooter.position.x - fouler.position.x, shooter.position.z - fouler.position.z);
          }
          if (shooter) {
            shooter.userData.tx = shooter.position.x;
            shooter.userData.tz = shooter.position.z;
            shooter.userData.pose = dribbleOwner === shooter.userData.player.id ? "dribble" : "idle";
          }
          return;
        }
        if (shooter) {
          shooter.userData.tx = 0;
          shooter.userData.tz = sign * (BASELINE - 19.55);
          const lineGap = Math.hypot(shooter.position.x, shooter.position.z - shooter.userData.tz);
          shooter.userData.pose = lineGap > 0.45 ? "run" : "idle";
          shooter.userData.faceYaw = Math.atan2(0 - shooter.position.x, sign * HOOP_Z - shooter.position.z);
          const hand = handPoint(shooter, 3.5);
          if (ball.position.distanceTo(hand) > 1.6) guideBall(hand.x, Math.max(1.2, hand.y), hand.z);
          else holdBall(shooter);
        }
        playShown = true;
        return;
      }

      // The shot starts from the recorded spot. A deep three released on the way out is not a deep three.
      if (shooter && (event.type === "shot" || event.andOneMade) && dribbleOwner === shooter.userData.player.id) {
        const rimFinish = event.shotType === "dunk" || event.shotType === "layup";
        const tx = rimFinish ? shotSpot.x * 0.35 : shotSpot.x;
        const tz = rimFinish ? sign * (HOOP_Z - 2.4) : shotSpot.z;
        shooter.userData.tx = tx;
        shooter.userData.tz = tz;
        shooter.userData.faceYaw = Math.atan2(0 - shooter.position.x, sign * HOOP_Z - shooter.position.z);
        const spotGap = Math.hypot(shooter.position.x - tx, shooter.position.z - tz);
        const arrive = rimFinish ? 1.7 : 1.15;
        const hoopDist = Math.hypot(shooter.position.x, shooter.position.z - sign * HOOP_Z);
        const depth = Math.abs(sign * HOOP_Z - shooter.position.z);
        const corner = depth < 14 && Math.abs(shooter.position.x) > 22.15;
        const behindArc = corner || hoopDist > 24.15;
        // A three has to be behind the line on the floor. Standing near the paint is the wrong shot.
        if (event.shotType === "three" && !behindArc) {
          holdBall(shooter);
          shooter.userData.pose = "run";
          shooter.userData.tx = tx;
          shooter.userData.tz = tz;
          guardMan();
          return;
        }
        // The shot waits until the shooter is on the recorded spot. A release on the way out is the wrong shot.
        if (spotGap > arrive) {
          holdBall(shooter);
          shooter.userData.pose = "run";
          shooter.userData.tx = tx;
          shooter.userData.tz = tz;
          guardMan();
          return;
        }
      }
      if (shotAt == null) shotAt = t;
      livePass = null;
      const gatherAt = shotAt;
      const flightAt = gatherAt + gatherLen;
      const finishAt = flightAt + flightLen;
      if (shooter && dribbleOwner !== shooter.userData.player.id && phase !== "gather" && phase !== "flight" && phase !== "finish") {
        const rimFinish = event.shotType === "dunk" || event.shotType === "layup";
        const tx = rimFinish ? shotSpot.x * 0.35 : shotSpot.x;
        const tz = rimFinish ? sign * (HOOP_Z - 2.4) : shotSpot.z;
        const spotGap = Math.hypot(shooter.position.x - tx, shooter.position.z - tz);
        shooter.userData.tx = tx;
        shooter.userData.tz = tz;
        shooter.userData.pose = spotGap > 0.8 ? "run" : "idle";
        shooter.userData.faceYaw = Math.atan2(0 - shooter.position.x, sign * HOOP_Z - shooter.position.z);
        // The ball stays with the handler until the shooter is on the recorded spot. A long dribble on the way out is not the shot.
        if (spotGap > (rimFinish ? 1.7 : 1.15)) {
          const holder = dribbleOwner ? figures.get(dribbleOwner) : null;
          if (holder && holder !== shooter) holder.userData.pose = "dribble";
          guardMan();
          return;
        }
        // The shooter cannot shoot until the ball is in his hands.
        passTo(shooter, 4.3);
        return;
      } else if (t < flightAt) {
        enter("gather");
        if (shooter) shooter.userData.pose = event.shotType === "dunk" ? "dunk" : "shoot";
        if (shooter && event.shotType !== "dunk" && event.shotType !== "layup") {
          for (const fig of figures.values()) {
            if (fig === shooter || fig.userData.sitting) continue;
            const gap = Math.hypot(fig.position.x - shooter.position.x, fig.position.z - shooter.position.z);
            if (gap >= 5.6 || gap < 0.05) continue;
            const awayX = (fig.position.x - shooter.position.x) / gap;
            const awayZ = (fig.position.z - shooter.position.z) / gap;
            fig.userData.tx = THREE.MathUtils.clamp(shooter.position.x + awayX * 6.4, -22, 22);
            fig.userData.tz = shooter.position.z + awayZ * 6.4;
          }
        }
        if (event.shotType === "dunk" && shooter) {
          shooter.userData.tx = shotSpot.x * 0.35;
          shooter.userData.tz = sign * (HOOP_Z - 2.4);
        }
        const form = shooter ? (SHOOT_FORM[shooter.userData.player.id] || SHOOT_FORM.jordan) : SHOOT_FORM.jordan;
        const holdY = event.shotType === "dunk" ? 6.2 : 6.85 + Math.max(0, -form.armR - 1.5) * 0.28;
        const hold = shooter ? handPoint(shooter, holdY) : new THREE.Vector3(0, holdY, 0);
        hold.y = Math.max(hold.y, holdY);
        hold.x += 0.2;
        const rise = Math.min(1, (t - gatherAt) / Math.max(0.08, gatherLen));
        lerpBall(phaseFrom, hold, rise, 0.25);
        // Once the form is set, the ball stays in the shooting hand. A ball left at the chest hides the shot.
        if (rise > 0.55) ball.position.copy(hold);
      } else if (t < finishAt) {
        enter("flight");
        if (shooter) shooter.userData.pose = event.shotType === "dunk" ? "dunk" : "shoot";
        const shotU = Math.min(1, (t - flightAt) / Math.max(0.08, flightLen));
        shotReleased = true;
        pendingMake = { sign, shooterId: event.shooterId, shotType: event.shotType, kind: "shot", shotSpot: event.shotSpot || null };
        if (shooter && event.shotType !== "dunk" && event.shotType !== "layup") {
          const form = SHOOT_FORM[event.shooterId] || SHOOT_FORM.jordan;
          shooter.userData.jump = Math.sin(Math.min(1, shotU * 1.05) * Math.PI) * form.jump;
          shooter.position.y = shooter.userData.jump;
        }
        if (event.shotType === "dunk" && shooter) {
          // Rise at the rim and slam the ball down through the hoop. This is not a jump shot from the arc.
          shooter.userData.tx = shotSpot.x * 0.2;
          shooter.userData.tz = sign * (HOOP_Z - 1.35);
          shooter.userData.jump = Math.sin(Math.min(1, shotU * 1.05) * Math.PI) * 2.15;
          shooter.position.y = shooter.userData.jump;
          shooter.userData.pose = "dunk";
          if (defender) {
            defender.userData.tx = shooter.position.x * 0.4;
            defender.userData.tz = sign * (HOOP_Z - 2.6);
            defender.userData.pose = "shoot";
            defender.userData.jump = Math.sin(Math.min(1, shotU) * Math.PI) * 1.15;
          }
          if (shotU < 0.62) {
            const hand = handPoint(shooter, 9.6);
            hand.y = Math.max(hand.y, 9.1 + shotU * 3.6);
            ball.position.lerp(hand, 0.5);
          } else if (event.made && !event.blocked) {
            const drop = (shotU - 0.62) / 0.38;
            const through = new THREE.Vector3(0, 10.95 - drop * 3.7, sign * HOOP_Z);
            ball.position.lerp(through, 0.62);
            noteMake(sign);
          } else {
            const drop = (shotU - 0.62) / 0.38;
            const away = new THREE.Vector3(missSide * (0.7 + drop * 1.4), 10.15 - drop * 2.2, sign * (HOOP_Z - 0.3 - drop * 1.6));
            ball.position.lerp(away, 0.55);
          }
        } else if (event.blocked) {
          const blocker = figures.get(event.blockerId);
          if (blocker && shooter) {
            blocker.userData.tx = shooter.position.x * 0.45;
            blocker.userData.tz = shooter.position.z + sign * 1.4;
            blocker.userData.jump = Math.sin(shotU * Math.PI) * 1.55;
            blocker.userData.pose = "shoot";
          }
          const contest = new THREE.Vector3(
            (shooter?.position.x || 0) * 0.4,
            8.4,
            (shooter?.position.z || sign * 30) + sign * 1.1
          );
          if (shotU < 0.55) lerpBall(phaseFrom, contest, shotU / 0.55, 2.2);
          else {
            const away = contest.clone().add(new THREE.Vector3(shotU > 0.7 ? 3.2 : 1.4, -2.4, -sign * 2.2));
            lerpBall(contest, away, (shotU - 0.55) / 0.45, 0.4);
          }
        } else {
          if (defender && shooter) {
            defender.userData.tx = shooter.position.x + (0 - shooter.position.x) * 0.18;
            defender.userData.tz = shooter.position.z + sign * 1.7;
            defender.userData.jump = Math.sin(shotU * Math.PI) * 0.85;
            defender.userData.pose = "shoot";
          }
          lerpBall(phaseFrom, event.made ? rim : miss, shotU, event.shotType === "three" ? 5.6 : 3.8);
          if (event.made && !event.blocked) noteMake(sign);
          else if (shotU > 0.92) playShown = true;
          if (shooter && event.shotType === "layup") shooter.userData.jump = Math.sin(shotU * Math.PI) * 0.8;
        }
      } else if (t < finishAt + finishLen) {
        enter("finish");
        const endU = Math.min(1, (t - finishAt) / Math.max(0.08, finishLen));
        if (event.shotType === "dunk" && shooter && endU < 0.32) {
          // Stay in the air through the slam. Landing on the release hides the dunk.
          shooter.userData.pose = "dunk";
          shooter.userData.jump = (1 - endU / 0.32) * 1.55;
          shooter.position.y = shooter.userData.jump;
        } else if (shooter) shooter.userData.jump = 0;
        if (defender) defender.userData.jump = 0;
        const finishBlocker = event.blockerId ? figures.get(event.blockerId) : null;
        if (finishBlocker) finishBlocker.userData.jump = 0;
        if (event.made && !event.blocked) {
          noteMake(sign);
          const deepMake = event.shotType === "three" && event.shotSpot && Math.hypot(event.shotSpot.x, event.shotSpot.zFromHoop) >= 28;
          reactCrowd(event.shotType === "dunk" ? "dunk" : deepMake ? "deep" : "make");
          // Straight down through the rim, out the bottom of the net, and onto the floor.
          dropThroughRim(sign, endU);
        } else if (endU < 0.42) {
          const bounce = rimOut
            ? new THREE.Vector3(miss.x + missSide * 1.3, 8.4, miss.z - sign * 1.5)
            : new THREE.Vector3(miss.x, 6.6, miss.z - sign * 1.2);
          lerpBall(phaseFrom, bounce, endU / 0.42, 0.5);
        } else {
          const end = rebounder ? handPoint(rebounder, 3.4) : new THREE.Vector3(2, 2.2, sign * 32);
          lerpBall(phaseFrom, end, (endU - 0.42) / 0.58, 1.1);
        }
      } else if (!shotReleased || ((event.made || event.andOneMade) && !event.blocked && !makeShown)) {
        // The action clock running out is not the shot. Keep the flight going until the ball is shown.
        const rimFinish = event.shotType === "dunk" || event.shotType === "layup";
        const tx = rimFinish ? shotSpot.x * 0.35 : shotSpot.x;
        const tz = rimFinish ? sign * (HOOP_Z - 2.4) : shotSpot.z;
        const spotGap = shooter ? Math.hypot(shooter.position.x - tx, shooter.position.z - tz) : 0;
        const lateDepth = shooter ? Math.abs(sign * HOOP_Z - shooter.position.z) : 99;
        const lateHoop = shooter ? Math.hypot(shooter.position.x, shooter.position.z - sign * HOOP_Z) : 0;
        const lateBehind = (lateDepth < 14 && Math.abs(shooter?.position.x || 0) > 22.15) || lateHoop > 24.15;
        if (!shotReleased && shooter && (spotGap > (rimFinish ? 1.7 : 1.15) || (event.shotType === "three" && !lateBehind))) {
          holdBall(shooter);
          shooter.userData.pose = "run";
          shooter.userData.tx = tx;
          shooter.userData.tz = tz;
          return;
        }
        if (shooter) shooter.userData.pose = event.shotType === "dunk" ? "dunk" : "shoot";
        if (!shotReleased) {
          shotReleased = true;
          pendingMake = { sign, shooterId: event.shooterId, shotType: event.shotType, kind: "shot", shotSpot: event.shotSpot || null };
        }
        const lateU = Math.min(1, (t - finishAt) / 0.7);
        if (event.shotType === "dunk" && shooter) {
          // A late dunk still rises at the rim and slams. A jump-shot arc is not a dunk.
          shooter.userData.pose = "dunk";
          shooter.userData.jump = Math.sin(Math.min(1, lateU * 1.05) * Math.PI) * 2.15;
          shooter.position.y = shooter.userData.jump;
          if (lateU < 0.62) {
            const hand = handPoint(shooter, 9.6);
            hand.y = Math.max(hand.y, 9.1 + lateU * 3.6);
            ball.position.lerp(hand, 0.5);
          } else if (event.made && !event.blocked) {
            const drop = (lateU - 0.62) / 0.38;
            ball.position.lerp(new THREE.Vector3(0, 10.95 - drop * 3.7, sign * HOOP_Z), 0.62);
            noteMake(sign);
          } else {
            lerpBall(phaseFrom, miss, lateU, 1.2);
            if (lateU > 0.92) playShown = true;
          }
        } else {
          lerpBall(phaseFrom, event.made && !event.blocked ? rim : miss, lateU, event.shotType === "three" ? 5.2 : 3.4);
          if (event.made && !event.blocked) noteMake(sign);
          else if (lateU > 0.92) playShown = true;
        }
      } else if (periodIsOver(event, nextEvent)) {
        // The shot that beat the horn may finish. After that, the quarter is over.
        freezePlay();
      } else {
        // The whistle stops the clock, not the players. Keep the ball with someone and run the next action.
        setCamera("sideline");
        if (event.made || (!event.offensiveRebound && rebounder)) {
          const nextSign = event.made || !event.offensiveRebound ? -sign : sign;
          const nextOffense = event.made || !event.offensiveRebound ? defense : offense;
          const nextDefense = nextOffense === offense ? defense : offense;
          if (event.made && nextEvent?.type !== "freethrow") {
            if (!inboundDone) {
              inboundPending = inboundPending || { scoredSign: sign, playerId: onCourtId(defense, event, "PG") };
              advanceInbound(sign, defense, offense, event);
            } else {
              // The inbound is in. The new offense brings the ball up and keeps passing.
              runOutlet(defense, offense, -sign, event);
            }
          } else if (event.made) {
            sendUnit(nextOffense, true, nextSign, t);
            sendUnit(nextDefense, false, nextSign, t);
            // After an and-one the shooter walks to the line. Dribbling in place is not the free throw.
            if (shooter) {
              shooter.userData.tx = 0;
              shooter.userData.tz = sign * (BASELINE - 19.55);
              const lineGap = Math.hypot(shooter.position.x, shooter.position.z - shooter.userData.tz);
              shooter.userData.pose = lineGap > 0.45 ? "run" : "idle";
              shooter.userData.faceYaw = Math.atan2(-shooter.position.x, sign * HOOP_Z - shooter.position.z);
              const hand = handPoint(shooter, 3.5);
              if (ball.position.distanceTo(hand) > 1.6) guideBall(hand.x, Math.max(1.2, hand.y), hand.z);
              else holdBall(shooter);
              if (lineGap <= 0.45) shooter.userData.pose = "idle";
            }
          } else {
            attackDir = nextSign;
            if (rebounder && dribbleOwner !== rebounder.userData.player.id) holdBall(rebounder);
            runOutlet(nextOffense, nextDefense, nextSign, event);
          }
        } else {
          attackDir = sign;
          if ((rebounder || shooter) && dribbleOwner !== (rebounder || shooter).userData.player.id) holdBall(rebounder || shooter);
          runOutlet(offense, defense, sign, event);
        }
      }
    });

    if (event.type === "turnover" && event.steal && thief && !(dribbleOwner === thief.userData.player.id) && !periodIsOver(event, nextEvent)) {
      // The possession clock can end while the defender is still closing. Finish the steal before the next play.
      const victim = shooter || passer;
      let stealStarted = null;
      let stealElapsed = 0;
      while (!(dribbleOwner === thief.userData.player.id) && stealElapsed < 6.5) {
        await animate(200, () => {
          stealElapsed += 0.2;
          if (victim && dribbleOwner !== victim.userData.player.id && dribbleOwner !== thief.userData.player.id) {
            holdBall(victim);
          }
          const gap = closeOnVictim(victim);
          if (stealStarted == null) {
            if (!victim || gap > 2.35 || dribbleOwner !== victim.userData.player.id) return;
            stealStarted = stealElapsed;
            stealLive = { stealerId: thief.userData.player.id, victimId: victim.userData.player.id };
            livePass = null;
          }
          if (stealElapsed < stealStarted + 1.35) {
            enter("steal");
            if (victim) victim.userData.pose = "dribble";
            closeOnVictim(victim);
            const from = new THREE.Vector3(victim.position.x + 0.7, 4.15, victim.position.z);
            const end = new THREE.Vector3(thief.position.x + 0.7, 4.05, thief.position.z);
            lerpBall(from, end, Math.min(1, (stealElapsed - stealStarted) / 1.35), 0.55);
          } else {
            holdBall(thief);
            stealLive = null;
            playShown = true;
          }
        });
      }
    }
    for (const fig of figures.values()) fig.userData.jump = 0;
    if (periodIsOver(event, nextEvent) || event.type === "period_end") {
      freezePlay();
    } else if (!dribbleOwner && !(event.made && nextEvent?.type !== "freethrow") && !(event.type === "freethrow" && event.made && event.attempt === event.fta && nextEvent?.type !== "freethrow")) {
      const carrier = rebounder || thief || passer || shooter;
      holdBall(carrier);
    }
    shotAnchor = null;
    if ((event.made || event.andOneMade) && !event.blocked && !makeShown) {
      // The timer ending is not a basket. Show the shooter releasing the ball and the ball dropping through the rim.
      pendingMake = { sign, shooterId: event.shooterId, shotType: event.shotType, kind: "shot", shotSpot: event.shotSpot || null };
      await showMadeShot(pendingMake);
    }
    if (event.type === "turnover" && event.steal) {
      // The steal is shown only after the defender has the ball. A timer ending is not the steal.
      playShown = Boolean(thief && dribbleOwner === thief.userData.player.id);
    } else if (!event.made && !event.andOneMade && (event.type !== "shot" || shotReleased || event.blocked)) {
      playShown = true;
    }
    if (event.made && !event.blocked && nextEvent?.type !== "freethrow" && !periodIsOver(event, nextEvent) && !inboundDone) {
      inboundPending = inboundPending || { scoredSign: sign, playerId: onCourtId(defense, event, "PG") };
      await settleInbound(sign, defense, offense, event);
    }
    setCamera("sideline");
  }

  resize();
  tick();

  return {
    setMatchup,
    setLive(on) {
      courtLive = Boolean(on);
      if (!courtLive) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      if (!raf && running) {
        clock.getDelta();
        tick();
      }
    },
    playEvent,
    setCamera,
    setCameraOption,
    setPaused,
    setSpeed,
    resize,
    ballInFrame() {
      const projected = ball.position.clone().project(camera);
      const occluded = ballOccluded(camera.position.x, camera.position.y, camera.position.z);
      let nearby = 0;
      for (const fig of figures.values()) {
        const d = Math.hypot(fig.position.x - ball.position.x, fig.position.z - ball.position.z);
        if (d > 12) continue;
        const p = fig.position.clone();
        p.y += 3.4;
        p.project(camera);
        if (Math.abs(p.x) < 0.78 && Math.abs(p.y) < 0.92 && p.z < 1) nearby += 1;
      }
      return {
        x: projected.x,
        y: projected.y,
        occluded,
        nearby,
        visible: Math.abs(projected.x) < 0.86 && Math.abs(projected.y) < 0.82 && projected.z < 1 && !occluded && nearby >= 2,
      };
    },
    reactCrowd,
    rimReached() {
      return rimReached;
    },
    makeShown() {
      return makeShown;
    },
    async finishMake() {
      // If the stoppage ended before the ball was shown in the rim, show the shot and the drop.
      if (makeShown) return true;
      const pending = pendingMake || { sign: attackDir || 1, shooterId: liveEvent?.shooterId, shotType: liveEvent?.shotType, kind: liveEvent?.type === "freethrow" ? "freethrow" : "shot", shotSpot: liveEvent?.shotSpot || null };
      await showMadeShot(pending);
      return makeShown;
    },
    debugGear() {
      const rows = [];
      for (const fig of figures.values()) {
        let sleeves = 0;
        let wrists = 0;
        fig.traverse((node) => {
          if (node.userData?.gear === "sleeve") sleeves += 1;
          if (node.userData?.gear === "wrist") wrists += 1;
        });
        rows.push({ id: fig.userData.player.id, sleeves, wrists });
      }
      return rows;
    },
    playShown() {
      return playShown;
    },
    liveLine() {
      // Describe only what is on the floor right now. Do not call a result that has not happened.
      const shooterFig = liveEvent?.shooterId ? figures.get(liveEvent.shooterId) : null;
      const stopScore = liveEvent?.scoreHome != null ? ` ${liveEvent.scoreHome}-${liveEvent.scoreAway}.` : "";
      if (liveEvent?.type === "tip") {
        if (dribbleOwner) {
          const catcher = figures.get(dribbleOwner)?.userData.player?.short;
          const winner = liveEvent.winnerName || "The winner";
          return catcher ? `${winner} wins the tip. ${catcher} has the ball.` : `${winner} wins the tip.`;
        }
        if (ball.position.y > 4.2) return "The ball is up for the tip.";
        return "The centers are at the circle for the tip.";
      }
      if (liveEvent?.type === "timeout") return `Timeout.${stopScore} The players are stopped.`;
      if (liveEvent?.type === "period_end") {
        return liveEvent.period === 2
          ? `Halftime.${stopScore} The players are leaving the floor.`
          : `The quarter is over.${stopScore} The players are stopped.`;
      }
      if (liveEvent?.type === "game_end") return "The game is over.";
      if (stealLive?.stealerId && stealLive?.victimId) {
        const stealer = figures.get(stealLive.stealerId)?.userData.player?.short;
        const victim = figures.get(stealLive.victimId)?.userData.player?.short;
        if (stealer && victim) {
          if (dribbleOwner === stealLive.stealerId) return `${stealer} has the ball.`;
          const stealerFig = figures.get(stealLive.stealerId);
          const victimFig = figures.get(stealLive.victimId);
          const gap = stealerFig && victimFig
            ? Math.hypot(stealerFig.position.x - victimFig.position.x, stealerFig.position.z - victimFig.position.z)
            : 99;
          // The call waits until the defender is on the ball. A steal from across the floor was not shown.
          if (gap > 3.1) return `${victim} has the ball.`;
          return `${stealer} steals it from ${victim}.`;
        }
      }
      // A steal is not a pass. The ball may still be coming to the player who is about to lose it.
      if (liveEvent?.type === "turnover" && liveEvent.steal) {
        const victimFig = figures.get(liveEvent.shooterId) || figures.get(liveEvent.passerId);
        const victimName = victimFig?.userData.player?.short;
        if (victimName && dribbleOwner === victimFig.userData.player.id) return `${victimName} has the ball.`;
        if (victimName) return `The ball is coming to ${victimName}.`;
      }
      if (livePass?.fromId && livePass?.toId) {
        const from = figures.get(livePass.fromId)?.userData.player?.short;
        const to = figures.get(livePass.toId)?.userData.player?.short;
        if (from && to) return `${from} passes to ${to}.`;
      }
      if (dribbleOwner && ballMode === "dribble") {
        const owner = figures.get(dribbleOwner);
        const name = owner?.userData.player?.short;
        const gap = owner ? Math.hypot(owner.position.x - ball.position.x, owner.position.z - ball.position.z) : 99;
        if (name && gap < 3.2 && ball.position.y < 5.6) {
          if (inboundPending && dribbleOwner === inboundPending.playerId) return `${name} has the ball behind the baseline.`;
          return `${name} has the ball.`;
        }
        if (name) return `The ball is coming to ${name}.`;
      }
      if (liveEvent?.type === "freethrow" && shooterFig && !shotReleased) {
        const shooterName = shooterFig.userData.player?.short || "The shooter";
        if (shooterFig.userData.pose === "shoot") return `${shooterName} shoots.`;
        const atLine = Math.hypot(shooterFig.position.x, shooterFig.position.z - attackDir * (BASELINE - 19.55)) < 1.6;
        return atLine ? `${shooterName} is at the line.` : `${shooterName} is walking to the line.`;
      }
      if (inboundPending) {
        const inbounder = figures.get(inboundPending.playerId);
        const name = inbounder?.userData.player?.short || "The inbounder";
        const holding = inbounder && dribbleOwner === inbounder.userData.player.id
          && Math.hypot(inbounder.position.x - ball.position.x, inbounder.position.z - ball.position.z) < 2.2;
        if (holding) return `${name} has the ball behind the baseline.`;
        if (!dribbleOwner || dribbleOwner === inboundPending.playerId) return `${name} is taking the ball out behind the baseline.`;
      }
      if (retrieveSign && !dribbleOwner) {
        return "The ball is being brought to the inbounder.";
      }
      if (shotReleased && !makeShown) {
        const shooterName = liveEvent?.shooterName || figures.get(liveEvent?.shooterId)?.userData.player?.short;
        return shooterName ? `${shooterName} shoots.` : "The shot is in the air.";
      }
      if (makeShown && (retrieveSign || ball.position.y > 1.2)) {
        const scorer = liveEvent?.shooterName || figures.get(liveEvent?.shooterId)?.userData.player?.short;
        const three = liveEvent?.shotType === "three" || pendingMake?.shotType === "three";
        if (!scorer) return three ? "The three is good." : "The shot is good.";
        return three ? `${scorer} hits the three.` : `${scorer} scores.`;
      }
      if (shooterFig && shooterFig.userData.pose === "shoot" && !shotReleased) {
        const shooterName = shooterFig.userData.player?.short;
        return shooterName ? `${shooterName} shoots.` : "The shooter is shooting.";
      }
      if (!dribbleOwner && ball.position.y > 4.2) return "The ball is in the air.";
      if (!dribbleOwner && ball.position.y > 1.35) return "The ball is coming down.";
      return "The ball is on the floor.";
    },
    shownAction() {
      const passer = shownPasserId ? figures.get(shownPasserId) : null;
      return { passShown: shownPass, passerId: shownPasserId, passerName: passer?.userData?.player?.short || null };
    },
    portrait(id, view = "face") {
      const fig = id === "boy" ? ballBoys[1] : figures.get(id);
      if (!fig) return null;
      portraitHold = true;
      portraitKey.intensity = 2.35;
      portraitKey.position.set(fig.position.x + 5.6, fig.position.y + 7.4, fig.position.z + 3.6);
      // Close views have to show the person, not another player's arm across the lens.
      for (const other of figures.values()) other.visible = other === fig;
      for (const boy of [ballBoys[1], ballBoys[-1]]) boy.visible = boy === fig;
      // A close view shows a standing person. A leftover shot pose hides the body and the hands.
      fig.userData.pose = "idle";
      fig.userData.jump = 0;
      if (fig.userData.armL && fig.userData.armR) {
        // Arms hang beside the body. Hands meeting in front read as a doll.
        fig.userData.armL.rotation.set(-0.04, 0, -0.24);
        fig.userData.armR.rotation.set(-0.04, 0, 0.24);
        fig.userData.armL.userData.elbow.rotation.set(0.12, 0, 0);
        fig.userData.armR.userData.elbow.rotation.set(0.12, 0, 0);
        if (fig.userData.handL) {
          // Palms face forward so the close view sees a hand, not the thin edge.
          // A slight turn shows the thumb and the curl. A hard turn sticks one finger out like a spike.
          fig.userData.handL.rotation.set(0.06, 0.28, 0.06);
          fig.userData.handR.rotation.set(0.06, -0.28, -0.06);
          curlHand(fig.userData.handL, 0.36);
          curlHand(fig.userData.handR, 0.36);
          fig.userData.handL.userData.fingers?.forEach((finger, i) => { finger.rotation.z = (i - 1.5) * -0.07; });
          fig.userData.handR.userData.fingers?.forEach((finger, i) => { finger.rotation.z = (i - 1.5) * -0.07; });
        }
      }
      if (fig.userData.legL && fig.userData.legR) {
        fig.userData.legL.rotation.x = 0.04;
        fig.userData.legR.rotation.x = -0.03;
        fig.userData.legL.userData.knee.rotation.x = 0.1;
        fig.userData.legR.userData.knee.rotation.x = 0.1;
      }
      // Face the lens. The face is built on +Z, so yaw 0 looks toward +Z.
      fig.userData.faceYaw = 0;
      fig.rotation.y = 0;
      fig.updateMatrixWorld(true);
      let faceMesh = null;
      fig.traverse((node) => {
        if (node.userData?.face) faceMesh = node;
      });
      const face = new THREE.Vector3();
      if (faceMesh) faceMesh.getWorldPosition(face);
      else face.set(fig.position.x, fig.position.y + (fig.userData.heightFt || 5.6) * 0.88, fig.position.z);
      // Stand on the court side of a baseline figure so the camera is not inside the stands.
      const courtSide = fig.position.z > BASELINE - 2 ? -1 : 1;
      if (courtSide < 0) {
        fig.userData.faceYaw = Math.PI;
        fig.rotation.y = Math.PI;
        fig.updateMatrixWorld(true);
        if (faceMesh) faceMesh.getWorldPosition(face);
      }
      // The face is built on the player's +Z. A head mesh direction can point the camera at the back.
      const faceDir = new THREE.Vector3(Math.sin(fig.rotation.y), 0, Math.cos(fig.rotation.y));
      if (view === "body" || view === "back") {
        // Stand in front of the face so the close view shows the person, head to shoes.
        const dist = id === "boy" ? 9.6 : 8.8;
        const height = fig.userData.heightFt || 6.4;
        const sideSign = view === "back" ? -1 : 1;
        camera.position.set(
          fig.position.x + faceDir.x * dist * sideSign,
          fig.position.y + height * 0.52,
          fig.position.z + faceDir.z * dist * sideSign
        );
        camera.lookAt(fig.position.x, fig.position.y + height * 0.5, fig.position.z);
      } else {
        const close = id === "boy" ? 2.7 : 3.35;
        // A three-quarter view shows the nose, the jaw, the ears, and the eyes in the sockets.
        const side = new THREE.Vector3(faceDir.z, 0, -faceDir.x);
        camera.position.set(
          face.x + faceDir.x * close * 0.92 + side.x * 0.72,
          face.y + 0.04,
          face.z + faceDir.z * close * 0.92 + side.z * 0.72
        );
        camera.lookAt(face.x, face.y - 0.04, face.z);
      }
      camera.fov = view === "body" || view === "back" ? 32 : 28;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      return { id, view };
    },
    releasePortrait() {
      portraitHold = false;
      portraitKey.intensity = 0;
      for (const other of figures.values()) other.visible = true;
      for (const boy of [ballBoys[1], ballBoys[-1]]) boy.visible = true;
    },
    debugMotion() {
      const players = [];
      for (const fig of figures.values()) {
        if (fig.userData.sitting) continue;
        players.push({
          id: fig.userData.player.id,
          x: fig.position.x,
          z: fig.position.z,
          y: fig.position.y,
          worldY: fig.getWorldPosition(new THREE.Vector3()).y,
          parentName: fig.parent?.type || null,
          jump: fig.userData.jump || 0,
          shoeY: (() => {
            const knee = fig.userData.legL?.userData?.knee;
            const shoe = knee?.children?.[knee.children.length - 1];
            if (!shoe) return null;
            fig.updateMatrixWorld(true);
            const world = shoe.getWorldPosition(new THREE.Vector3());
            const projected = world.clone().project(camera);
            return {
              y: world.y,
              x: world.x,
              z: world.z,
              sx: projected.x,
              sy: projected.y,
              childCount: knee.children.length,
              shoeType: shoe.geometry?.type || shoe.type,
            };
          })(),
          heightFt: fig.userData.heightFt,
          pose: fig.userData.pose,
          passKind: fig.userData.passKind || null,
          guardId: fig.userData.guardId || null,
          speed: fig.userData.moveSpeed || 0,
          stepped: fig.userData.stepped || 0,
          tx: fig.userData.tx,
          tz: fig.userData.tz,
          travel: fig.userData.travelWindow || 0,
          gait: fig.userData.gait || 0,
          yaw: fig.rotation.y,
          faceYaw: fig.userData.faceYaw,
          inboundHold: Boolean(fig.userData.inboundHold),
          legL: fig.userData.legL?.rotation.x || 0,
          legR: fig.userData.legR?.rotation.x || 0,
          kneeL: fig.userData.legL?.userData?.knee?.rotation.x || 0,
          kneeR: fig.userData.legR?.userData?.knee?.rotation.x || 0,
          armL: fig.userData.armL?.rotation.x || 0,
          armR: fig.userData.armR?.rotation.x || 0,
          elbowL: fig.userData.armL?.userData?.elbow?.rotation.x || 0,
          elbowR: fig.userData.armR?.userData?.elbow?.rotation.x || 0,
          handL: fig.userData.handL ? fig.userData.handL.getWorldPosition(new THREE.Vector3()).toArray() : null,
          handR: fig.userData.handR ? fig.userData.handR.getWorldPosition(new THREE.Vector3()).toArray() : null,
          palmL: fig.userData.handL?.userData?.palm ? fig.userData.handL.localToWorld(fig.userData.handL.userData.palm.clone()).toArray() : null,
          palmR: fig.userData.handR?.userData?.palm ? fig.userData.handR.localToWorld(fig.userData.handR.userData.palm.clone()).toArray() : null,
        });
      }
      let meshes = 0;
      let visibleMeshes = 0;
      let playerMeshes = 0;
      scene.traverse((node) => {
        if (!node.isMesh && !node.isInstancedMesh) return;
        meshes += 1;
        if (node.visible) visibleMeshes += 1;
      });
      for (const fig of figures.values()) {
        fig.traverse((node) => {
          if (node.isMesh) playerMeshes += 1;
        });
      }
      let minGap = 99;
      let overlapping = 0;
      const active = [...figures.values()].filter((fig) => !fig.userData.sitting);
      for (let i = 0; i < active.length; i++) {
        for (let j = i + 1; j < active.length; j++) {
          const gap = Math.hypot(active[i].position.x - active[j].position.x, active[i].position.z - active[j].position.z);
          minGap = Math.min(minGap, gap);
          if (gap < 2.05) overlapping += 1;
        }
      }
      return {
        meshes,
        visibleMeshes,
        playerMeshes,
        minGap,
        overlapping,
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        frame: animTime,
        ball: ball.position.toArray(),
        ballMode,
        dribbleOwner,
        ballBoy: (ballBoys[1].position.z > 0 ? ballBoys[1] : ballBoys[-1]).position.toArray(),
        ballBoys: {
          pos: ballBoys[1].position.toArray(),
          neg: ballBoys[-1].position.toArray(),
        },
        retrieveSign,
        inboundPending: inboundPending ? inboundPending.playerId : null,
        carrying: Boolean(ballBoys[1].userData.carrying || ballBoys[-1].userData.carrying),
        eventType: liveEvent?.type || null,
        netShake,
        courtLive,
        rafActive: Boolean(raf),
        attempt: liveEvent?.attempt || null,
        fta: liveEvent?.fta || null,
        shooterId: liveEvent?.shooterId || null,
        players,
      };
    },
    debugFace() {
      const fig = figures.get("jordan");
      let url = null;
      fig?.traverse((node) => {
        if (node.userData?.faceMap?.image) url = node.userData.faceMap.image.toDataURL("image/png");
      });
      return url;
    },
    debugCamera() {
      return {
        option: cameraOption,
        side: camSide,
        fov: camera.fov,
        position: camera.position.toArray(),
        look: focus.toArray(),
        anchor: camAnchor.toArray(),
        aspect: camera.aspect,
        ball: ball.position.toArray(),
        distance: camera.position.distanceTo(ball.position),
        held: ballMode === "dribble",
        shooting: Boolean(shotAnchor) || ball.position.y > 6.6,
      };
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      renderer.dispose();
    },
  };
}

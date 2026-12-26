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
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  const color = new THREE.Color(hex);
  g.fillStyle = `#${color.getHexString()}`;
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 700; i++) {
    const lift = Math.random() > 0.5;
    g.fillStyle = lift
      ? `rgba(255, 236, 220, ${0.02 + Math.random() * 0.035})`
      : `rgba(40, 22, 14, ${0.015 + Math.random() * 0.03})`;
    g.fillRect(Math.random() * 128, Math.random() * 128, 1.3, 1.3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function faceTexture(skinHex, hairHex, irisHex, hairStyle = "short") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  const skin = new THREE.Color(skinHex);
  const hair = new THREE.Color(hairHex);
  const iris = new THREE.Color(irisHex);
  const skinCss = `#${skin.getHexString()}`;
  g.fillStyle = skinCss;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) {
    const warm = Math.random() > 0.45;
    g.fillStyle = warm
      ? `rgba(255, 228, 206, ${0.015 + Math.random() * 0.03})`
      : `rgba(48, 24, 16, ${0.02 + Math.random() * 0.035})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 1.2, 1.2);
  }
  // The face is projected onto the front of the head, so it is painted in the center of the canvas.
  const cx = 256;
  const eyeY = 224;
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
  shade(cx, 156, 108, 58, "rgba(255, 232, 214, 0.28)");
  shade(cx - 86, 214, 34, 52, "rgba(48, 26, 18, 0.28)");
  shade(cx + 86, 214, 34, 52, "rgba(48, 26, 18, 0.28)");
  shade(cx - 68, 292, 48, 34, "rgba(148, 68, 50, 0.24)");
  shade(cx + 68, 292, 48, 34, "rgba(148, 68, 50, 0.24)");
  shade(cx, 322, 56, 28, "rgba(70, 36, 26, 0.2)");
  shade(cx, 378, 70, 40, "rgba(52, 28, 20, 0.28)");
  shade(cx - 58, 348, 22, 30, "rgba(48, 26, 18, 0.14)");
  shade(cx + 58, 348, 22, 30, "rgba(48, 26, 18, 0.14)");
  if (hairStyle === "bald") {
    // A shaved head still has a hairline and scalp shadow. A blank crown reads as plastic.
    const stubble = hair.clone().offsetHSL(0, -0.05, -0.02);
    g.fillStyle = `#${stubble.getHexString()}`;
    g.globalAlpha = 0.2;
    for (let i = 0; i < 1400; i++) {
      const x = cx - 96 + Math.random() * 192;
      const y = 78 + Math.random() * 92;
      if (y > 148 && Math.abs(x - cx) < 70) continue;
      g.fillRect(x, y, 1.15, 1.15);
    }
    g.globalAlpha = 1;
    shade(cx, 118, 88, 40, "rgba(30, 18, 12, 0.16)");
  } else {
    const line = hair.clone().offsetHSL(0, -0.02, -0.04);
    g.fillStyle = `#${line.getHexString()}`;
    g.globalAlpha = hairStyle === "crop" || hairStyle === "fade" ? 0.28 : 0.18;
    for (let i = 0; i < 700; i++) {
      const x = cx - 92 + Math.random() * 184;
      const y = 132 + Math.random() * 42;
      if (y > 158 && Math.abs(x - cx) < 42) continue;
      g.fillRect(x, y, 1.2, 1.4);
    }
    g.globalAlpha = 1;
  }
  const brow = hair.clone().offsetHSL(0, -0.02, -0.08);
  g.fillStyle = `#${brow.getHexString()}`;
  g.globalAlpha = 0.94;
  g.beginPath();
  g.moveTo(cx - 86, 200);
  g.quadraticCurveTo(cx - 52, 176, cx - 14, 192);
  g.quadraticCurveTo(cx - 50, 208, cx - 86, 212);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(cx + 86, 200);
  g.quadraticCurveTo(cx + 52, 176, cx + 14, 192);
  g.quadraticCurveTo(cx + 50, 208, cx + 86, 212);
  g.closePath();
  g.fill();
  g.globalAlpha = 1;
  const browHair = brow.clone().offsetHSL(0, -0.02, -0.06);
  g.strokeStyle = `#${browHair.getHexString()}`;
  g.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const side = i < 23 ? -1 : 1;
    const u = (i % 23) / 22;
    const x = cx + side * (18 + u * 62);
    const y = 188 + Math.sin(u * Math.PI) * -8 + (u > 0.7 ? (u - 0.7) * 16 : 0);
    g.globalAlpha = 0.35 + (i % 5) * 0.08;
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(x, y + 5);
    g.quadraticCurveTo(x + side * 2, y - 2, x + side * 7, y - 1);
    g.stroke();
  }
  g.globalAlpha = 1;
  const eye = (x, tilt) => {
    shade(x, eyeY + 2, 40, 22, "rgba(42, 24, 16, 0.34)");
    g.fillStyle = "#f4f0ea";
    g.beginPath();
    g.moveTo(x - 30, eyeY + 1);
    g.quadraticCurveTo(x - 6, eyeY - 16, x + 28, eyeY - 1);
    g.quadraticCurveTo(x + 6, eyeY + 13, x - 30, eyeY + 1);
    g.fill();
    g.save();
    g.beginPath();
    g.moveTo(x - 24, eyeY + 1);
    g.quadraticCurveTo(x - 4, eyeY - 12, x + 22, eyeY);
    g.quadraticCurveTo(x + 4, eyeY + 10, x - 24, eyeY + 1);
    g.clip();
    const irisGrad = g.createRadialGradient(x - 1, eyeY - 1, 1, x, eyeY, 11);
    irisGrad.addColorStop(0, `#${iris.clone().offsetHSL(0, 0.04, 0.08).getHexString()}`);
    irisGrad.addColorStop(0.72, `#${iris.getHexString()}`);
    irisGrad.addColorStop(1, "#1a120c");
    g.fillStyle = irisGrad;
    g.beginPath();
    g.arc(x, eyeY + 0.4, 11.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#120e0c";
    g.beginPath();
    g.arc(x, eyeY + 0.4, 5.2, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.fillStyle = "rgba(255,255,255,0.88)";
    g.beginPath();
    g.arc(x - 2.6, eyeY - 2.2, 1.7, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(36, 20, 14, 0.9)";
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(x - 26, eyeY + 1);
    g.quadraticCurveTo(x - 4, eyeY - 13, x + 24, eyeY);
    g.stroke();
    g.strokeStyle = "rgba(92, 54, 38, 0.42)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x - 18, eyeY + 5);
    g.quadraticCurveTo(x, eyeY + 11, x + 16, eyeY + 4);
    g.stroke();
    g.strokeStyle = "rgba(70, 40, 28, 0.3)";
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(x - 20, eyeY - 7);
    g.quadraticCurveTo(x, eyeY - 14, x + 18, eyeY - 6);
    g.stroke();
  };
  eye(cx - 72, -0.04);
  eye(cx + 72, 0.04);
  shade(cx, 248, 12, 34, "rgba(255, 232, 214, 0.55)");
  shade(cx - 11, 288, 15, 30, "rgba(78, 42, 30, 0.36)");
  shade(cx + 13, 294, 15, 32, "rgba(62, 32, 22, 0.42)");
  shade(cx, 316, 13, 9, "rgba(255, 226, 206, 0.34)");
  g.fillStyle = "rgba(42, 20, 14, 0.78)";
  g.beginPath();
  g.ellipse(cx - 8.4, 322, 4.6, 2.6, -0.35, 0, Math.PI * 2);
  g.ellipse(cx + 8.4, 322, 4.6, 2.6, 0.35, 0, Math.PI * 2);
  g.fill();
  shade(cx - 9, 322, 7, 4, "rgba(30, 16, 12, 0.35)");
  shade(cx + 9, 322, 7, 4, "rgba(30, 16, 12, 0.35)");
  const lip = skin.clone().offsetHSL(0.01, 0.28, -0.16);
  const lipDark = lip.clone().offsetHSL(0, 0.06, -0.12);
  shade(cx, 338, 18, 10, "rgba(70, 36, 26, 0.16)");
  g.fillStyle = `#${lip.getHexString()}`;
  g.beginPath();
  g.moveTo(cx - 42, 350);
  g.quadraticCurveTo(cx - 18, 334, cx - 5, 342);
  g.quadraticCurveTo(cx, 337, cx + 5, 342);
  g.quadraticCurveTo(cx + 18, 334, cx + 42, 350);
  g.quadraticCurveTo(cx, 362, cx - 42, 350);
  g.fill();
  g.fillStyle = `#${lipDark.getHexString()}`;
  g.beginPath();
  g.moveTo(cx - 40, 352);
  g.quadraticCurveTo(cx, 378, cx + 40, 352);
  g.quadraticCurveTo(cx, 364, cx - 40, 352);
  g.fill();
  g.strokeStyle = "rgba(48, 22, 18, 0.7)";
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(cx - 34, 352);
  g.quadraticCurveTo(cx, 356, cx + 34, 352);
  g.stroke();
  g.strokeStyle = "rgba(72, 34, 28, 0.55)";
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(cx - 28, 354);
  g.quadraticCurveTo(cx, 358, cx + 28, 354);
  g.stroke();
  shade(cx, 384, 22, 12, "rgba(48, 26, 18, 0.16)");
  if (hairStyle === "beard") {
    const beard = hair.clone().offsetHSL(0, -0.04, -0.06);
    g.fillStyle = `#${beard.getHexString()}`;
    g.globalAlpha = 0.62;
    for (let i = 0; i < 1800; i++) {
      const x = cx - 62 + Math.random() * 124;
      const y = 328 + Math.random() * 78;
      const jaw = Math.hypot((x - cx) / 62, (y - 372) / 36);
      if (jaw > 1) continue;
      if (Math.abs(x - cx) < 24 && y < 356) continue;
      if (y < 338 && Math.abs(x - cx) > 34) continue;
      g.fillRect(x, y, 1.4, 2.1);
    }
    g.globalAlpha = 0.75;
    g.beginPath();
    g.ellipse(cx, 334, 24, 4, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function hairTexture(hex) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  const color = new THREE.Color(hex);
  const base = color.clone().offsetHSL(0, 0.02, -0.04);
  g.fillStyle = `#${base.getHexString()}`;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const lift = Math.random();
    const shade = color.clone().offsetHSL(0.01, 0.06, lift > 0.5 ? 0.16 : -0.16);
    g.strokeStyle = `#${shade.getHexString()}`;
    g.globalAlpha = 0.55 + Math.random() * 0.4;
    g.lineWidth = 1.1 + Math.random() * 1.6;
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + (Math.random() - 0.5) * 6, y + 14, x + (Math.random() - 0.5) * 4, y + 28 + Math.random() * 16);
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
  const color = new THREE.Color(hex);
  // A lock has to be wide and opaque. Thin dark strokes disappear on the scalp.
  g.fillStyle = `#${color.clone().offsetHSL(0, 0.02, -0.02).getHexString()}`;
  g.beginPath();
  g.moveTo(28, 8);
  g.quadraticCurveTo(18, 90, 34, 168);
  g.quadraticCurveTo(48, 236, 64, 248);
  g.quadraticCurveTo(82, 236, 96, 168);
  g.quadraticCurveTo(112, 90, 100, 8);
  g.quadraticCurveTo(64, 0, 28, 8);
  g.fill();
  g.lineCap = "round";
  for (let i = 0; i < 28; i++) {
    const shade = color.clone().offsetHSL(0.01, 0.04, (Math.random() - 0.35) * 0.16);
    g.strokeStyle = `#${shade.getHexString()}`;
    g.globalAlpha = 0.55 + Math.random() * 0.4;
    g.lineWidth = 2.2 + Math.random() * 2.4;
    const x = 34 + Math.random() * 60;
    g.beginPath();
    g.moveTo(x, 10 + Math.random() * 16);
    g.quadraticCurveTo(x + (Math.random() - 0.5) * 10, 120, x + (Math.random() - 0.5) * 8, 236);
    g.stroke();
  }
  g.globalAlpha = 1;
  const fade = g.createLinearGradient(0, 0, 128, 0);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(0.16, "rgba(0,0,0,1)");
  fade.addColorStop(0.84, "rgba(0,0,0,1)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 256);
  const tip = g.createLinearGradient(0, 0, 0, 256);
  tip.addColorStop(0, "rgba(0,0,0,0.2)");
  tip.addColorStop(0.1, "rgba(0,0,0,1)");
  tip.addColorStop(0.78, "rgba(0,0,0,0.95)");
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
  g.fillStyle = "#3d5670";
  g.fillRect(0, 0, 1024, 256);
  const shirts = ["#9d2434", "#1d6f72", "#c4a15a", "#d9d3c7", "#2a4664", "#31465c", "#6d4a32", "#24384c"];
  const skins = ["#8d5524", "#c68642", "#e0ac69", "#f1c27d", "#6b3f24"];
  for (let row = 0; row < 6; row++) {
    const y = 22 + row * 38;
    g.fillStyle = row % 2 ? "#34506a" : "#3d5c78";
    g.fillRect(0, y + 16, 1024, 18);
    for (let col = 0; col < 42; col++) {
      const x = 14 + col * 24 + (row % 2) * 10;
      const shirt = shirts[(col * 3 + row * 5) % shirts.length];
      const skin = skins[(col + row * 2) % skins.length];
      g.fillStyle = shirt;
      g.beginPath();
      g.ellipse(x, y + 10, 6.2, 8.2, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = skin;
      g.beginPath();
      g.arc(x, y, 3.6, 0, Math.PI * 2);
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 1);
  return tex;
}

function woodTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext("2d");
  const plank = 64;
  for (let y = 0; y < 1024; y += plank) {
    const tone = 196 + ((y / plank) % 3) * 8;
    g.fillStyle = `rgb(${tone}, ${Math.floor(tone * 0.72)}, ${Math.floor(tone * 0.38)})`;
    g.fillRect(0, y, 1024, plank);
    for (let x = 0; x < 1024; x += 180 + ((y / plank) % 2) * 40) {
      g.fillStyle = "rgba(92, 52, 18, 0.18)";
      g.fillRect(x, y, 2, plank);
    }
    g.fillStyle = "rgba(70, 38, 12, 0.28)";
    g.fillRect(0, y, 1024, 2);
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = `rgba(120, 72, 28, ${0.05 + Math.random() * 0.08})`;
      g.beginPath();
      const gy = y + 6 + Math.random() * (plank - 10);
      g.moveTo(0, gy);
      g.bezierCurveTo(240, gy + 2, 700, gy - 2, 1024, gy + 1);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 8.4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function jerseyTexture(team) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  const panel = (x) => {
    g.fillStyle = team.colors.primary;
    g.fillRect(x, 0, 256, 256);
    g.fillStyle = team.colors.accent;
    g.fillRect(x, 0, 256, 18);
    g.fillRect(x, 238, 256, 18);
    g.fillStyle = team.colors.secondary;
    g.fillRect(x + 18, 36, 220, 6);
  };
  panel(0);
  panel(256);
  const tex = new THREE.CanvasTexture(c);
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
    g.fillStyle = team.colors.accent;
    g.fillRect(x, 0, 256, 18);
    g.fillRect(x, 238, 256, 18);
    g.fillStyle = team.colors.secondary;
    g.fillRect(x + 18, 36, 220, 6);
  };
  panel(0);
  panel(256);
  const stamp = (x, label, num) => {
    if (!num && !label) return;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    if (label) {
      g.font = "700 22px sans-serif";
      g.lineWidth = 4;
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
  // Front sits at u = 0.25 after the texture offset. Back sits on the opposite panel.
  stamp(128, (team.jerseyFront || team.name || "").toUpperCase(), player.num ? String(player.num) : "");
  stamp(384, (player.short || "").toUpperCase(), player.num ? String(player.num) : "");
  // Cloth grain keeps the shirt from reading as a plastic shell.
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = i % 2 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.05)";
    g.fillRect(Math.random() * 512, Math.random() * 256, 1.4, 2.2);
  }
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
  g.font = back ? "700 36px sans-serif" : "700 34px sans-serif";
  g.lineWidth = 7;
  g.strokeStyle = team.colors.secondary;
  g.fillStyle = team.colors.ink;
  g.strokeText(label, 128, 48, 236);
  g.fillText(label, 128, 48, 236);
  g.font = "800 168px sans-serif";
  g.lineWidth = 12;
  const num = String(player.num);
  g.strokeText(num, 128, 190);
  g.fillText(num, 128, 190);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeHand(material, side, H) {
  const hand = new THREE.Group();
  const parts = [
    placePart(new THREE.SphereGeometry(H * 0.03, 10, 8), 0, -H * 0.008, H * 0.002, 1.22, 1.05, 0.58),
    placePart(new THREE.SphereGeometry(H * 0.015, 8, 6), 0, -H * 0.034, H * 0.004, 1.45, 0.66, 0.66),
  ];
  const lengths = [0.058, 0.07, 0.066, 0.052];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * H * 0.014;
    const len = H * lengths[i];
    parts.push(placePart(new THREE.CylinderGeometry(H * 0.0072, H * 0.0084, len * 0.55, 7), x, -H * 0.03 - len * 0.28, H * 0.006, 1, 1, 0.86, 0.18, 0, 0));
    parts.push(placePart(new THREE.SphereGeometry(H * 0.008, 7, 6), x, -H * 0.03 - len * 0.58, H * 0.01, 1, 1.15, 0.9));
    parts.push(placePart(new THREE.CylinderGeometry(H * 0.0062, H * 0.007, len * 0.42, 7), x, -H * 0.03 - len * 0.78, H * 0.014, 1, 1, 0.82, 0.42, 0, 0));
  }
  parts.push(placePart(
    new THREE.CylinderGeometry(H * 0.008, H * 0.009, H * 0.046, 7),
    side * H * 0.028,
    -H * 0.016,
    H * 0.01,
    1, 1, 0.9, 0.35, 0, side * 0.95
  ));
  parts.push(placePart(
    new THREE.SphereGeometry(H * 0.009, 7, 6),
    side * H * 0.04,
    -H * 0.034,
    H * 0.016,
    1, 1.1, 0.9
  ));
  // One hand mesh, not a pile of finger cylinders. Separate pieces read as a toy and stall the frame.
  hand.add(mergedMesh(parts, material));
  return hand;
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
  curry: { wrist: false, sleeve: true },
  wade: { wrist: true, sleeve: true },
  lebron: { wrist: true, sleeve: true },
  durant: { wrist: false, sleeve: true },
  harden: { wrist: false, sleeve: true },
  paul: { wrist: true, sleeve: false },
  leonard: { wrist: false, sleeve: true },
  giannis: { wrist: true, sleeve: false },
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
  const wave = Math.sin(x * 28 + z * 11) * headR * 0.012 + Math.sin(x * 9 - z * 17) * headR * 0.008;
  return headR * (crop ? 0.28 : 0.2)
    + front * headR * 0.22
    - back * headR * 0.42
    - side * headR * (fade ? 0.18 : 0.1)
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
  const lift = headR * (crop ? 0.022 : 0.034);
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const lineY = hairLine(headR, style, x, z);
    const nx = nrm.getX(i);
    const ny = nrm.getY(i);
    const nz = nrm.getZ(i);
    if (y >= lineY) {
      const bump = Math.abs(Math.sin(x * 22 + z * 13)) * headR * 0.028 + Math.abs(Math.cos(y * 17 + x * 6)) * headR * 0.02;
      const crown = Math.max(0, y / headR) * headR * (crop ? 0.02 : 0.046);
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
    alphaTest: 0.18,
    side: THREE.DoubleSide,
    roughness: 0.92,
    metalness: 0,
    depthWrite: true,
  });
  const root = new THREE.Group();
  root.position.set(0, H * 0.352, 0);
  root.scale.set(0.92, 0.92, 0.92);
  const scalpMat = mat.clone();
  scalpMat.map = mat.map;
  scalpMat.transparent = true;
  scalpMat.alphaTest = 0.04;
  const cropStyle = look.style === "crop" || look.style === "fade" || bald;
  scalpMat.onBeforeCompile = (shader) => {
    shader.uniforms.uHeadR = { value: headR };
    shader.uniforms.uCrop = { value: cropStyle ? 1 : 0 };
    shader.uniforms.uFade = { value: look.style === "fade" ? 1 : 0 };
    shader.uniforms.uBald = { value: bald ? 1 : 0 };
    shader.vertexShader = `varying vec3 vHairP;\n${shader.vertexShader}`.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nvHairP = position;"
    );
    shader.fragmentShader = `varying vec3 vHairP;\nuniform float uHeadR;\nuniform float uCrop;\nuniform float uFade;\nuniform float uBald;\n${shader.fragmentShader}`.replace(
      "#include <clipping_planes_fragment>",
      `#include <clipping_planes_fragment>
      float front = max(0.0, vHairP.z / max(0.001, uHeadR));
      float back = max(0.0, -vHairP.z / max(0.001, uHeadR));
      float side = abs(vHairP.x / max(0.001, uHeadR));
      float wave = sin(vHairP.x * 26.0 + vHairP.z * 13.0) * uHeadR * 0.012;
      float line = uHeadR * (uBald > 0.5 ? 0.42 : uCrop > 0.5 ? 0.28 : 0.2) + front * uHeadR * 0.22 - back * uHeadR * 0.42 - side * uHeadR * (uFade > 0.5 ? 0.18 : 0.1) + wave;
      float edge = smoothstep(line - uHeadR * 0.1, line + uHeadR * 0.015, vHairP.y);
      if (edge < 0.03) discard;
      diffuseColor.a *= edge;`
    );
  };
  scalpMat.customProgramCacheKey = () => `scalp-${look.style}`;
  if (bald) {
    // A shaved head is skin. A second shell on the skull reads as a helmet.
    hips.add(root);
    return;
  }
  // A tight hair mass follows the skull. Cards break the edge so it does not read as a helmet.
  const scalp = new THREE.Mesh(hairScalp(headR, look.style), scalpMat);
  scalp.castShadow = false;
  root.add(scalp);
  // Close the crown. The skull can show through the hair shell at the top of the head.
  const crownCap = new THREE.Mesh(
    new THREE.SphereGeometry(headR * 0.94, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshLambertMaterial({ color: 0xffffff, map: hairTexture(look.color), roughness: 0.9 })
  );
  crownCap.scale.set(0.92, 1.22, 1.02);
  crownCap.position.y = headR * 0.2;
  crownCap.castShadow = false;
  root.add(crownCap);

  const crop = look.style === "crop" || look.style === "fade";
  // A few short locks break the hairline. A full net of cards reads as a cracked shell.
  // Cards laid over the scalp read as a cracked helmet. The hair shell and its hairline carry the cut.
  const cards = 0;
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
  for (let i = 0; i < cards; i++) {
    const yaw = rand() * Math.PI * 2;
    const lift = 0.12 + rand() * 0.82;
    const y = Math.sin(lift * Math.PI * 0.5) * headR;
    const ring = Math.cos(lift * Math.PI * 0.5) * headR;
    const x = Math.cos(yaw) * ring;
    const z = Math.sin(yaw) * ring;
    const lineY = hairLine(headR, look.style, x, z);
    // Cards that hang past the hairline read as bangs on a helmet.
    if (y < lineY + headR * 0.08) continue;
    if (z > headR * 0.18 && y < lineY + headR * 0.28) continue;
    const side = Math.abs(x) / headR;
    const shortSide = look.style === "fade" && side > 0.42;
    // Keep each lock on the scalp. A long card hangs over the forehead like a mop.
    const room = Math.max(headR * 0.04, y - lineY - headR * 0.01);
    const len = Math.min(Math.max(room * 0.45, headR * 0.04), headR * (crop ? (shortSide ? 0.07 : 0.09) : 0.14) * (0.85 + rand() * 0.2));
    const wide = headR * (crop ? 0.1 : 0.12) * (0.85 + rand() * 0.2);
    const normal = new THREE.Vector3(x, y, z).normalize();
    const growth = new THREE.Vector3(0, -1, -0.15);
    growth.addScaledVector(normal, -growth.dot(normal));
    if (growth.lengthSq() < 1e-6) growth.set(0, 0, -1);
    growth.normalize();
    const across = new THREE.Vector3().crossVectors(growth, normal).normalize();
    const origin = normal.clone().multiplyScalar(headR * (crop ? 1.02 : 1.035));
    pushCard(origin, across, growth, normal, wide, len);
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
    const back = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.62, 10, 8), massMat);
    back.scale.set(0.88, 0.52, 0.28);
    back.position.set(0, -headR * 0.02, -headR * 0.62);
    back.castShadow = false;
    root.add(back);
  }
  hips.add(root);
}

function sculptJersey(H) {
  const height = H * 0.25;
  const geo = new THREE.CylinderGeometry(1, 1, height, 28, 14, false);
  const pos = geo.attributes.position;
  const half = height * 0.5;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp((y + half) / height, 0, 1);
    let rx;
    let rz;
    if (t < 0.18) {
      rx = H * 0.07;
      rz = H * 0.05;
    } else if (t < 0.48) {
      const u = (t - 0.18) / 0.3;
      rx = H * (0.07 + u * 0.018);
      rz = H * (0.05 + u * 0.012);
    } else if (t < 0.78) {
      const u = (t - 0.48) / 0.3;
      rx = H * (0.088 + u * 0.022);
      rz = H * (0.062 + u * 0.01);
    } else {
      const u = (t - 0.78) / 0.22;
      rx = H * (0.11 - u * 0.016);
      rz = H * (0.072 - u * 0.01);
    }
    const x = pos.getX(i);
    const z = pos.getZ(i);
    if (Math.hypot(x, z) < 0.001) {
      pos.setXYZ(i, 0, y, 0);
      continue;
    }
    const ang = Math.atan2(x, z);
    const chest = t > 0.4 && t < 0.8 && Math.cos(ang) > 0.05 ? 1.06 : 1;
    const back = Math.cos(ang) < -0.2 ? 0.96 : 1;
    // A neckline that dips in front reads as a shirt. A closed tube reads as a barrel.
    const neckDip = t > 0.86 && Math.cos(ang) > 0.35 ? (t - 0.86) * H * 0.18 * Math.cos(ang) : 0;
    pos.setXYZ(i, Math.sin(ang) * rx, y - neckDip, Math.cos(ang) * rz * chest * back);
  }
  geo.computeVertexNormals();
  return geo;
}

function limb(radius, length, material) {
  // A tapered limb with rounded ends that overlap the next segment. Open tubes and ball joints read as a mannequin.
  const geo = new THREE.CylinderGeometry(radius * 0.8, radius, length, 10, 5, false);
  const pos = geo.attributes.position;
  const half = length * 0.5;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const t = THREE.MathUtils.clamp((y + half) / Math.max(0.001, length), 0, 1);
    const belly = 1 + Math.sin(t * Math.PI) * 0.12;
    x *= belly;
    z *= belly * 0.88;
    const end = Math.min(t, 1 - t);
    if (end < 0.16) {
      const round = 1 - (0.16 - end) / 0.16;
      const cap = Math.sqrt(Math.max(0, 1 - (1 - round) * (1 - round)));
      x *= 0.78 + cap * 0.22;
      z *= 0.78 + cap * 0.22;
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
    placePart(new THREE.SphereGeometry(H * 0.026, 8, 6), 0, H * 0.004, H * 0.03, 0.95, 0.55, 1.95),
    placePart(new THREE.SphereGeometry(H * 0.02, 8, 6), 0, -H * 0.002, H * 0.062, 1.05, 0.48, 1.15),
  ], upper));
  shoe.add(mergedMesh([
    placePart(new THREE.SphereGeometry(H * 0.02, 8, 6), 0, H * 0.004, -H * 0.02, 1.02, 0.72, 0.7),
  ], accent));
  const soleMesh = mergedMesh([
    placePart(new THREE.CylinderGeometry(H * 0.024, H * 0.026, H * 0.012, 8), 0, -H * 0.016, H * 0.028, 1.05, 1, 2.35),
  ], sole);
  shoe.add(soleMesh);
  return shoe;
}

function sculptHead(radius) {
  const geo = new THREE.SphereGeometry(radius, 48, 36);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ny = y / radius;
    const nx = x / radius;
    // A skull is taller than it is wide, with a jaw and a round chin. A ball reads as a doll.
    x *= 0.86;
    z *= 0.98;
    y *= 1.16;
    if (ny > 0.42) {
      const crown = Math.min(1, (ny - 0.42) / 0.58);
      x *= 1 - crown * 0.04;
      z *= 1 - crown * 0.03;
    }
    if (ny < 0.08) {
      const jaw = Math.min(1, (0.08 - ny) / 0.7);
      x *= 1 - jaw * 0.1;
      if (z > 0) z += jaw * radius * 0.03;
    }
    if (ny < -0.62) {
      const chin = Math.min(1, (-ny - 0.62) / 0.4);
      x *= 1 - chin * 0.16;
      y += chin * radius * 0.06;
      if (z > 0) z += chin * radius * 0.02;
    }
    if (z < 0) z *= 0.92;
    // Flatten the face so the features sit on a plane instead of a sphere.
    if (z > 0 && ny > -0.28 && ny < 0.48 && Math.abs(nx) < 0.72) {
      z = z * 0.9 + radius * 0.1;
    }
    if (z > 0 && ny > 0.1 && ny < 0.34 && Math.abs(nx) < 0.58) z += radius * 0.04;
    if (z > 0 && ny > -0.02 && ny < 0.16 && Math.abs(nx) > 0.12 && Math.abs(nx) < 0.46) z -= radius * 0.05;
    if (z > 0 && Math.abs(nx) > 0.2 && Math.abs(nx) < 0.58 && ny > -0.24 && ny < 0.06) z += radius * 0.035;
    if (z > 0 && Math.abs(nx) < 0.11 && ny > -0.2 && ny < 0.18) {
      const bridge = 1 - Math.abs(nx) / 0.11;
      const along = 1 - Math.abs(ny - 0.0) / 0.22;
      z += Math.max(0, bridge * along) * radius * 0.15;
    }
    if (z > 0 && Math.abs(nx) < 0.08 && ny > -0.28 && ny < -0.08) z += radius * 0.06;
    if (z > 0 && Math.abs(nx) < 0.18 && ny > -0.4 && ny < -0.24) z += radius * 0.03;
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
  const skin = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: skinTexture(skinTone),
    roughness: 0.58,
    metalness: 0,
  });
  const faceMap = faceTexture(skinTone, (HAIR_LOOK[player.id] || {}).color || player.hair || 0x1c140e, faceTune(player.id).iris, (HAIR_LOOK[player.id] || {}).style || "short");
  const faceSkin = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: skinTexture(skinTone),
    roughness: 0.62,
    metalness: 0,
  });
  const baldHead = ((HAIR_LOOK[player.id] || {}).style || "short") === "bald";
  faceSkin.onBeforeCompile = (shader) => {
    shader.uniforms.uFace = { value: faceMap };
    shader.uniforms.uHeadR = { value: H * 0.054 };
    shader.uniforms.uBald = { value: baldHead ? 1 : 0 };
    shader.vertexShader = `varying vec3 vFaceP;\n${shader.vertexShader}`.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nvFaceP = position;"
    );
    shader.fragmentShader = `varying vec3 vFaceP;\nuniform sampler2D uFace;\nuniform float uHeadR;\nuniform float uBald;\n${shader.fragmentShader}`.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
      float front = smoothstep(-uHeadR * 0.02, uHeadR * 0.16, vFaceP.z);
      float cheek = 1.0 - smoothstep(uHeadR * 0.62, uHeadR * 0.9, abs(vFaceP.x));
      float faceW = front * cheek;
      if (faceW > 0.02) {
        vec2 fuv = vec2(0.5 + vFaceP.x / (uHeadR * 2.05), 0.5 + vFaceP.y / (uHeadR * 1.72));
        vec4 face = texture2D(uFace, fuv);
        diffuseColor.rgb = mix(diffuseColor.rgb, face.rgb, min(1.0, faceW * 1.2));
      }
      if (uBald > 0.5 && vFaceP.y > uHeadR * 0.18) {
        float stubble = 0.82 + 0.08 * sin(vFaceP.x * 90.0) * sin(vFaceP.z * 70.0);
        diffuseColor.rgb *= mix(1.0, stubble, smoothstep(uHeadR * 0.18, uHeadR * 0.55, vFaceP.y));
      }`
    );
  };
  faceSkin.customProgramCacheKey = () => baldHead ? "face-project-bald" : "face-project";
  const jerseyMat = new THREE.MeshLambertMaterial({ color: team.colors.primary, roughness: 0.62 });
  const shortsMat = new THREE.MeshLambertMaterial({ color: team.colors.secondary, roughness: 0.7 });
  const trimMat = new THREE.MeshLambertMaterial({ color: team.colors.accent, roughness: 0.4 });
  const shoes = SHOE_LOOK[player.id] || { upper: 0xf4f1ea, sole: 0x1a1a1a, accent: team.colors.primary };
  const shoeMat = new THREE.MeshLambertMaterial({ color: shoes.upper, roughness: 0.38 });
  const soleMat = new THREE.MeshLambertMaterial({ color: shoes.sole, roughness: 0.55 });
  const shoeAccent = new THREE.MeshLambertMaterial({ color: shoes.accent, roughness: 0.42 });
  const sockMat = new THREE.MeshLambertMaterial({ color: 0xf7f4ee, roughness: 0.62 });
  const gear = GEAR_LOOK[player.id] || { wrist: false, sleeve: false };
  const gearMat = new THREE.MeshLambertMaterial({ color: team.colors.secondary, roughness: 0.7 });

  // Athletic stance: longer legs, narrower waist, wider shoulders than the old tube body.
  const hipY = H * 0.52;
  const hips = new THREE.Group();
  hips.position.y = hipY;
  group.add(hips);

  // Basketball shorts follow the hips instead of sitting on a ball.
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.078, H * 0.086, H * 0.11, 18, 4), shortsMat);
  seat.position.y = -H * 0.03;
  seat.scale.set(1.12, 1, 0.86);
  seat.castShadow = true;
  hips.add(seat);
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.078, H * 0.08, H * 0.018, 16), trimMat);
  waist.scale.set(1.08, 1, 0.82);
  waist.position.y = H * 0.024;
  hips.add(waist);

  const jerseyMap = playerJerseyTexture(team, player);
  const jerseyMatMapped = new THREE.MeshStandardMaterial({
    map: jerseyMap,
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0,
  });
  const jersey = new THREE.Mesh(sculptJersey(H), jerseyMatMapped);
  jersey.position.y = H * 0.148;
  jersey.castShadow = true;
  jersey.receiveShadow = true;
  hips.add(jersey);
  // A shoulder yoke joins the arms to the shirt. Bare ball shoulders read as a mannequin.
  const yoke = new THREE.Mesh(new THREE.SphereGeometry(H * 0.046, 12, 8), jerseyMat);
  yoke.scale.set(2.15, 0.42, 0.78);
  yoke.position.y = H * 0.2;
  yoke.castShadow = true;
  hips.add(yoke);
  const hem = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.078, H * 0.08, H * 0.012, 16), trimMat);
  hem.scale.set(1.02, 1, 0.8);
  hem.position.y = H * 0.038;
  hips.add(hem);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.028, H * 0.04, H * 0.062, 16), skin);
  neck.position.y = H * 0.248;
  neck.castShadow = true;
  hips.add(neck);
  const traps = new THREE.Mesh(new THREE.SphereGeometry(H * 0.046, 12, 8), skin);
  traps.scale.set(1.85, 0.36, 0.8);
  traps.position.y = H * 0.228;
  traps.castShadow = false;
  traps.visible = true;
  hips.add(traps);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(H * 0.03, 10, 8), skin);
  jaw.scale.set(1.05, 0.55, 0.9);
  jaw.position.y = H * 0.292;
  jaw.castShadow = false;
  jaw.visible = false;
  hips.add(jaw);
  const headR = H * 0.054;
  const tune = faceTune(player.id);
  const head = new THREE.Mesh(sculptHead(headR), faceSkin);
  head.position.y = H * 0.352;
  head.scale.set(0.92, 0.92, 0.92);
  head.castShadow = true;
  head.userData.face = true;
  hips.add(head);

  // Features follow the head, so the face stays human in a close view.
  const face = new THREE.Group();
  face.position.copy(head.position);
  face.scale.copy(head.scale);
  face.userData.skip = true;
  hips.add(face);
  const eyeWhite = new THREE.MeshLambertMaterial({ color: 0xf3efe8, roughness: 0.28 });
  const irisMat = new THREE.MeshLambertMaterial({ color: tune.iris, roughness: 0.24 });
  const eyeMat = new THREE.MeshLambertMaterial({ color: 0x0c0907, roughness: 0.2 });
  const lidMat = new THREE.MeshLambertMaterial({ color: skinFor(player), roughness: 0.58 });
  const browMat = new THREE.MeshLambertMaterial({ color: (HAIR_LOOK[player.id] || {}).color || player.hair || 0x1c140e, roughness: 0.82 });
  const lip = new THREE.Color(skinFor(player)).offsetHSL(0.015, 0.22, -0.12);
  const mouthMat = new THREE.MeshLambertMaterial({ color: lip, roughness: 0.48 });
  // Lips sit on the front of the head. A dark hole reads as a mask.
  const upperLip = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.16, 12, 8), mouthMat);
  upperLip.scale.set(1.7, 0.28, 0.32);
  upperLip.position.set(0, -headR * 0.34, headR * 0.86);
  const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.15, 12, 8), mouthMat);
  lowerLip.scale.set(1.55, 0.32, 0.3);
  lowerLip.position.set(0, -headR * 0.42, headR * 0.84);
  face.add(upperLip, lowerLip);
  const earL = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.22, 12, 10), skin);
  const earR = earL.clone();
  earL.position.set(-headR * 0.9, -headR * 0.04, -headR * 0.02);
  earR.position.set(headR * 0.9, -headR * 0.04, -headR * 0.02);
  earL.scale.set(0.38, 1.05, 0.55);
  earR.scale.set(0.38, 1.05, 0.55);
  earL.rotation.z = 0.18;
  earR.rotation.z = -0.18;
  face.add(earL, earR);
  addHair(hips, player, headR, H);

  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * H * 0.104, H * 0.2, 0);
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
    const upper = limb(H * 0.04, H * 0.158, skin);
    upper.position.y = -H * 0.1;
    // A short sleeve covers the shoulder where the arm meets the shirt.
    const jerseySleeve = limb(H * 0.058, H * 0.15, jerseyMat);
    jerseySleeve.position.set(side * -H * 0.018, -H * 0.03, 0);
    const delt = new THREE.Mesh(new THREE.SphereGeometry(H * 0.05, 12, 8), jerseyMat);
    delt.scale.set(1.18, 0.96, 1.02);
    delt.position.set(side * -H * 0.028, H * 0.012, 0);
    delt.castShadow = true;
    const elbow = new THREE.Group();
    elbow.position.y = -H * 0.168;
    const forearm = limb(H * 0.028, H * 0.136, skin);
    forearm.position.y = -H * 0.08;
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
    const hand = makeHand(skin, side, H);
    hand.position.y = -H * 0.148;
    elbow.add(forearm, hand);
    shoulder.add(sleeve, delt, upper, jerseySleeve, elbow);
    shoulder.userData.hand = hand;
    shoulder.rotation.z = side * 0.08;
    // Face, nose, and toes point toward +Z. Positive rotation.x swings a hanging
    // limb toward -Z, so the rest pose stays near zero and the elbow bends the other way.
    shoulder.rotation.x = -0.04;
    shoulder.userData.elbow = elbow;
    return shoulder;
  }

  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * H * 0.046, -H * 0.01, 0);
    const thighLen = H * 0.248;
    const shortLeg = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.052, H * 0.05, H * 0.24, 16), shortsMat);
    shortLeg.position.set(0, -H * 0.12, 0);
    shortLeg.scale.set(1.08, 1, 0.96);
    shortLeg.castShadow = true;
    // A flat hem, not a sphere. A sphere at the knee reads as a circular joint when a player sits.
    const shortHem = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.054, H * 0.052, H * 0.018, 16), shortsMat);
    shortHem.scale.set(1.08, 1, 0.96);
    shortHem.position.set(0, -H * 0.236, 0);
    // Shorts follow the thigh so a seated leg stays covered instead of showing an open tube.
    hip.add(shortLeg, shortHem);
    const thigh = limb(H * 0.05, thighLen, skin);
    thigh.scale.set(1.04, 1, 1.02);
    thigh.position.y = -thighLen * 0.5;
    const knee = new THREE.Group();
    knee.position.y = -thighLen;
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(H * 0.03, 8, 6), skin);
    kneeCap.scale.set(1.02, 0.62, 0.78);
    kneeCap.position.set(0, H * 0.004, H * 0.012);
    kneeCap.castShadow = false;
    knee.add(kneeCap);
    const shinLen = H * 0.228;
    const shin = limb(H * 0.034, shinLen * 0.7, skin);
    const calf = new THREE.Mesh(new THREE.SphereGeometry(H * 0.032, 10, 8), skin);
    calf.position.set(0, -shinLen * 0.26, -H * 0.014);
    calf.scale.set(0.92, 1.4, 0.8);
    calf.castShadow = false;
    shin.position.y = -shinLen * 0.34;
    // Cover the lower shin completely. A short sock sitting on the skin capsule z-fought into stripes.
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.034, H * 0.032, H * 0.132, 14), sockMat);
    sock.position.y = -shinLen + H * 0.055;
    sock.castShadow = true;
    const shoe = sculptShoe(H, shoeMat, soleMat, shoeAccent);
    shoe.position.set(0, -shinLen - H * 0.012, H * 0.01);
    knee.add(shin, calf, sock, shoe);
    hip.add(thigh, knee);
    hip.userData.knee = knee;
    return hip;
  }

  const armL = makeArm(-1);
  const armR = makeArm(1);
  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  hips.add(armL, armR, legL, legR);

  const sideStripeL = new THREE.Mesh(new THREE.BoxGeometry(H * 0.01, H * 0.15, H * 0.008), trimMat);
  const sideStripeR = sideStripeL.clone();
  sideStripeL.position.set(-H * 0.1, -H * 0.04, 0);
  sideStripeR.position.set(H * 0.1, -H * 0.04, 0);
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
  group.position.set(zSign * 4.2, 0, zSign * (BASELINE + 1.2));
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

function makeHoop(zSign) {
  const g = new THREE.Group();
  const steel = new THREE.MeshLambertMaterial({ color: 0xb7c0c8, metalness: 0.72, roughness: 0.28 });
  const darkSteel = new THREE.MeshLambertMaterial({ color: 0x5d6872, metalness: 0.64, roughness: 0.32 });
  const padMat = new THREE.MeshLambertMaterial({ color: 0x1a3f6e, roughness: 0.62 });
  const glass = new THREE.MeshLambertMaterial({
    color: 0xf4fbff,
    transparent: true,
    opacity: 0.28,
    roughness: 0.08,
    metalness: 0.02,
    depthWrite: false,
  });
  const frameMat = new THREE.MeshLambertMaterial({ color: 0xf8fbff, roughness: 0.28, metalness: 0.08 });
  const squareMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const rimMat = new THREE.MeshLambertMaterial({
    color: 0xff5a12,
    emissive: 0xff3b00,
    emissiveIntensity: 0.28,
    metalness: 0.62,
    roughness: 0.22,
  });
  const netMat = new THREE.MeshLambertMaterial({ color: 0xf7f4ee, roughness: 0.72 });

  const stanchionZ = zSign * (BASELINE + 4.6);
  const boardZ = zSign * (BASELINE - 4);
  const rimZ = zSign * HOOP_Z;
  const armY = 12.15;
  const armEndZ = boardZ + zSign * 0.12;

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 2.4), padMat);
  base.position.set(0, 0.58, stanchionZ);
  base.castShadow = true;
  base.receiveShadow = true;

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 12.4, 16), steel);
  pole.position.set(0, 6.7, stanchionZ);
  pole.castShadow = true;

  const armLen = Math.abs(stanchionZ - armEndZ);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, armLen), steel);
  arm.position.set(0, armY, (stanchionZ + armEndZ) / 2);
  arm.castShadow = true;

  const brace = strut(
    new THREE.Vector3(0, 8.1, stanchionZ),
    new THREE.Vector3(0, armY - 0.05, boardZ + zSign * 1.4),
    0.055,
    darkSteel
  );

  const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 0.14), steel);
  hanger.position.set(0, 11.35, boardZ + zSign * 0.2);
  hanger.castShadow = true;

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

  // 18-inch rim, with a tube thick enough to read from the courtside camera.
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.068, 18, 56), rimMat);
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

  g.add(base, pole, arm, brace, hanger, board, squareEdge, square, bottomPad, rim, neck, spring, sidePadL, sidePadR);

  // Diamond net. The bottom opening stays wider than the ball so a make can drop through.
  // The net group sits on the rim. A make flares it around the rim, not around center court.
  const net = new THREE.Group();
  net.position.set(0, 0, rimZ);
  const strands = 18;
  for (let i = 0; i < strands; i++) {
    const a = (i / strands) * Math.PI * 2;
    const b = ((i + 1) / strands) * Math.PI * 2;
    const topR = 0.74;
    const midR = 0.66;
    const botR = 0.58;
    const cord = (x1, y1, z1, x2, y2, z2) => {
      const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 1, 5), netMat);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dy, dz);
      strand.scale.y = len;
      strand.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
      strand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
      net.add(strand);
    };
    cord(Math.cos(a) * topR, 9.94, Math.sin(a) * topR, Math.cos(a + 0.16) * midR, 9.22, Math.sin(a + 0.16) * midR);
    cord(Math.cos(b) * topR, 9.94, Math.sin(b) * topR, Math.cos(a + 0.16) * midR, 9.22, Math.sin(a + 0.16) * midR);
    cord(Math.cos(a + 0.16) * midR, 9.22, Math.sin(a + 0.16) * midR, Math.cos(a) * botR, 8.42, Math.sin(a) * botR);
  }
  const netRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.012, 6, 24), netMat);
  netRing.rotation.x = Math.PI / 2;
  netRing.position.set(0, 8.4, 0);
  net.add(netRing);
  g.add(net);

  g.userData.rim = rim;
  g.userData.net = net;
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
      new THREE.MeshLambertMaterial({ color: zSign > 0 ? 0x8d2432 : 0x176868, roughness: 0.58 })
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

function buildCrowd(scene) {
  const seats = [];
  const addSeat = (x, y, z, yaw, row, col) => {
    if ((col + row) % 3 === 0) return;
    // Break the even grid so the stands do not read as one repeating stamp.
    const jitterX = (((col * 17 + row * 9) % 7) - 3) * 0.16;
    const jitterZ = (((col * 5 + row * 13) % 7) - 3) * 0.14;
    const stand = (col + row * 3) % 9 === 0 ? 0.42 : 0;
    seats.push([x + jitterX, y + stand, z + jitterZ, yaw + (((col + row) % 5) - 2) * 0.08, row, col]);
  };
  for (let row = 0; row < 10; row++) {
    const y = 1.55 + row * 1.02;
    for (let i = 0; i < 32; i++) {
      const x = -42 + i * 2.7;
      addSeat(x, y, BASELINE + 9.5 + row * 2.05, 0, row, i);
      addSeat(x, y, -(BASELINE + 9.5 + row * 2.05), Math.PI, row, i + 3);
    }
    for (let i = 0; i < 40; i++) {
      const z = -54 + i * 2.75;
      addSeat(COURT_W / 2 + 11.6 + row * 2.0, y, z, -Math.PI / 2, row, i);
      addSeat(-(COURT_W / 2 + 11.6 + row * 2.0), y, z, Math.PI / 2, row, i + 5);
    }
  }
  for (let row = 0; row < 6; row++) {
    const y = 13.6 + row * 1.12;
    for (let i = 0; i < 36; i++) {
      const x = -48 + i * 2.75;
      addSeat(x, y, BASELINE + 23.2 + row * 2.1, 0, row + 10, i);
      addSeat(x, y, -(BASELINE + 23.2 + row * 2.1), Math.PI, row + 10, i + 2);
    }
    for (let i = 0; i < 44; i++) {
      const z = -58 + i * 2.7;
      addSeat(COURT_W / 2 + 25.2 + row * 2.05, y, z, -Math.PI / 2, row + 10, i);
      addSeat(-(COURT_W / 2 + 25.2 + row * 2.05), y, z, Math.PI / 2, row + 10, i + 4);
    }
  }
  const torsoGeo = new THREE.CapsuleGeometry(0.2, 0.34, 2, 5);
  const headGeo = new THREE.SphereGeometry(0.15, 6, 4);
  const legGeo = new THREE.CapsuleGeometry(0.07, 0.26, 1, 4);
  const hairGeo = new THREE.SphereGeometry(0.16, 5, 3, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const cloth = new THREE.MeshLambertMaterial({ roughness: 0.74 });
  const skinMat = new THREE.MeshLambertMaterial({ roughness: 0.62 });
  const hairMat = new THREE.MeshLambertMaterial({ roughness: 0.8 });
  const torsos = new THREE.InstancedMesh(torsoGeo, cloth, seats.length);
  const heads = new THREE.InstancedMesh(headGeo, skinMat, seats.length);
  const legs = new THREE.InstancedMesh(legGeo, cloth, seats.length);
  const hairs = new THREE.InstancedMesh(hairGeo, hairMat, seats.length);
  const dummy = new THREE.Object3D();
  const shirts = [0x8d1f2d, 0x1d5f68, 0xc4a15a, 0xe7e1d6, 0x24384c, 0x6d4a32, 0x1b3d63, 0x3d4a38, 0x7a3048, 0xd8c7a2];
  const skins = [0xf0d2b4, 0xe0b48a, 0xc68642, 0x8d5524, 0x6b3f24, 0x4a2e1c, 0xd7a574];
  const hairsColors = [0x1a120c, 0x3a2818, 0x6a4a2c, 0x2a2018, 0x8a6840, 0x111111];
  seats.forEach((seat, i) => {
    const lean = ((seat[4] * 3 + seat[5]) % 5) * 0.03;
    dummy.position.set(seat[0], seat[1] + 0.62, seat[2]);
    dummy.rotation.set(lean, seat[3], 0);
    dummy.scale.set(0.92 + (i % 5) * 0.03, 0.94 + (i % 4) * 0.04, 0.9);
    dummy.updateMatrix();
    torsos.setMatrixAt(i, dummy.matrix);
    torsos.setColorAt(i, new THREE.Color(shirts[(seat[4] * 7 + seat[5] * 3) % shirts.length]));
    dummy.position.y = seat[1] + 1.08;
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    heads.setMatrixAt(i, dummy.matrix);
    heads.setColorAt(i, new THREE.Color(skins[(seat[5] * 5 + seat[4]) % skins.length]));
    dummy.position.y = seat[1] + 1.16;
    dummy.updateMatrix();
    hairs.setMatrixAt(i, dummy.matrix);
    hairs.setColorAt(i, new THREE.Color(hairsColors[(seat[4] + seat[5] * 2) % hairsColors.length]));
    dummy.position.set(seat[0], seat[1] + 0.28, seat[2]);
    dummy.rotation.set(-1.15, seat[3], 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    legs.setMatrixAt(i, dummy.matrix);
    legs.setColorAt(i, new THREE.Color(0x1c2430));
  });
  for (const mesh of [torsos, heads, legs, hairs]) {
    mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = false;
    scene.add(mesh);
  }
  return { torsos, heads, legs, hairs, seats };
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

  scene.add(new THREE.HemisphereLight(0xfff8ee, 0xc4a070, 0.82));
  scene.add(new THREE.AmbientLight(0xfff6ea, 0.28));

  const key = new THREE.DirectionalLight(0xfff4e0, 1.55);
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

  const fill = new THREE.DirectionalLight(0xe7f0ff, 0.72);
  fill.position.set(-24, 20, -12);
  scene.add(fill);

  const courtGlow = new THREE.SpotLight(0xfff6e4, 32, 120, Math.PI / 4.2, 0.38, 1.02);
  courtGlow.position.set(0, 30, 0);
  courtGlow.target.position.set(0, 0, 0);
  scene.add(courtGlow);
  scene.add(courtGlow.target);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(COURT_W + 18, COURT_L + 16),
    new THREE.MeshLambertMaterial({ map: woodTexture(), roughness: 0.38, metalness: 0.02 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(COURT_W + 36, COURT_L + 34),
    new THREE.MeshLambertMaterial({ color: 0x243444, roughness: 0.92 })
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.03;
  apron.receiveShadow = true;
  scene.add(apron);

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
      crowdDummy.position.set(seat[0], seat[1] + 0.62 + lift, seat[2]);
      crowdDummy.rotation.set(0, seat[3], 0);
      crowdDummy.scale.set(0.96, 1.02 + lift * 0.35, 0.94);
      crowdDummy.updateMatrix();
      crowd.torsos.setMatrixAt(i, crowdDummy.matrix);
      crowdDummy.position.y = seat[1] + 1.08 + lift;
      crowdDummy.scale.set(1, 1, 1);
      crowdDummy.updateMatrix();
      crowd.heads.setMatrixAt(i, crowdDummy.matrix);
      crowdDummy.position.y = seat[1] + 1.16 + lift;
      crowdDummy.updateMatrix();
      crowd.hairs.setMatrixAt(i, crowdDummy.matrix);
    });
    crowd.torsos.instanceMatrix.needsUpdate = true;
    crowd.heads.instanceMatrix.needsUpdate = true;
    crowd.hairs.instanceMatrix.needsUpdate = true;
    void t;
  }

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(BALL_RADIUS, 36, 28),
    new THREE.MeshLambertMaterial({ map: ballTexture(), roughness: 0.7, metalness: 0.02 })
  );
  ball.castShadow = true;
  ball.position.set(0, 4, 0);
  scene.add(ball);

  let home = null;
  let away = null;
  const figures = new Map();
  let hoopPos = null;
  let hoopNeg = null;
  let raf = 0;
  let running = true;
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
  let stealLive = null;
  let inboundHoldAt = 0;
  let inboundPass = null;
  let inboundDone = false;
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

  function spots(team, offense, sign, event = liveEvent) {
    const hoop = sign * HOOP_Z;
    const players = lineupIds(team, event).map((id) => team.players.find((p) => p.id === id)).filter(Boolean);
    const offenseSpot = {
      PG: [0.4, hoop - sign * 25.5],
      SG: [-20.4, hoop - sign * 15.2],
      SF: [20.4, hoop - sign * 15.2],
      PF: [-8.6, hoop - sign * 8.4],
      C: [7.2, hoop - sign * 4.6],
    };
    const defenseSpot = {
      PG: [0.2, hoop - sign * 22.2],
      SG: [-17.2, hoop - sign * 13.4],
      SF: [17.2, hoop - sign * 13.4],
      PF: [-7.2, hoop - sign * 6.6],
      C: [5.6, hoop - sign * 3.4],
    };
    return players.map((p) => {
      const spot = (offense ? offenseSpot : defenseSpot)[p.pos] || [0, hoop - sign * 18];
      return { id: p.id, x: spot[0], z: spot[1] };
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
    } else if (retrieveSign && (inboundPending || Math.abs(ball.position.z - retrieveSign * BASELINE) < 16)) {
      // Stay on this sideline and slide to the scored basket so the ball boy,
      // the inbounder behind the baseline, and the ball stay in the same frame.
      // The inbounder stands off the stanchion so the post does not hide him.
      targetZ = retrieveSign * (BASELINE - 1.4);
      lookX = 7.2;
      lookY = 4.4;
      lookZ = retrieveSign * (BASELINE + 0.8);
    } else if (livePass?.fromId && livePass?.toId) {
      // Frame the passer and the receiver. Following only the ball leaves the pass as a loose ball in the air.
      const from = figures.get(livePass.fromId);
      const to = figures.get(livePass.toId);
      const midZ = from && to ? (from.position.z + to.position.z) * 0.5 : ball.position.z;
      targetZ = THREE.MathUtils.clamp(midZ, -36, 36);
      lookX = from && to ? (from.position.x + to.position.x) * 0.5 : ball.position.x * 0.35;
      lookY = 5.1;
      lookZ = midZ;
    } else {
      // Once the ball leaves the baseline, follow the possession. A leftover
      // retrieve flag must not leave the camera on an empty end of the floor.
      if (retrieveSign && !inboundPending) retrieveSign = 0;
      targetZ = THREE.MathUtils.clamp(ball.position.z, -38, 38);
      lookX = ball.position.x;
      lookY = 4.6;
      lookZ = ball.position.z;
    }
    const follow = dt <= 0 ? 1 : 1 - Math.exp(-dt * 3.4);
    camZ += (targetZ - camZ) * follow;
    const inboundCam = Boolean(retrieveSign && (inboundPending || Math.abs(ball.position.z - retrieveSign * BASELINE) < 16));
    // A low, tight sideline fills the frame with the backs of the near players and hides the ball.
    const wantY = tipView ? 11.8 : freeThrowSign ? 8.5 : inboundCam ? 6.6 : livePass ? 14.2 : 14.8;
    camY += (wantY - camY) * follow;
    camera.fov = tipView ? 42 : freeThrowSign ? CAM_FOV : inboundCam ? 36 : 46;
    camera.updateProjectionMatrix();
    desired.set(CAM_X, camY, camZ);
    look.set(lookX, lookY, lookZ);
    const posFollow = dt <= 0 ? 1 : 1 - Math.exp(-dt * 4.2);
    camera.position.lerp(desired, posFollow);
    camera.position.x = CAM_X;
    camera.position.y = camY;
    focus.lerp(look, dt <= 0 ? 1 : 1 - Math.exp(-dt * 5));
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

  function animateLimbs(fig, dt, t) {
    const data = fig.userData;
    // Remaining distance to the target is the wrong run signal. Possession spots
    // drift slowly and the body catches them every frame, so the gap is ~0 while
    // the player is still translating. Drive the cycle from smoothed floor speed.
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
    if (data.hipY) data.hips.position.y = ease(data.hips.position.y, data.hipY, dt, 8);
    const speed = data.moveSpeed || 0;
    // A run cycle plays only while the player is actually crossing the floor.
    // Jitter in one spot can add up travel without leaving that spot.
    const trail = data.trail || [];
    const net = trail.length ? Math.hypot(fig.position.x - trail[0].x, fig.position.z - trail[0].z) : 0;
    const moving = (data.stepped || 0) > 0.045 && (data.travelWindow || 0) > 0.28 && speed > 2.6 && net > 1.05;
    const cadence = moving ? Math.min(13.4, Math.max(5.6, 4.6 + speed * 0.5)) : 0;
    const stride = moving ? Math.min(0.7, Math.max(0.36, 0.28 + speed * 0.024)) : 0;
    if (moving) data.gait += dt * cadence;
    const swing = moving ? Math.sin(data.gait) * stride : 0;
    const pose = data.pose;
    const rate = 14;

    const jumping = (data.jump || 0) > 0.35;
    const kneeBend = jumping ? 0.72 : moving ? 0.16 + Math.min(0.14, speed * 0.008) : pose === "dribble" ? 0.16 : 0.12;
    data.legL.rotation.x = ease(data.legL.rotation.x, swing, dt, rate);
    data.legR.rotation.x = ease(data.legR.rotation.x, -swing, dt, rate);
    data.legL.userData.knee.rotation.x = ease(data.legL.userData.knee.rotation.x, kneeBend + Math.max(0, -swing) * 0.95, dt, rate);
    data.legR.userData.knee.rotation.x = ease(data.legR.userData.knee.rotation.x, kneeBend + Math.max(0, swing) * 0.95, dt, rate);

    // Positive shoulder and elbow angles swing the arms behind the hips. Keep the
    // upper arms beside the body and bend the elbows forward, including at rest.
    const armRest = moving ? -0.08 : -0.03;
    const elbowBend = moving ? -1.18 : -0.78;
    let armL = armRest - swing * 0.62;
    let armR = armRest + swing * 0.62;
    let elbowL = elbowBend;
    let elbowR = elbowBend;
    if (pose === "shoot" || pose === "dunk") {
      armL = -2.42;
      armR = -2.62;
      elbowL = -0.28;
      elbowR = -0.12;
    } else if (pose === "dribble") {
      const dribble = Math.sin(t * 8.4);
      armL = -0.04 - swing * 0.24;
      armR = -0.42 + dribble * 0.55;
      elbowL = -0.72;
      elbowR = -0.78 + dribble * 0.28;
    } else if (pose === "pass") {
      armL = -1.22;
      armR = -1.34;
      elbowL = -0.12;
      elbowR = -0.16;
    }
    data.armL.rotation.x = ease(data.armL.rotation.x, armL, dt, rate);
    data.armR.rotation.x = ease(data.armR.rotation.x, armR, dt, rate);
    data.armL.userData.elbow.rotation.x = ease(data.armL.userData.elbow.rotation.x, elbowL, dt, rate);
    data.armR.userData.elbow.rotation.x = ease(data.armR.userData.elbow.rotation.x, elbowR, dt, rate);

    const bob = moving ? Math.abs(Math.sin(data.gait * 2)) * 0.07 : Math.sin(t * 2.2 + fig.position.x) * 0.014;
    fig.position.y = bob + (data.jump || 0);
    const lean = moving ? 0.1 : pose === "dribble" ? 0.07 : pose === "shoot" ? -0.04 : 0;
    data.hips.rotation.x = ease(data.hips.rotation.x, lean, dt, 8);

    // Face the basket, or the direction of travel. Turning every idle player toward the ball
    // puts a row of backs between a courtside camera and the play.
    let targetYaw = data.faceYaw ?? fig.rotation.y;
    if (moving && Math.hypot(data.moveX || 0, data.moveZ || 0) > 0.0004) {
      // Face the way the player is actually moving, including a dribble.
      targetYaw = Math.atan2(data.moveX, data.moveZ);
    } else if (dribbleOwner && data.player.id === dribbleOwner) {
      // A stopped dribbler faces the basket he is attacking, not the sideline.
      targetYaw = Math.atan2(0 - fig.position.x, attackDir * HOOP_Z - fig.position.z);
    }
    let yaw = fig.rotation.y;
    let delta = targetYaw - yaw;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    fig.rotation.y = yaw + delta * Math.min(1, dt * 8);
  }

  function tick() {
    if (!running) return;
    raf = requestAnimationFrame(tick);
    if (portraitHold) {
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
        // Arrived players stand. A target that keeps twitching must not make them jog in place.
        if (dist > 0.28) {
          let stepX = (dx / dist) * step;
          let stepZ = (dz / dist) * step;
          // A dribbler may step back to the spot the play needs. Blocking that step
          // left him frozen past the play, jogging in place or standing under the rim.
          if (fig.userData.pose === "dribble" && fig.userData.player.id === dribbleOwner) {
            const targetAhead = (tz - fig.position.z) * attackDir > 0.35;
            if (targetAhead && stepZ * attackDir < 0) stepZ = 0;
            if (targetAhead && Math.abs(stepX) > Math.abs(stepZ) && Math.abs(tz - fig.position.z) > 1.2) {
              stepX *= 0.28;
              stepZ = attackDir * Math.max(Math.abs(stepZ), step * 0.72);
            }
            const nextZ = fig.position.z + stepZ;
            // The inbound starts behind the rim. Only the baseline stops the dribble.
            if ((nextZ - attackDir * (BASELINE - 0.8)) * attackDir > 0) {
              stepZ = 0;
              if ((tz - fig.position.z) * attackDir > 0) stepX = 0;
            }
          }
          fig.position.x += stepX;
          fig.position.z += stepZ;
        }
        fig.userData.fromX = fromX;
        fig.userData.fromZ = fromZ;
      }
      // Players do not occupy the same spot. A small push keeps bodies from stacking.
      // Measure travel after the push so a shove and a step back cannot look like a run.
      const standing = [...figures.values()].filter((fig) => !fig.userData.sitting);
      for (let i = 0; i < standing.length; i++) {
        for (let j = i + 1; j < standing.length; j++) {
          const a = standing[i];
          const b = standing[j];
          const dx = b.position.x - a.position.x;
          const dz = b.position.z - a.position.z;
          const gap = Math.hypot(dx, dz);
          if (gap < 0.05 || gap >= 2.35) continue;
          const push = (2.35 - gap) * 0.5;
          const nx = dx / gap;
          const nz = dz / gap;
          a.position.x -= nx * push;
          a.position.z -= nz * push;
          b.position.x += nx * push;
          b.position.z += nz * push;
        }
      }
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
          if (boy.userData.pose === "run") boy.userData.pose = "idle";
        }
        animateLimbs(boy, dt, t);
      }
      if (ballMode === "dribble" && dribbleOwner) {
        const owner = figures.get(dribbleOwner);
        if (owner) {
          const hand = owner.userData.handR;
          const hold = new THREE.Vector3();
          if (hand) hand.getWorldPosition(hold);
          else hold.set(owner.position.x, 3.2, owner.position.z);
          // An inbounder holds the ball in front of his body, facing the court.
          // A bounce behind the baseline hides who has it.
          if (inboundPending && dribbleOwner === inboundPending.playerId) {
            owner.userData.pose = "idle";
            // Keep the ball behind the baseline, on the camera side, so the inbound is visible.
            const inboundHand = handPoint(owner, 3.9);
            ball.position.set(owner.position.x + 0.62, Math.max(3.7, inboundHand.y), owner.position.z - (inboundPending.scoredSign || 1) * 0.35);
            owner.userData.pose = "pass";
            ballDriven = true;
          } else {
            const bounce = Math.abs(Math.sin(t * 8.4));
            const radius = BALL_RADIUS;
            const floor = radius;
            // At the top of the bounce the ball meets the dribbling hand.
            // A bounce that never leaves the floor reads as a loose ball.
            const peak = Math.max(2.7, hold.y - radius);
            const target = new THREE.Vector3(hold.x, floor + bounce * (peak - floor), hold.z);
            // The ball travels to the hand. It does not jump there.
            const gap = ball.position.distanceTo(target);
            // A ball already with the dribbler stays in the bounce. A ball coming from a pass still travels.
            if (gap > 1.15) {
              const reach = 42 * dt;
              if (gap > reach) ball.position.lerp(target, reach / gap);
              else ball.position.copy(target);
            } else ball.position.copy(target);
          }
        }
      } else if (ballMode === "guide" && ballGuide) {
        const gap = ball.position.distanceTo(ballGuide);
        const reach = 36 * dt;
        if (gap > reach) ball.position.lerp(ballGuide, reach / gap);
        else ball.position.copy(ballGuide);
      }
      ball.rotation.x += dt * 5;
      ball.rotation.z += dt * 2.4;
      updateCrowd(dt, t);
      applyCamera(dt);
    } else {
      // Snap the courtside frame while paused so the held ball stays centered.
      applyCamera(0);
    }
    renderer.render(scene, camera);
  }

  function lerpBall(from, to, u, arc = 0) {
    ballMode = "free";
    ballGuide = null;
    ballDriven = true;
    ball.position.lerpVectors(from, to, u);
    ball.position.y = from.y + (to.y - from.y) * u + Math.sin(Math.PI * u) * arc;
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
      hand.getWorldPosition(point);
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
    shotAnchor = null;
    ballDriven = true;
    livePass = null;
  }

  function holdInbound(fig, scoredSign) {
    if (!fig) return;
    holdBall(fig);
    fig.userData.pose = "idle";
    fig.userData.faceYaw = Math.atan2(0, -scoredSign);
    ballMode = "dribble";
    // Hold the ball behind the baseline, on the camera side, so the inbound is visible.
    const hand = handPoint(fig, 3.9);
    // The ball stays in front of the inbounder, on the camera side, so both hands read on it.
    ball.position.set(fig.position.x + 0.62, Math.max(3.7, hand.y), fig.position.z - scoredSign * 0.35);
    fig.userData.pose = "pass";
  }

  function retrieveMadeBall(scoredSign, inboundTeam, stopT, event) {
    retrieveSign = scoredSign;
    const boy = ballBoys[scoredSign > 0 ? 1 : -1];
    const inbounder = figures.get(onCourtId(inboundTeam, event, "PG"));
    const hoopZ = scoredSign * HOOP_Z;
    // The inbounder stands behind the baseline, at the back of the court.
    const baseZ = scoredSign * (BASELINE + 2.6);
    // Once the inbounder has the ball, keep it there. Clearing the owner every frame made the ball look loose.
    if (inbounder && dribbleOwner === inbounder.userData.player.id) {
      holdInbound(inbounder, scoredSign);
      boy.userData.carrying = false;
      boy.userData.tx = boy.userData.homeX;
      boy.userData.tz = boy.userData.homeZ;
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
    const ballSpotZ = hoopZ - scoredSign * 0.3;
    const boyToBall = Math.hypot(boy.position.x - ball.position.x, boy.position.z - ball.position.z);
    const nearBall = boyToBall < 2.6 && ball.position.y < 2.6;
    // Once the boy has the ball, he keeps it. A one-frame gap must not drop it back on the floor.
    if (!boy.userData.carrying && nearBall) boy.userData.carrying = true;
    // The ball boy goes to the ball and carries it out. The ball does not sit on the floor waiting for a timer.
    if (!boy.userData.carrying) {
      boy.userData.tx = ball.position.x;
      boy.userData.tz = ball.position.y < 2.6 ? ball.position.z : ballSpotZ;
      boy.userData.pose = boyToBall > 0.45 ? "run" : "idle";
      if (ball.position.y > BALL_RADIUS + 0.05) guideBall(ball.position.x, BALL_RADIUS, ball.position.z);
      else guideBall(0.2, BALL_RADIUS, ballSpotZ);
      return;
    }
    const inboundReady = Boolean(inbounder && Math.abs(inbounder.position.z) >= BASELINE + 1.4);
    boy.userData.tx = 7.2;
    boy.userData.tz = baseZ;
    const nearInbounder = inbounder && Math.hypot(boy.position.x - inbounder.position.x, boy.position.z - inbounder.position.z) < 2.4;
    if (!inboundReady || !nearInbounder) {
      boy.userData.pose = Math.hypot(boy.position.x - 7.2, boy.position.z - baseZ) > 0.45 ? "run" : "idle";
      // The ball stays in the boy's hands while he walks it out. It does not drop back to the rim.
      ballMode = "guide";
      ballGuide = null;
      ballDriven = true;
      ball.position.set(boy.position.x, 1.45, boy.position.z);
      return;
    }
    // The boy is beside the inbounder behind the baseline. Hand the ball over now.
    // Waiting for the ball to reach the hand left both of them standing with the ball stuck.
    holdInbound(inbounder, scoredSign);
    boy.userData.carrying = false;
    boy.userData.tx = boy.userData.homeX;
    boy.userData.tz = boy.userData.homeZ;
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
    if (holding && !inboundHoldAt) inboundHoldAt = performance.now();
    // Hold the ball behind the baseline long enough to see it, then pass it in.
    if (holding && inboundHoldAt && performance.now() - inboundHoldAt > 700 && !inboundPass && inbounder) {
      const receiver = nearestInboundMate(inboundTeam, inbounder, event);
      if (receiver) {
        inboundPass = {
          from: inbounder,
          to: receiver,
          at: performance.now(),
          start: ball.position.clone(),
        };
        ballMode = "free";
        dribbleOwner = null;
        inbounder.userData.pose = "pass";
        livePass = { fromId: inbounder.userData.player.id, toId: receiver.userData.player.id };
      }
    }
    if (inboundPass?.from && inboundPass?.to) {
      const u = Math.min(1, (performance.now() - inboundPass.at) / 700);
      inboundPass.from.userData.pose = "pass";
      inboundPass.from.userData.faceYaw = Math.atan2(inboundPass.to.position.x - inboundPass.from.position.x, inboundPass.to.position.z - inboundPass.from.position.z);
      inboundPass.to.userData.faceYaw = Math.atan2(inboundPass.from.position.x - inboundPass.to.position.x, inboundPass.from.position.z - inboundPass.to.position.z);
      livePass = { fromId: inboundPass.from.userData.player.id, toId: inboundPass.to.userData.player.id };
      lerpBall(inboundPass.start, handPoint(inboundPass.to, 4.3), u, 1.7);
      if (u >= 1) {
        holdBall(inboundPass.to);
        livePass = null;
        inboundPending = null;
        retrieveSign = 0;
        inboundPass = null;
        inboundHoldAt = 0;
        inboundDone = true;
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
    // The rim is at 10 feet. A ball sitting on the iron is not a made basket.
    const inside = y < 9.72 && y > 2.4;
    const crossed = rimPrevY != null && rimPrevY >= 9.72 && y < 9.72;
    if (inRim && (inside || crossed)) {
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
    const held = Math.min(1, t / 0.62);
    const fall = t <= 0.62 ? 0 : (t - 0.62) / 0.38;
    // Low enough that the ball is inside the net, below the rim, before it drops out.
    const yIn = 9.12;
    const y = t <= 0.62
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
    if (event.shotType === "dunk") return 0.55;
    if (event.shotType === "layup") return 0.7;
    if (event.shotType === "three") return 1.05;
    return 0.85;
  }

  function lineUpFreeThrow(event, offense, defense, sign, shooter, shooting = false) {
    const standZ = sign * (BASELINE - 19.55);
    const used = new Set(shooter ? [shooter.userData.player.id] : []);
    const offIds = lineupIds(offense, event).filter((id) => !used.has(id));
    const defIds = lineupIds(defense, event).filter((id) => !used.has(id));
    // Defense takes the blocks nearest the basket. Offense takes the next blocks.
    // Keep the lane on the far side of the shooter. Players on the camera side stand with their backs to the lens and hide the shot.
    const lane = [
      { id: defIds[0], x: -9.15, dist: 7.1 },
      { id: defIds[1], x: -12.6, dist: 8.4 },
      { id: offIds[0], x: -9.15, dist: 10.3 },
      { id: offIds[1], x: -12.6, dist: 11.6 },
      { id: defIds[2], x: -9.15, dist: 13.5 },
      { id: defIds[3], x: -12.6, dist: 14.8 },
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
      fig.userData.tx = -1 * (15.5 + (extra % 3));
      fig.userData.tz = standZ - sign * (7.5 + (extra % 2) * 2.2);
      fig.userData.pose = Math.hypot(fig.position.x - fig.userData.tx, fig.position.z - fig.userData.tz) > 0.55 ? "run" : "idle";
      fig.userData.faceYaw = Math.atan2(0 - fig.position.x, sign * HOOP_Z - fig.position.z);
      extra += 1;
    }
    if (shooter) {
      const away = Math.hypot(shooter.position.x, shooter.position.z - standZ);
      shooter.userData.tx = 0;
      shooter.userData.tz = standZ;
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
        const hoop = sign > 0 ? hoopPos : hoopNeg;
        if (hoop?.userData?.net) {
          const flare = 1 + Math.sin(drop * Math.PI) * 0.2;
          hoop.userData.net.scale.set(flare, 1, flare);
        }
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
    const hoop = sign > 0 ? hoopPos : hoopNeg;
    if (hoop?.userData?.net) hoop.userData.net.scale.set(1, 1, 1);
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
    if (shooter) {
      const spotZ = pending.kind === "freethrow"
        ? sign * (BASELINE - 19.55)
        : pending.shotType === "dunk" || pending.shotType === "layup"
          ? sign * (HOOP_Z - 2.6)
          : shooter.position.z;
      const spotX = pending.kind === "freethrow" ? 0 : shooter.position.x;
      shooter.userData.tx = spotX;
      shooter.userData.tz = spotZ;
      shooter.userData.faceYaw = Math.atan2(0 - shooter.position.x, sign * HOOP_Z - shooter.position.z);
      const travelMs = Math.min(1800, Math.max(280, Math.hypot(shooter.position.x - spotX, shooter.position.z - spotZ) / 17 * 1000));
      if (Math.hypot(shooter.position.x - spotX, shooter.position.z - spotZ) > 1.6) {
        shooter.userData.pose = "run";
        await animate(travelMs, () => {
          holdBall(shooter);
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
      const flightMs = pending.shotType === "three" ? 980 : pending.kind === "freethrow" ? 1100 : 760;
      await animate(flightMs, (u) => {
        ballMode = "free";
        dribbleOwner = null;
        lerpBall(release, rim, u, pending.shotType === "three" ? 5.2 : 3.6);
        noteMake(sign);
      });
    }
    await animate(620, (u) => {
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
    rimReached = false;
    makeShown = false;
    rimPrevY = null;
    playShown = false;
    shownPass = false;
    shownPasserId = null;
    shotReleased = false;
    livePass = null;
    stealLive = null;
    inboundHoldAt = 0;
    inboundPass = null;
    inboundDone = false;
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
      await animate(durationMs, () => {});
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
      for (const fig of figures.values()) {
        fig.userData.jump = 0;
        if (fig.userData.sitting) {
          fig.userData.pose = "sit";
          continue;
        }
        const homeSide = fig.userData.team.id === home.id;
        if (walk) {
          fig.userData.tx = halftime ? (homeSide ? -16 : 16) : -(COURT_W / 2 + 2.4);
          fig.userData.tz = halftime ? (homeSide ? BASELINE + 4 : -(BASELINE + 4)) : (homeSide ? -14 : 14);
          fig.userData.pose = "run";
        }
      }
      await animate(durationMs, (_u, elapsed) => {
        if (!walk || elapsed >= 4500) freezePlay();
      });
      freezePlay();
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
        shotSpot.x = event.shotSpot.x;
        shotSpot.z = sign * (HOOP_Z - event.shotSpot.zFromHoop);
      } else {
        const three = event.shotType === "three";
        const side = shooter.position.x >= 0 ? 1 : -1;
        shotSpot.x = (event.shotType === "dunk" || event.shotType === "layup" ? 1.5 : three ? 18.2 : 8) * side;
        shotSpot.z = sign * (HOOP_Z - (event.shotType === "dunk" || event.shotType === "layup" ? 2.4 : three ? 18.4 : 12.5));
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
    const gatherSec = 0.4;
    const passSec = needsPass ? 0.62 : 0;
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
        shotAnchor = shooter || null;
        if (shooter) setPose(shooter, event.shotType === "dunk" ? "dunk" : "shoot");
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
        // Stay between the man and the basket, close enough to contest and far enough not to stack.
        const nx = man.position.x + (dx / len) * 3.4;
        const nz = man.position.z + (dz / len) * 3.4;
        // A defender follows the man. A target that twitches every frame makes him jog in place.
        if (Math.hypot(nx - (defenderFig.userData.tx ?? nx), nz - (defenderFig.userData.tz ?? nz)) > 1.15) {
          defenderFig.userData.tx = nx;
          defenderFig.userData.tz = nz;
        }
        const gap = Math.hypot(defenderFig.position.x - defenderFig.userData.tx, defenderFig.position.z - defenderFig.userData.tz);
        defenderFig.userData.pose = gap > 0.55 ? "run" : "idle";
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
      let bestD = 4.5;
      for (const id of lineupIds(offense, event)) {
        const fig = figures.get(id);
        if (!fig || fig === handler) continue;
        if (skipId && fig.userData.player.id === skipId) continue;
        const d = Math.hypot(fig.position.x - handler.position.x, fig.position.z - handler.position.z);
        if (d > bestD) {
          bestD = d;
          best = fig;
        }
      }
      return best;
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
        if (inbounder && receiver && inbounder !== receiver) {
          if (!chainPass) chainPass = { from: inbounder, to: receiver, at: t, start: handPoint(inbounder, 4.5).clone(), inbound: true };
          const u = Math.min(1, (t - chainPass.at) / 0.9);
          ballMode = "free";
          dribbleOwner = null;
          inbounder.userData.pose = "pass";
          inbounder.userData.faceYaw = Math.atan2(receiver.position.x - inbounder.position.x, receiver.position.z - inbounder.position.z);
          receiver.userData.faceYaw = Math.atan2(inbounder.position.x - receiver.position.x, inbounder.position.z - receiver.position.z);
          livePass = { fromId: inbounder.userData.player.id, toId: receiver.userData.player.id };
          lerpBall(chainPass.start, handPoint(receiver, 4.3), u, 2.4);
          if (u >= 1) {
            holdBall(receiver);
            inboundPending = null;
            retrieveSign = 0;
            chainPass = null;
            inboundDone = true;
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
        const u = Math.min(1, (t - chainPass.at) / 0.92);
        ballMode = "free";
        dribbleOwner = null;
        livePass = { fromId: chainPass.from.userData.player.id, toId: chainPass.to.userData.player.id };
        chainPass.from.userData.pose = "pass";
        chainPass.from.userData.faceYaw = Math.atan2(chainPass.to.position.x - chainPass.from.position.x, chainPass.to.position.z - chainPass.from.position.z);
        chainPass.to.userData.faceYaw = Math.atan2(chainPass.from.position.x - chainPass.to.position.x, chainPass.from.position.z - chainPass.to.position.z);
        // The ball leaves the passer's hands and arrives in the receiver's hands.
        lerpBall(chainPass.start, handPoint(chainPass.to, 4.3), u, 2.5);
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
        const u = Math.min(1, (t - swingPass.at) / 0.92);
        ballMode = "free";
        dribbleOwner = null;
        livePass = { fromId: swingPass.from.userData.player.id, toId: swingPass.to.userData.player.id };
        swingPass.from.userData.pose = "pass";
        swingPass.from.userData.faceYaw = Math.atan2(swingPass.to.position.x - swingPass.from.position.x, swingPass.to.position.z - swingPass.from.position.z);
        swingPass.to.userData.faceYaw = Math.atan2(swingPass.from.position.x - swingPass.to.position.x, swingPass.from.position.z - swingPass.to.position.z);
        lerpBall(swingPass.start, handPoint(swingPass.to, 4.3), u, 2.5);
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
      if (handlerHasBall && outlet && handler === outlet) outletHadBall = true;
      // After the shot window opens, the ball stays on the way to the shooter.
      const shotWindow = t >= actionStart - 2.6;
      // The shooter does not catch it at the rim and stand there for the rest of the possession.
      if (event.type !== "turnover" && handlerHasBall && shooter && handler === shooter && !shotWindow && halfCourt && t > 0.7 && t >= swingHoldUntil) {
        const mate = spacedMate(handler);
        if (mate) {
          swingHoldUntil = t + 1.35;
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
      const readyToPass = settled || t >= swingHoldUntil + 0.4;
      if (event.type !== "turnover" && handlerHasBall && halfCourt && readyToPass && !shotWindow && swingCount < 6 && timeLeft > 2.4 && t > 0.8 && t >= swingHoldUntil) {
        const mate = spacedMate(handler);
        // Pass to the shooter only when nobody else is spaced. Holding the ball because the
        // open man is the shooter left one player dribbling out the possession.
        const openMate = mate && mate.userData.player.id !== lastSwingId ? mate : spacedMate(handler);
        if (openMate) {
          swingCount += 1;
          swingHoldUntil = t + 0.95;
          lastSwingId = handler.userData.player.id;
          swingPass = { from: handler, to: openMate, at: t, start: handPoint(handler, 4.6).clone(), returning: false };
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
        if (fig === shooter && (t >= actionStart - 2.6 || fig.userData.cutToShot)) {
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
              victimPass = { at: t, start: ball.position.clone(), fromId: holder.userData.player.id, toId: victim.userData.player.id };
            }
            const u = Math.min(1, (t - victimPass.at) / 0.75);
            ballMode = "free";
            dribbleOwner = null;
            livePass = { fromId: victimPass.fromId, toId: victimPass.toId };
            holder.userData.pose = "pass";
            holder.userData.faceYaw = Math.atan2(victim.position.x - holder.position.x, victim.position.z - holder.position.z);
            victim.userData.faceYaw = Math.atan2(holder.position.x - victim.position.x, holder.position.z - victim.position.z);
            lerpBall(victimPass.start, handPoint(victim, 4.2), u, 2.2);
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
          lerpBall(handPoint(current, 4.5), handPoint(passer, 4.4), passU, 1.5);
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
      if (shooter && (event.type === "shot" || event.andOneMade) && (t >= actionStart - 2.6 || remain < timeForShot + 2.4)) {
        shooter.userData.tx = event.shotType === "dunk" ? shotSpot.x * 0.3 : shotSpot.x;
        shooter.userData.tz = event.shotType === "dunk" ? sign * (HOOP_Z - 2.2) : shotSpot.z;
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
        const passU = Math.min(1, (t - finalPass.at) / Math.max(0.85, passLen || 0.9));
        lerpBall(finalPass.start, handPoint(target, y), passU, 2.4);
        const fromFig = finalPass.fromId ? figures.get(finalPass.fromId) : passer;
        if (fromFig && fromFig !== target) {
          fromFig.userData.pose = "pass";
          fromFig.userData.faceYaw = Math.atan2(target.position.x - fromFig.position.x, target.position.z - fromFig.position.z);
        }
        target.userData.faceYaw = Math.atan2((fromFig?.position.x || 0) - target.position.x, (fromFig?.position.z || target.position.z) - target.position.z);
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
        passTo(shooter, 4.4);
        return;
      } else if (shooter && !shooterNow && !shotCommitted && event.type !== "turnover" && event.type !== "foul") {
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

      if (shotAt == null) shotAt = t;
      const gatherAt = shotAt;
      const flightAt = gatherAt + gatherLen;
      const finishAt = flightAt + flightLen;
      if (shooter && dribbleOwner !== shooter.userData.player.id && phase !== "gather" && phase !== "flight" && phase !== "finish") {
        // The shooter cannot shoot until the ball is in his hands.
        passTo(shooter, 4.3);
        return;
      } else if (t < flightAt) {
        enter("gather");
        if (event.shotType === "dunk" && shooter) {
          shooter.userData.tx = shotSpot.x * 0.35;
          shooter.userData.tz = sign * (HOOP_Z - 2.4);
        }
        const hold = handPoint(shooter, event.shotType === "dunk" ? 6.2 : 5.6);
        lerpBall(phaseFrom, hold, Math.min(1, (t - gatherAt) / Math.max(0.08, gatherLen)), 0.25);
      } else if (t < finishAt) {
        enter("flight");
        if (shooter) shooter.userData.pose = event.shotType === "dunk" ? "dunk" : "shoot";
        const shotU = Math.min(1, (t - flightAt) / Math.max(0.08, flightLen));
        shotReleased = true;
        pendingMake = { sign, shooterId: event.shooterId, shotType: event.shotType, kind: "shot" };
        if (event.shotType === "dunk" && shooter) {
          // Rise at the rim and slam the ball down through the hoop. This is not a jump shot.
          shooter.userData.tx = shotSpot.x * (1 - shotU) * 0.25;
          shooter.userData.tz = sign * (HOOP_Z - 1.05);
          shooter.userData.jump = Math.sin(Math.min(1, shotU * 1.05) * Math.PI) * 2.15;
          shooter.userData.pose = "dunk";
          if (defender) {
            defender.userData.tx = shooter.position.x * 0.4;
            defender.userData.tz = sign * (HOOP_Z - 3.2);
            defender.userData.pose = "run";
          }
          if (shotU < 0.58) {
            const hand = handPoint(shooter, 9.2);
            hand.y = Math.max(hand.y, 8.4 + shotU * 3.4);
            ball.position.lerp(hand, 0.45);
          } else if (event.made && !event.blocked) {
            const drop = (shotU - 0.58) / 0.42;
            const through = new THREE.Vector3(0, 10.85 - drop * 3.5, sign * HOOP_Z);
            ball.position.lerp(through, 0.55);
            noteMake(sign);
          } else {
            const drop = (shotU - 0.58) / 0.42;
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
        if (shooter) shooter.userData.jump = 0;
        if (defender) defender.userData.jump = 0;
        const finishBlocker = event.blockerId ? figures.get(event.blockerId) : null;
        if (finishBlocker) finishBlocker.userData.jump = 0;
        const endU = Math.min(1, (t - finishAt) / Math.max(0.08, finishLen));
        if (event.made && !event.blocked) {
          noteMake(sign);
          const deepMake = event.shotType === "three" && event.shotSpot && Math.hypot(event.shotSpot.x, event.shotSpot.zFromHoop) >= 28;
          reactCrowd(event.shotType === "dunk" ? "dunk" : deepMake ? "deep" : "make");
          // Straight down through the rim, out the bottom of the net, and onto the floor.
          dropThroughRim(sign, endU);
          const hoop = sign > 0 ? hoopPos : hoopNeg;
          if (hoop?.userData?.net) {
            const flare = 1 + Math.sin(endU * Math.PI) * 0.16;
            hoop.userData.net.scale.set(flare, 1, flare);
          }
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
        if (shooter) shooter.userData.pose = event.shotType === "dunk" ? "dunk" : "shoot";
        if (!shotReleased) {
          shotReleased = true;
          pendingMake = { sign, shooterId: event.shooterId, shotType: event.shotType, kind: "shot" };
        }
        const lateU = Math.min(1, (t - finishAt) / 0.7);
        lerpBall(phaseFrom, event.made && !event.blocked ? rim : miss, lateU, event.shotType === "three" ? 5.2 : 3.4);
        if (event.made && !event.blocked) noteMake(sign);
        else if (lateU > 0.92) playShown = true;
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
            }
          } else if (event.made) {
            sendUnit(nextOffense, true, nextSign, t);
            sendUnit(nextDefense, false, nextSign, t);
            holdBall(shooter);
          } else {
            sendUnit(nextOffense, true, nextSign, t);
            sendUnit(nextDefense, false, nextSign, t);
            holdBall(rebounder);
          }
        } else {
          holdBall(rebounder || shooter);
          sendUnit(offense, true, sign, t);
          sendUnit(defense, false, sign, t);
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
      pendingMake = { sign, shooterId: event.shooterId, shotType: event.shotType, kind: "shot" };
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
      const pending = pendingMake || { sign: attackDir || 1, shooterId: liveEvent?.shooterId, shotType: liveEvent?.shotType, kind: liveEvent?.type === "freethrow" ? "freethrow" : "shot" };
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
      if (makeShown && (retrieveSign || ball.position.y > 1.2)) return "";
      if (shooterFig && shooterFig.userData.pose === "shoot" && !shotReleased) {
        const shooterName = shooterFig.userData.player?.short;
        return shooterName ? `${shooterName} has the ball.` : "The shooter has the ball.";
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
      // Close views have to show the person, not another player's arm across the lens.
      for (const other of figures.values()) other.visible = other === fig;
      for (const boy of [ballBoys[1], ballBoys[-1]]) boy.visible = boy === fig;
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
      const forward = new THREE.Vector3(0, 0, courtSide);
      if (view === "body") {
        // Stand in front of the face so the close view shows the person, head to shoes.
        const dist = id === "boy" ? 8.4 : 10.2;
        camera.position.set(face.x + forward.x * dist, fig.position.y + (fig.userData.heightFt || 6.4) * 0.52, face.z + forward.z * dist);
        camera.lookAt(fig.position.x, fig.position.y + (fig.userData.heightFt || 6.4) * 0.48, fig.position.z);
      } else {
        const close = id === "boy" ? 3.3 : 3.7;
        camera.position.set(face.x, face.y + 0.02, face.z + forward.z * close);
        camera.lookAt(face.x, face.y - 0.02, face.z);
      }
      camera.fov = view === "body" ? 32 : 30;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      let hairCards = 0;
      let hairBox = null;
      let headBox = null;
      fig.traverse((node) => {
        if (node.isMesh && node.material?.alphaTest > 0.1) {
          hairCards += node.geometry?.attributes?.position?.count || 0;
          node.geometry.computeBoundingBox();
          hairBox = node.geometry.boundingBox;
        }
        if (node.userData?.face) {
          node.geometry.computeBoundingBox();
          headBox = node.geometry.boundingBox;
        }
      });
      const hairInfo = [];
      fig.traverse((node) => {
        if (node.isMesh && node.material?.alphaTest > 0.1) {
          const world = new THREE.Vector3();
          node.getWorldPosition(world);
          hairInfo.push({ visible: node.visible, parentVisible: node.parent?.visible, world: world.toArray(), alphaTest: node.material.alphaTest });
        }
      });
      return { id, hairCards, hairInfo, headR: (fig.userData.heightFt || 6.6) * 0.058 };
    },
    releasePortrait() {
      portraitHold = false;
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
          heightFt: fig.userData.heightFt,
          pose: fig.userData.pose,
          speed: fig.userData.moveSpeed || 0,
          stepped: fig.userData.stepped || 0,
          tx: fig.userData.tx,
          tz: fig.userData.tz,
          travel: fig.userData.travelWindow || 0,
          gait: fig.userData.gait || 0,
          yaw: fig.rotation.y,
          faceYaw: fig.userData.faceYaw,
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
      return {
        meshes,
        visibleMeshes,
        playerMeshes,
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
        attempt: liveEvent?.attempt || null,
        fta: liveEvent?.fta || null,
        shooterId: liveEvent?.shooterId || null,
        players,
      };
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

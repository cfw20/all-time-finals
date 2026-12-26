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
  const palm = new THREE.Mesh(new THREE.SphereGeometry(H * 0.02, 12, 10), material);
  palm.scale.set(1.15, 0.62, 0.78);
  palm.castShadow = true;
  hand.add(palm);
  for (let i = 0; i < 4; i++) {
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(H * 0.0052, H * 0.026, 3, 6), material);
    finger.position.set((i - 1.5) * H * 0.011, -H * 0.026, H * 0.006);
    finger.rotation.x = 0.35;
    finger.castShadow = true;
    hand.add(finger);
  }
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(H * 0.0056, H * 0.018, 3, 6), material);
  thumb.position.set(side * H * 0.02, -H * 0.008, H * 0.012);
  thumb.rotation.z = side * 0.9;
  thumb.castShadow = true;
  hand.add(thumb);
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

function addHair(hips, player, headR, H) {
  const look = HAIR_LOOK[player.id] || { style: "short", color: player.hair || 0x1c140e };
  if (look.style === "bald") return;
  const mat = new THREE.MeshStandardMaterial({ color: look.color, roughness: 0.78 });
  const capScale = look.style === "crop" || look.style === "fade" ? 0.98 : 1.04;
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(headR * capScale, 16, 12, 0, Math.PI * 2, 0, look.style === "long" ? Math.PI * 0.62 : Math.PI * 0.5),
    mat
  );
  hair.position.y = H * 0.378;
  hair.scale.set(0.94, look.style === "crop" ? 0.86 : 1.02, 0.98);
  hair.castShadow = true;
  hips.add(hair);
  if (look.style === "fade") {
    const side = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.92, 12, 8, 0, Math.PI * 2, Math.PI * 0.28, Math.PI * 0.28), mat);
    side.position.y = H * 0.362;
    side.scale.set(0.96, 0.7, 0.98);
    hips.add(side);
  }
  if (look.style === "long") {
    const back = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.72, 12, 10), mat);
    back.position.set(0, H * 0.338, -headR * 0.55);
    back.scale.set(0.95, 1.15, 0.7);
    hips.add(back);
  }
  if (look.style === "beard") {
    const beard = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.62, 12, 10), mat);
    beard.position.set(0, H * 0.338, headR * 0.42);
    beard.scale.set(0.92, 0.72, 0.7);
    hips.add(beard);
  }
}

function limb(radius, length, material) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 10), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makePlayer(team, player) {
  const group = new THREE.Group();
  const H = player.height * 3.28084;
  // The map already carries the skin tone. Multiplying by the same color again darkened every player.
  const skin = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: skinTexture(skinFor(player)),
    roughness: 0.62,
    metalness: 0,
    sheen: 0.22,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color(skinFor(player)).offsetHSL(0.01, -0.02, 0.06),
  });
  const jerseyMat = new THREE.MeshStandardMaterial({ color: team.colors.primary, roughness: 0.62 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: team.colors.secondary, roughness: 0.7 });
  const trimMat = new THREE.MeshStandardMaterial({ color: team.colors.accent, roughness: 0.4 });
  const shoes = SHOE_LOOK[player.id] || { upper: 0xf4f1ea, sole: 0x1a1a1a, accent: team.colors.primary };
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoes.upper, roughness: 0.38 });
  const soleMat = new THREE.MeshStandardMaterial({ color: shoes.sole, roughness: 0.55 });
  const shoeAccent = new THREE.MeshStandardMaterial({ color: shoes.accent, roughness: 0.42 });
  const sockMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.62 });
  const gear = GEAR_LOOK[player.id] || { wrist: false, sleeve: false };
  const gearMat = new THREE.MeshStandardMaterial({ color: team.colors.secondary, roughness: 0.7 });

  // Athletic stance: longer legs, narrower waist, wider shoulders than the old tube body.
  const hipY = H * 0.52;
  const hips = new THREE.Group();
  hips.position.y = hipY;
  group.add(hips);

  // Basketball shorts: a short waist and two separate legs. Not a skirt and not a dress.
  const seat = new THREE.Mesh(new THREE.SphereGeometry(H * 0.092, 16, 12), shortsMat);
  seat.position.y = -H * 0.01;
  seat.scale.set(1.12, 0.62, 0.82);
  seat.castShadow = true;
  hips.add(seat);
  const waist = new THREE.Mesh(new THREE.TorusGeometry(H * 0.09, H * 0.012, 8, 24), trimMat);
  waist.rotation.x = Math.PI / 2;
  waist.scale.set(1.08, 0.82, 1);
  waist.position.y = H * 0.03;
  hips.add(waist);

  // Closed jersey with a chest, a waist, and shoulders. An open cylinder reads as a trash can.
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(H * 0.07, H * 0.175, 8, 18), jerseyMat);
  torso.position.y = H * 0.155;
  torso.scale.set(1.28, 1, 0.74);
  torso.castShadow = true;
  torso.receiveShadow = true;
  hips.add(torso);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(H * 0.078, 16, 12), jerseyMat);
  chest.position.set(0, H * 0.2, H * 0.012);
  chest.scale.set(1.22, 0.72, 0.7);
  chest.castShadow = true;
  hips.add(chest);
  const jersey = new THREE.Mesh(
    new THREE.CylinderGeometry(H * 0.112, H * 0.1, H * 0.2, 28, 1, false),
    new THREE.MeshStandardMaterial({
      map: jerseyTexture(team),
      roughness: 0.58,
    })
  );
  jersey.position.y = H * 0.145;
  jersey.scale.set(1.02, 1, 0.76);
  jersey.castShadow = true;
  hips.add(jersey);
  const neckHole = new THREE.Mesh(new THREE.TorusGeometry(H * 0.034, H * 0.008, 8, 18), trimMat);
  neckHole.rotation.x = Math.PI / 2;
  neckHole.position.y = H * 0.248;
  hips.add(neckHole);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(H * 0.102, H * 0.007, 8, 22), trimMat);
  hem.rotation.x = Math.PI / 2;
  hem.scale.set(1.02, 0.76, 1);
  hem.position.y = H * 0.048;
  hips.add(hem);

  const decalMat = (back) => new THREE.MeshStandardMaterial({
    map: jerseyDecal(team, player, back),
    transparent: true,
    roughness: 0.55,
    depthWrite: false,
  });
  const frontDecal = new THREE.Mesh(new THREE.PlaneGeometry(H * 0.15, H * 0.19), decalMat(false));
  frontDecal.position.set(0, H * 0.155, H * 0.108);
  hips.add(frontDecal);
  const backDecal = new THREE.Mesh(new THREE.PlaneGeometry(H * 0.15, H * 0.19), decalMat(true));
  backDecal.position.set(0, H * 0.155, -H * 0.108);
  backDecal.rotation.y = Math.PI;
  hips.add(backDecal);

  const yoke = new THREE.Mesh(new THREE.SphereGeometry(H * 0.07, 16, 12), jerseyMat);
  yoke.position.y = H * 0.255;
  yoke.scale.set(1.85, 0.38, 0.78);
  yoke.castShadow = true;
  hips.add(yoke);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.02, H * 0.026, H * 0.05, 12), skin);
  neck.position.y = H * 0.312;
  neck.castShadow = true;
  hips.add(neck);

  const headR = H * 0.058;
  const head = new THREE.Mesh(new THREE.SphereGeometry(headR, 24, 18), skin);
  head.position.y = H * 0.362;
  head.scale.set(0.92, 1.12, 0.96);
  head.castShadow = true;
  hips.add(head);

  // Features sit in front of the head so the courtside camera can see them.
  const faceZ = headR * 0.98;
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.28 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x120c08, roughness: 0.22 });
  const browMat = new THREE.MeshStandardMaterial({ color: (HAIR_LOOK[player.id] || {}).color || player.hair || 0x1c140e, roughness: 0.8 });
  const lip = new THREE.Color(skinFor(player)).offsetHSL(0.01, 0.12, -0.16);
  const mouthMat = new THREE.MeshStandardMaterial({ color: lip, roughness: 0.48 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.13, 12, 10), eyeWhite);
  const eyeR = eyeL.clone();
  eyeL.position.set(-headR * 0.28, H * 0.372, faceZ);
  eyeR.position.set(headR * 0.28, H * 0.372, faceZ);
  eyeL.scale.set(1.05, 0.78, 0.55);
  eyeR.scale.set(1.05, 0.78, 0.55);
  const pupilL = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.065, 10, 8), eyeMat);
  const pupilR = pupilL.clone();
  pupilL.position.set(-headR * 0.28, H * 0.372, faceZ + headR * 0.08);
  pupilR.position.set(headR * 0.28, H * 0.372, faceZ + headR * 0.08);
  const browL = new THREE.Mesh(new THREE.BoxGeometry(headR * 0.38, headR * 0.07, headR * 0.08), browMat);
  const browR = browL.clone();
  browL.position.set(-headR * 0.3, H * 0.386, faceZ + headR * 0.02);
  browR.position.set(headR * 0.3, H * 0.386, faceZ + headR * 0.02);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.18, 12, 10), skin);
  nose.position.set(0, H * 0.356, faceZ + headR * 0.08);
  nose.scale.set(0.72, 1.05, 1.25);
  const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(headR * 0.06, headR * 0.18, 4, 8), skin);
  bridge.position.set(0, H * 0.368, faceZ - headR * 0.02);
  bridge.rotation.x = 0.55;
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.18, 12, 8), mouthMat);
  mouth.position.set(0, H * 0.34, faceZ + headR * 0.02);
  mouth.scale.set(1.45, 0.42, 0.55);
  const earL = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.18, 10, 8), skin);
  const earR = earL.clone();
  earL.position.set(-headR * 0.88, H * 0.36, 0);
  earR.position.set(headR * 0.88, H * 0.36, 0);
  earL.scale.set(0.42, 0.78, 0.58);
  earR.scale.set(0.42, 0.78, 0.58);
  hips.add(eyeL, eyeR, pupilL, pupilR, browL, browR, nose, bridge, mouth, earL, earR);
  addHair(hips, player, headR, H);

  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * H * 0.132, H * 0.252, 0);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(H * 0.034, 12, 10), jerseyMat);
    cap.castShadow = true;
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.038, H * 0.034, H * 0.055, 12), jerseyMat);
    sleeve.position.y = -H * 0.022;
    sleeve.castShadow = true;
    const armhole = new THREE.Mesh(new THREE.TorusGeometry(H * 0.036, H * 0.006, 6, 14), trimMat);
    armhole.rotation.z = Math.PI / 2;
    armhole.position.y = -H * 0.048;
    const upper = limb(H * 0.03, H * 0.128, skin);
    upper.position.y = -H * 0.1;
    const elbow = new THREE.Group();
    elbow.position.y = -H * 0.172;
    const forearm = limb(H * 0.026, H * 0.128, gear.sleeve ? gearMat : skin);
    forearm.position.y = -H * 0.074;
    if (gear.sleeve) {
      const armSleeve = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.03, H * 0.027, H * 0.12, 12), gearMat);
      armSleeve.position.y = -H * 0.07;
      armSleeve.castShadow = true;
      elbow.add(armSleeve);
    }
    if (gear.wrist) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(H * 0.028, H * 0.006, 6, 12), gearMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = -H * 0.132;
      elbow.add(band);
    }
    const hand = makeHand(skin, side, H);
    hand.position.y = -H * 0.148;
    elbow.add(forearm, hand);
    shoulder.add(cap, sleeve, armhole, upper, elbow);
    shoulder.userData.hand = hand;
    shoulder.rotation.z = side * 0.06;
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
    const shortLeg = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.058, H * 0.054, H * 0.145, 16), shortsMat);
    shortLeg.position.y = -H * 0.07;
    shortLeg.scale.set(1.04, 1, 0.96);
    shortLeg.castShadow = true;
    const shortHem = new THREE.Mesh(new THREE.TorusGeometry(H * 0.054, H * 0.006, 8, 16), trimMat);
    shortHem.rotation.x = Math.PI / 2;
    shortHem.position.y = -H * 0.14;
    hip.add(shortLeg, shortHem);
    const thigh = limb(H * 0.044, thighLen, skin);
    thigh.scale.set(1.04, 1, 1.02);
    thigh.position.y = -thighLen * 0.5;
    const knee = new THREE.Group();
    knee.position.y = -thighLen;
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(H * 0.032, 12, 10), skin);
    kneeCap.castShadow = true;
    knee.add(kneeCap);
    const shinLen = H * 0.228;
    const shin = limb(H * 0.028, shinLen * 0.58, skin);
    const calf = new THREE.Mesh(new THREE.SphereGeometry(H * 0.034, 12, 10), skin);
    calf.position.set(0, -shinLen * 0.26, -H * 0.012);
    calf.scale.set(0.9, 1.35, 0.78);
    calf.castShadow = true;
    shin.position.y = -shinLen * 0.3;
    // Cover the lower shin completely. A short sock sitting on the skin capsule z-fought into stripes.
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.034, H * 0.032, H * 0.132, 14), sockMat);
    sock.position.y = -shinLen + H * 0.055;
    sock.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(H * 0.05, H * 0.026, H * 0.118), shoeMat);
    shoe.position.set(0, -shinLen - H * 0.01, H * 0.03);
    shoe.castShadow = true;
    const toe = new THREE.Mesh(new THREE.SphereGeometry(H * 0.024, 10, 8), shoeMat);
    toe.position.set(0, -shinLen - H * 0.008, H * 0.086);
    toe.scale.set(1.05, 0.62, 1.2);
    toe.castShadow = true;
    const heel = new THREE.Mesh(new THREE.BoxGeometry(H * 0.046, H * 0.03, H * 0.03), shoeAccent);
    heel.position.set(0, -shinLen - H * 0.006, -H * 0.028);
    heel.castShadow = true;
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(H * 0.028, H * 0.01, H * 0.04), shoeAccent);
    tongue.position.set(0, -shinLen + H * 0.006, H * 0.04);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(H * 0.054, H * 0.012, H * 0.148), soleMat);
    sole.position.set(0, -shinLen - H * 0.026, H * 0.034);
    knee.add(shin, calf, sock, shoe, toe, heel, tongue, sole);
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
  const group = new THREE.Group();
  const shirt = new THREE.MeshStandardMaterial({ color: 0x1d2a38, roughness: 0.7 });
  const pants = new THREE.MeshStandardMaterial({ color: 0x243140, roughness: 0.74 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xc68642, roughness: 0.62 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.34, 4, 10), shirt);
  torso.position.y = 1.18;
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), skin);
  head.position.y = 1.52;
  head.castShadow = true;
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.42, 3, 8), pants);
  const legR = legL.clone();
  legL.position.set(-0.07, 0.42, 0);
  legR.position.set(0.07, 0.42, 0);
  group.add(torso, head, legL, legR);
  group.position.set(zSign * 4.2, 0, zSign * (BASELINE + 1.2));
  group.scale.set(1.15, 1.15, 1.15);
  group.userData.tx = group.position.x;
  group.userData.tz = group.position.z;
  group.userData.homeX = group.position.x;
  group.userData.homeZ = group.position.z;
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
  const steel = new THREE.MeshStandardMaterial({ color: 0xb7c0c8, metalness: 0.72, roughness: 0.28 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x5d6872, metalness: 0.64, roughness: 0.32 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x1a3f6e, roughness: 0.62 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xf4fbff,
    transparent: true,
    opacity: 0.42,
    roughness: 0.06,
    metalness: 0.02,
    transmission: 0.35,
    thickness: 0.18,
    depthWrite: false,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.28, metalness: 0.08 });
  const squareMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xff5a12,
    emissive: 0xff3b00,
    emissiveIntensity: 0.28,
    metalness: 0.62,
    roughness: 0.22,
  });
  const netMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.72 });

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
  const net = new THREE.Group();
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
    cord(Math.cos(a) * topR, 9.94, rimZ + Math.sin(a) * topR, Math.cos(a + 0.16) * midR, 9.22, rimZ + Math.sin(a + 0.16) * midR);
    cord(Math.cos(b) * topR, 9.94, rimZ + Math.sin(b) * topR, Math.cos(a + 0.16) * midR, 9.22, rimZ + Math.sin(a + 0.16) * midR);
    cord(Math.cos(a + 0.16) * midR, 9.22, rimZ + Math.sin(a + 0.16) * midR, Math.cos(a) * botR, 8.42, rimZ + Math.sin(a) * botR);
  }
  const netRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.012, 6, 24), netMat);
  netRing.rotation.x = Math.PI / 2;
  netRing.position.set(0, 8.4, rimZ);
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
      new THREE.MeshStandardMaterial({ color: zSign > 0 ? 0x8d2432 : 0x176868, roughness: 0.58 })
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
    if ((col + row) % 11 === 0) return;
    seats.push([x, y, z, yaw, row, col]);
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
  const torsoGeo = new THREE.CapsuleGeometry(0.22, 0.38, 4, 8);
  const headGeo = new THREE.SphereGeometry(0.16, 10, 8);
  const legGeo = new THREE.CapsuleGeometry(0.07, 0.28, 3, 6);
  const hairGeo = new THREE.SphereGeometry(0.17, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const cloth = new THREE.MeshStandardMaterial({ roughness: 0.74 });
  const skinMat = new THREE.MeshStandardMaterial({ roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({ roughness: 0.8 });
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
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 0.62 });
  const pad = new THREE.MeshStandardMaterial({ color: 0x1b3d63, roughness: 0.55 });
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
  const railMat = new THREE.MeshStandardMaterial({ color: 0xc4a15a, roughness: 0.42, metalness: 0.28 });
  const seatDark = new THREE.MeshStandardMaterial({ color: 0x3d5d7a, roughness: 0.74 });
  const seatMid = new THREE.MeshStandardMaterial({ color: 0x4d7190, roughness: 0.72 });
  const riserMat = new THREE.MeshStandardMaterial({ color: 0x345068, roughness: 0.84 });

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

  const wallMat = new THREE.MeshStandardMaterial({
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
    new THREE.MeshStandardMaterial({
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
  const fasciaMat = new THREE.MeshStandardMaterial({ color: 0x4d6880, roughness: 0.66 });
  const bowlFill = new THREE.MeshStandardMaterial({ color: 0x34506a, roughness: 0.86, side: THREE.DoubleSide });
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

  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff8ea, emissive: 0xfff3d2, emissiveIntensity: 1.35 });
  for (const [x, z] of [[-28, 24], [28, 24], [-28, -24], [28, -24], [0, 0], [-28, 0], [28, 0], [0, 24], [0, -24]]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 1.8), lampMat);
    lamp.position.set(x, 29.2, z);
    scene.add(lamp);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.5, 2.3), new THREE.MeshStandardMaterial({ color: 0x2a3848, roughness: 0.55 }));
    housing.position.set(x, 29.55, z);
    scene.add(housing);
  }

  // Finals presentation: baseline ribbon boards, a scorer's table, and hanging series banners.
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0x1b3d63, emissive: 0x163250, emissiveIntensity: 0.45, roughness: 0.4 });
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(42, 1.15, 0.18), ribbonMat);
  ribbon.position.set(0, 1.7, BASELINE + 6.4);
  scene.add(ribbon);
  const ribbon2 = ribbon.clone();
  ribbon2.position.z = -(BASELINE + 6.4);
  scene.add(ribbon2);
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.05, 14), new THREE.MeshStandardMaterial({ color: 0x1a2836, roughness: 0.5 }));
  table.position.set(COURT_W / 2 + 4.6, 0.7, 0);
  table.castShadow = true;
  scene.add(table);
  const bannerMat = new THREE.MeshStandardMaterial({ color: 0x8d1a28, roughness: 0.62, side: THREE.DoubleSide });
  const bannerMat2 = new THREE.MeshStandardMaterial({ color: 0x146666, roughness: 0.62, side: THREE.DoubleSide });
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
  const tunnelMat = new THREE.MeshStandardMaterial({ color: 0x10161e, roughness: 0.7 });
  const tunnelTrim = new THREE.MeshStandardMaterial({ color: 0xc4a15a, roughness: 0.4 });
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

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.48;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x3d5670);
  scene.fog = new THREE.Fog(0x3d5670, 260, 460);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 400);
    camera.fov = 34;
    camera.position.set(COURT_W / 2 + 8.6, 6.15, -3.2);
    camera.lookAt(0, 3.4, 0);

  scene.add(new THREE.HemisphereLight(0xfff8ee, 0xc4a070, 1.28));
  scene.add(new THREE.AmbientLight(0xfff6ea, 0.46));

  const key = new THREE.DirectionalLight(0xfff4e0, 3.35);
  key.position.set(16, 38, 10);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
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

  const fill = new THREE.DirectionalLight(0xe7f0ff, 1.15);
  fill.position.set(-24, 20, -12);
  scene.add(fill);

  const courtGlow = new THREE.SpotLight(0xfff6e4, 32, 120, Math.PI / 4.2, 0.38, 1.02);
  courtGlow.position.set(0, 30, 0);
  courtGlow.target.position.set(0, 0, 0);
  scene.add(courtGlow);
  scene.add(courtGlow.target);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(COURT_W + 18, COURT_L + 16),
    new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.38, metalness: 0.02 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(COURT_W + 36, COURT_L + 34),
    new THREE.MeshStandardMaterial({ color: 0x243444, roughness: 0.92 })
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
    new THREE.MeshStandardMaterial({ map: ballTexture(), roughness: 0.7, metalness: 0.02 })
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
    parkPlayers(true);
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
        fig.userData.pose = "run";
      }
    }
  }

  function onCourtId(team, event, pos) {
    const ids = lineupIds(team, event);
    const match = ids.map((id) => team.players.find((p) => p.id === id)).find((p) => p && (!pos || p.pos === pos));
    return (match || team.players.find((p) => p.id === ids[0]))?.id;
  }

  function attackSign(event) {
    return event.attackPositiveZ ? 1 : -1;
  }

  function spots(team, offense, sign, event = liveEvent) {
    const hoop = sign * HOOP_Z;
    const players = lineupIds(team, event).map((id) => team.players.find((p) => p.id === id)).filter(Boolean);
    const offenseSpot = {
      PG: [0.4, hoop - sign * 26.5],
      SG: [-19.2, hoop - sign * 16.5],
      SF: [19.2, hoop - sign * 16.5],
      PF: [-22.6, sign * (BASELINE - 7.2)],
      C: [4.8, hoop - sign * 5.2],
    };
    const defenseSpot = {
      PG: [0.2, hoop - sign * 22.5],
      SG: [-16.4, hoop - sign * 14.2],
      SF: [16.4, hoop - sign * 14.2],
      PF: [-18.5, sign * (BASELINE - 10)],
      C: [3.2, hoop - sign * 7.4],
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
    // One sideline, one distance, one field of view. The camera only slides along that sideline.
    camSide = CAM_SIDE;
    const targetZ = THREE.MathUtils.clamp(ball.position.z, -38, 38);
    const follow = dt <= 0 ? 1 : 1 - Math.exp(-dt * 3.4);
    camZ += (targetZ - camZ) * follow;
    camera.fov = CAM_FOV;
    camera.updateProjectionMatrix();
    desired.set(CAM_X, CAM_Y, camZ);
    look.set(ball.position.x * 0.35, 3.7, ball.position.z);
    const posFollow = dt <= 0 ? 1 : 1 - Math.exp(-dt * 4.2);
    camera.position.lerp(desired, posFollow);
    camera.position.x = CAM_X;
    camera.position.y = CAM_Y;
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
      data.legL.rotation.x = ease(data.legL.rotation.x, -1.28, dt, 10);
      data.legR.rotation.x = ease(data.legR.rotation.x, -1.28, dt, 10);
      data.legL.userData.knee.rotation.x = ease(data.legL.userData.knee.rotation.x, 1.42, dt, 10);
      data.legR.userData.knee.rotation.x = ease(data.legR.userData.knee.rotation.x, 1.42, dt, 10);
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
    const moving = speed > 0.38;
    const cadence = moving ? Math.min(13.4, Math.max(5.6, 4.6 + speed * 0.5)) : 1.6;
    const stride = moving ? Math.min(0.7, Math.max(0.36, 0.28 + speed * 0.024)) : 0.045;
    data.gait += dt * cadence;
    const swing = Math.sin(data.gait) * stride;
    const pose = data.pose;
    const rate = 14;

    const kneeBend = moving ? 0.16 + Math.min(0.14, speed * 0.008) : pose === "dribble" ? 0.12 : 0.04;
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
        const tx = fig.userData.tx ?? fig.position.x;
        const tz = fig.userData.tz ?? fig.position.z;
        const dx = tx - fig.position.x;
        const dz = tz - fig.position.z;
        const dist = Math.hypot(dx, dz);
        // Court units are feet. 17 ft/s is a realistic NBA run, not a slow drift.
        const step = Math.min(dist, 17 * dt);
        const fromX = fig.position.x;
        const fromZ = fig.position.z;
        if (dist > 0.001) {
          let stepZ = (dz / dist) * step;
          // A dribbler moves toward the basket he is attacking. He does not dribble backward.
          if (fig.userData.pose === "dribble" && fig.userData.player.id === dribbleOwner && stepZ * attackDir < 0) {
            stepZ = 0;
          }
          fig.position.x += (dx / dist) * step;
          fig.position.z += stepZ;
        }
        const moveX = fig.position.x - fromX;
        const moveZ = fig.position.z - fromZ;
        const instant = Math.hypot(moveX, moveZ) / dt;
        fig.userData.moveSpeed = ease(fig.userData.moveSpeed || 0, instant, dt, 9);
        if (instant > 0.08) {
          fig.userData.moveX = moveX;
          fig.userData.moveZ = moveZ;
        }
        animateLimbs(fig, dt, t);
      }
      for (const boy of [ballBoys[1], ballBoys[-1]]) {
        const dx = (boy.userData.tx ?? boy.position.x) - boy.position.x;
        const dz = (boy.userData.tz ?? boy.position.z) - boy.position.z;
        const dist = Math.hypot(dx, dz);
        const step = Math.min(dist, 14 * dt);
        if (dist > 0.001) {
          boy.position.x += (dx / dist) * step;
          boy.position.z += (dz / dist) * step;
          boy.rotation.y = Math.atan2(dx, dz);
        }
      }
      if (ballMode === "dribble" && dribbleOwner) {
        const owner = figures.get(dribbleOwner);
        if (owner) {
          const hand = owner.userData.handR;
          const hold = new THREE.Vector3();
          if (hand) hand.getWorldPosition(hold);
          else hold.set(owner.position.x, 3.2, owner.position.z);
          const bounce = Math.abs(Math.sin(t * 8.4));
          const radius = BALL_RADIUS;
          const floor = radius;
          // At the top of the bounce the ball meets the dribbling hand.
          const peak = Math.max(floor + 0.25, hold.y - radius);
          const target = new THREE.Vector3(hold.x, floor + bounce * (peak - floor), hold.z);
          // The ball travels to the hand. It does not jump there.
          const gap = ball.position.distanceTo(target);
          const reach = 38 * dt;
          if (gap > reach) ball.position.lerp(target, reach / gap);
          else ball.position.copy(target);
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
    ball.position.lerpVectors(from, to, u);
    ball.position.y = from.y + (to.y - from.y) * u + Math.sin(Math.PI * u) * arc;
  }

  function guideBall(x, y, z) {
    ballMode = "guide";
    dribbleOwner = null;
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
        fn(u, elapsed);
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
  }

  function retrieveMadeBall(scoredSign, inboundTeam, stopT, event) {
    const boy = ballBoys[scoredSign > 0 ? 1 : -1];
    const inbounder = figures.get(onCourtId(inboundTeam, event));
    const hoopZ = scoredSign * HOOP_Z;
    const baseZ = scoredSign * (BASELINE - 1.4);
    const elapsed = Math.max(0, stopT);
    ballMode = "free";
    dribbleOwner = null;
    shotAnchor = null;
    if (inbounder) {
      inbounder.userData.tx = 1.2;
      inbounder.userData.tz = baseZ;
      inbounder.userData.pose = "idle";
      inbounder.userData.faceYaw = Math.atan2(0, -scoredSign);
    }
    if (elapsed < 1.5) {
      guideBall(0.2, BALL_RADIUS, hoopZ - scoredSign * 0.3);
      boy.userData.tx = 0.2;
      boy.userData.tz = hoopZ - scoredSign * 0.3;
      return;
    }
    if (elapsed < 2.1) {
      guideBall(boy.position.x, 1.15, boy.position.z);
      boy.userData.tx = 0.2;
      boy.userData.tz = hoopZ - scoredSign * 0.3;
      return;
    }
    boy.userData.tx = 1.2;
    boy.userData.tz = baseZ;
    const nearInbounder = inbounder && Math.hypot(boy.position.x - inbounder.position.x, boy.position.z - inbounder.position.z) < 2.2;
    if (!nearInbounder || elapsed < 3.4) {
      guideBall(boy.position.x, 1.2, boy.position.z);
      return;
    }
    // Hand the ball over only after it has reached the inbounder.
    const hand = handPoint(inbounder, 3.4);
    if (ball.position.distanceTo(hand) > 1.3) {
      guideBall(hand.x, hand.y, hand.z);
      return;
    }
    holdBall(inbounder);
    boy.userData.tx = boy.userData.homeX;
    boy.userData.tz = boy.userData.homeZ;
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
    const lane = [
      { id: defIds[0], x: -9.15, dist: 7.1 },
      { id: defIds[1], x: 9.15, dist: 7.1 },
      { id: offIds[0], x: -9.15, dist: 10.3 },
      { id: offIds[1], x: 9.15, dist: 10.3 },
      { id: defIds[2], x: -9.15, dist: 13.5 },
      { id: defIds[3], x: 9.15, dist: 13.5 },
    ];
    for (const slot of lane) {
      if (!slot.id || used.has(slot.id)) continue;
      const fig = figures.get(slot.id);
      if (!fig) continue;
      used.add(slot.id);
      fig.userData.tx = slot.x;
      fig.userData.tz = sign * (BASELINE - slot.dist);
      fig.userData.pose = Math.hypot(fig.position.x - slot.x, fig.position.z - fig.userData.tz) > 1.2 ? "run" : "idle";
      fig.userData.faceYaw = Math.atan2(0 - slot.x, sign * HOOP_Z - fig.userData.tz);
    }
    let extra = 0;
    for (const id of [...offIds, ...defIds]) {
      if (used.has(id)) continue;
      const fig = figures.get(id);
      if (!fig) continue;
      used.add(id);
      const side = extra % 2 === 0 ? -1 : 1;
      fig.userData.tx = side * (15.5 + (extra % 3));
      fig.userData.tz = standZ - sign * (7.5 + (extra % 2) * 2.2);
      fig.userData.pose = "run";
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
    const rim = new THREE.Vector3(0, 10.2, sign * HOOP_Z);
    const missSide = ((event.index || 0) + (event.attempt || 1)) % 2 === 0 ? 1 : -1;
    const miss = new THREE.Vector3(missSide * 0.92, 10.02, sign * (HOOP_Z - 0.28));
    // Keep the release, flight, and result inside the stoppage even if the walk runs long.
    const flightLen = 1.2;
    const resultLen = 0.7;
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
        const release = shooter ? handPoint(shooter, 6.5) : new THREE.Vector3(0, 6.3, standZ);
        release.y = Math.max(6.15, release.y);
        lerpBall(phaseFrom, release, Math.min(1, (t - gatherAt) / 0.55), 0.2);
        return;
      }

      if (t < flightAt + flightLen) {
        enter("ftflight");
        if (shooter) {
          shooter.userData.pose = "shoot";
          shooter.userData.jump = 0;
        }
        const u = Math.min(1, (t - flightAt) / flightLen);
        lerpBall(phaseFrom, event.made ? rim : miss, u, 3.8);
        return;
      }

      enter("ftresult");
      rimReached = true;
      if (shooter) {
        shooter.userData.pose = "shoot";
        shooter.userData.jump = 0;
      }
      if (resultAt == null) resultAt = t;
      const since = t - resultAt;
      if (event.made && since < resultLen) {
        const drop = Math.min(1, since / 0.48);
        ballMode = "free";
        ballGuide = null;
        dribbleOwner = null;
        ball.position.lerp(
          new THREE.Vector3(0.08, Math.max(BALL_RADIUS, 10.05 - drop * (10.05 - BALL_RADIUS)), sign * (HOOP_Z - 0.08)),
          0.55
        );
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
        ball.position.lerp(
          new THREE.Vector3(miss.x + missSide * 1.5 * u, Math.max(BALL_RADIUS, 8.6 - u * 5.2), miss.z - sign * 1.8 * u),
          0.5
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
        retrieveMadeBall(sign, defense, since - resultLen, event);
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
    if (periodIsOver(event, nextEvent)) freezePlay();
    else if (event.attempt < event.fta && shooter) holdBall(shooter);
    else if (!event.made && rebounder) holdBall(rebounder);
  }

  async function playEvent(event, durationMs, timing = {}) {
    if (!home || !event) return;
    liveEvent = event;
    rimReached = false;
    applyLineup(event);
    const nextEvent = timing.nextEvent || null;
    const offense = event.offenseId === home.id ? home : away;
    const defense = offense === home ? away : home;
    const sign = event.type === "tip" || event.type === "period" || event.type === "period_end" || event.type === "game_end"
      ? 1
      : attackSign(event);
    attackDir = sign;
    const totalSec = Math.max(0.4, durationMs / 1000);
    const liveSec = timing.liveMs != null ? Math.max(0, timing.liveMs / 1000) : totalSec;

    shotAnchor = null;
    for (const fig of figures.values()) fig.userData.jump = 0;

    if (event.type === "period") {
      // Later periods do not jump again, and the ball is not snapped back to center.
      setCamera("sideline");
      parkPlayers();
      await animate(durationMs, () => {});
      return;
    }

    if (event.type === "tip") {
      setCamera("sideline");
      parkPlayers();
      const homeC = figures.get(onCourtId(home, event, "C"));
      const awayC = figures.get(onCourtId(away, event, "C"));
      if (homeC) {
        homeC.userData.tx = -1.7;
        homeC.userData.tz = 0.2;
        homeC.userData.faceYaw = Math.PI / 2;
        homeC.userData.pose = "run";
      }
      if (awayC) {
        awayC.userData.tx = 1.7;
        awayC.userData.tz = -0.2;
        awayC.userData.faceYaw = -Math.PI / 2;
        awayC.userData.pose = "run";
      }
      ball.position.set(0, 4, 0);
      const jumpAt = Math.min(1.5, totalSec * 0.32);
      const jumpLen = Math.min(1.05, totalSec * 0.28);
      await animate(durationMs, (_u, elapsed) => {
        const t = elapsed / 1000;
        const jumpU = (t - jumpAt) / jumpLen;
        if (jumpU > 0 && jumpU < 1) {
          ball.position.y = 4 + Math.sin(jumpU * Math.PI) * 7;
          if (homeC) homeC.userData.jump = Math.sin(jumpU * Math.PI) * 1.15;
          if (awayC) awayC.userData.jump = Math.sin(jumpU * Math.PI) * 1.05;
        } else {
          ball.position.y = t < jumpAt ? 4 : 3.2;
          if (homeC) homeC.userData.jump = 0;
          if (awayC) awayC.userData.jump = 0;
        }
      });
      if (homeC) homeC.userData.jump = 0;
      if (awayC) awayC.userData.jump = 0;
      const tipTeam = event.offenseId === home.id ? home : away;
      holdBall(figures.get(onCourtId(tipTeam, event)));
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
    for (const s of [...offSpots, ...defSpots]) {
      const fig = figures.get(s.id);
      if (fig) {
        fig.userData.tx = s.x;
        fig.userData.tz = s.z;
        fig.userData.pose = "run";
        fig.userData.faceYaw = Math.atan2(-s.x * 0.2, sign * HOOP_Z - s.z);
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
      shooter.userData.tx = shotSpot.x;
      shooter.userData.tz = shotSpot.z;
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

    const rim = new THREE.Vector3(0, 11.45, sign * HOOP_Z);
    const missSide = (event.index || 0) % 2 === 0 ? 1 : -1;
    const rimOut = ((event.index || 0) % 3) !== 0;
    const miss = rimOut
      ? new THREE.Vector3(missSide * 0.82, 10.02, sign * (HOOP_Z - 0.45))
      : new THREE.Vector3(missSide * 1.7, 8.7, sign * (HOOP_Z - 2.1));
    const line = new THREE.Vector3(0, 3.4, sign * (BASELINE - 19));
    let phase = "";
    let phaseFrom = ball.position.clone();
    const needsPass = Boolean(passer && shooter && passer !== shooter && event.type !== "turnover");
    const flightSec = shotFlightSeconds(event);
    const finishSec = 0.85;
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
        setPose(passer, "pass");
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
        // Stay between the man and the basket, close enough to contest.
        defenderFig.userData.tx = man.position.x + (dx / len) * 2.5;
        defenderFig.userData.tz = man.position.z + (dz / len) * 2.5;
        defenderFig.userData.pose = "run";
        defenderFig.userData.faceYaw = Math.atan2(man.position.x - defenderFig.position.x, man.position.z - defenderFig.position.z);
      }
    };

    const bringUp = (t) => {
      if (!passer || event.type === "freethrow") return;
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
      const passerHasBall = Boolean(passer && dribbleOwner === passer.userData.player.id);
      const shooterHasBall = Boolean(shooter && dribbleOwner === shooter.userData.player.id);
      const offenseHasBall = Boolean(dribbleOwner && lineupIds(offense, event).includes(dribbleOwner));
      const shotUnderway = phase === "pass" || phase === "gather" || phase === "flight" || phase === "finish" || phase === "steal";
      if (passer && !offenseHasBall && !shotUnderway && event.type !== "freethrow") {
        const current = dribbleOwner ? figures.get(dribbleOwner) : null;
        if (current && lineupIds(offense, event).includes(current.userData.player.id)) {
          enter("pass");
          const passU = Math.min(1, t / 0.62);
          lerpBall(handPoint(current, 4.5), handPoint(passer, 4.4), passU, 1.5);
          if (passU >= 1) holdBall(passer);
        } else {
          passer.userData.tx = ball.position.x;
          passer.userData.tz = ball.position.z;
          passer.userData.pose = "run";
          if (Math.hypot(passer.position.x - ball.position.x, passer.position.z - ball.position.z) < 1.7) holdBall(passer);
        }
        guardMan();
        return;
      }
      if (shooter && (event.type === "shot" || event.andOneMade) && t >= actionStart) {
        shooter.userData.tx = event.shotType === "dunk" ? shotSpot.x * 0.3 : shotSpot.x;
        shooter.userData.tz = event.shotType === "dunk" ? sign * (HOOP_Z - 2.2) : shotSpot.z;
      }
      const atSpot = !shooter || event.shotType === "dunk"
        ? (!shooter || Math.hypot(shooter.position.x, shooter.position.z - sign * HOOP_Z) < 4.6)
        : Math.hypot(shooter.position.x - shotSpot.x, shooter.position.z - shotSpot.z) < 1.7;
      const ballReady = event.type === "turnover" || event.type === "freethrow" || (event.type === "foul" && !event.andOneMade)
        || shooterHasBall
        || (needsPass && passerHasBall);
      const shooterReady = !shooter || event.type === "turnover" || event.type === "freethrow" || event.type === "foul"
        || (atSpot && ballReady);
      // Keep running the play until the shooter is at the spot and actually has the ball. Do not snap him there.
      if (t < actionStart || (!shooterReady && t < Math.max(actionStart, totalSec - 1.6))) {
        enter("dribble");
        bringUp(t);
        guardMan();
        return;
      }
      guardMan();
      if (!shooterHasBall && needsPass && passerHasBall && t < actionStart + Math.max(0.45, passLen)) {
        enter("pass");
        const passU = Math.min(1, (t - actionStart) / Math.max(0.35, passLen));
        lerpBall(handPoint(passer, 4.6), handPoint(shooter, 4.4), passU, 1.7);
        if (passU >= 1 && shooter) holdBall(shooter);
        return;
      }
      if (event.type === "turnover") {
        const stealAt = actionStart;
        const stealLen = Math.min(1.15, Math.max(0.45, liveWindow - actionStart));
        if (t < stealAt + stealLen) {
          enter("steal");
          if (thief && passer) {
            thief.userData.tx = passer.position.x;
            thief.userData.tz = passer.position.z + sign * 1.2;
            thief.userData.pose = "run";
          }
          const end = thief ? handPoint(thief, 3.2) : new THREE.Vector3(2, 2, sign * 20);
          lerpBall(phaseFrom, end, Math.min(1, (t - stealAt) / stealLen), 0.8);
        } else if (periodIsOver(event, nextEvent)) {
          freezePlay();
        } else {
          holdBall(thief);
          if (thief) {
            thief.userData.tx = thief.position.x * 0.4;
            thief.userData.tz = -sign * 8;
          }
        }
        return;
      }

      if (event.type === "foul" && !event.andOneMade) {
        // The foul stops play. The shooter walks to the line; the attempts themselves are the next events.
        if (shooter) {
          shooter.userData.tx = 0;
          shooter.userData.tz = sign * (BASELINE - 19.55);
          shooter.userData.pose = "run";
          shooter.userData.faceYaw = Math.atan2(0 - shooter.position.x, sign * HOOP_Z - shooter.position.z);
          const hand = handPoint(shooter, 3.5);
          if (ball.position.distanceTo(hand) > 1.6) guideBall(hand.x, Math.max(1.2, hand.y), hand.z);
          else holdBall(shooter);
        }
        return;
      }

      const passAt = actionStart;
      const gatherAt = passAt + passLen;
      const flightAt = gatherAt + gatherLen;
      const finishAt = flightAt + flightLen;
      if (needsPass && t < gatherAt) {
        enter("pass");
        // The pass leaves the passer's hands and arrives in the receiver's hands.
        const from = handPoint(passer, 4.6);
        const to = handPoint(shooter, 4.4);
        const passU = Math.min(1, (t - passAt) / Math.max(0.35, passLen));
        lerpBall(from, to, passU, 1.7);
        if (passU >= 1 && shooter) holdBall(shooter);
        if (passer) passer.userData.faceYaw = Math.atan2(shooter.position.x - passer.position.x, shooter.position.z - passer.position.z);
        if (shooter) shooter.userData.faceYaw = Math.atan2(passer.position.x - shooter.position.x, passer.position.z - shooter.position.z);
      } else if (shooter && dribbleOwner !== shooter.userData.player.id && phase !== "gather" && phase !== "flight" && phase !== "finish") {
        // The shooter cannot shoot until the ball is in his hands.
        enter("dribble");
        bringUp(t);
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
        const shotU = Math.min(1, (t - flightAt) / Math.max(0.08, flightLen));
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
          if (shooter && event.shotType === "layup") shooter.userData.jump = Math.sin(shotU * Math.PI) * 0.8;
        }
      } else if (t < finishAt + finishLen) {
        enter("finish");
        if (shooter) shooter.userData.jump = 0;
        const endU = Math.min(1, (t - finishAt) / Math.max(0.08, finishLen));
        if (event.made && !event.blocked) {
          const deepMake = event.shotType === "three" && event.shotSpot && Math.hypot(event.shotSpot.x, event.shotSpot.zFromHoop) >= 28;
          reactCrowd(event.shotType === "dunk" ? "dunk" : deepMake ? "deep" : "make");
          // Straight down through the rim, out the bottom of the net, and onto the floor.
          const startY = event.shotType === "dunk" ? 9.7 : 10.15;
          const dropTo = new THREE.Vector3(0.15, Math.max(BALL_RADIUS, startY - endU * (startY - BALL_RADIUS)), sign * (HOOP_Z - 0.15));
          ball.position.lerp(dropTo, 0.5);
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
          sendUnit(nextOffense, true, nextSign, t);
          sendUnit(nextDefense, false, nextSign, t);
          if (event.made && nextEvent?.type !== "freethrow") {
            retrieveMadeBall(sign, defense, t - (finishAt + finishLen), event);
          } else if (event.made) {
            holdBall(shooter);
          } else {
            holdBall(rebounder);
          }
        } else {
          holdBall(rebounder || shooter);
          sendUnit(offense, true, sign, t);
          sendUnit(defense, false, sign, t);
        }
      }
    });

    for (const fig of figures.values()) fig.userData.jump = 0;
    if (periodIsOver(event, nextEvent) || event.type === "period_end") {
      freezePlay();
    } else if (!dribbleOwner && !(event.made && nextEvent?.type !== "freethrow") && !(event.type === "freethrow" && event.made && event.attempt === event.fta && nextEvent?.type !== "freethrow")) {
      const carrier = rebounder || thief || passer || shooter;
      holdBall(carrier);
    }
    shotAnchor = null;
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
        });
      }
      return {
        ball: ball.position.toArray(),
        ballMode,
        dribbleOwner,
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

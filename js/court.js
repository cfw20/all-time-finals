import * as THREE from "three";

const COURT_L = 94;
const COURT_W = 50;
const HOOP_Z = 41.75;
const BASELINE = COURT_L / 2;

const SKIN_TONES = [0x8d5524, 0xc68642, 0xe0ac69, 0xf1c27d, 0x6b3f24, 0xa86b3c, 0x5c3317];

function skinFor(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return SKIN_TONES[hash % SKIN_TONES.length];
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
  g.fillStyle = "#d7a45c";
  g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 8) {
    const shade = 0.04 + ((y / 8) % 3) * 0.015;
    g.fillStyle = `rgba(110, 62, 22, ${shade})`;
    g.fillRect(0, y, 1024, 7);
    g.fillStyle = "rgba(255, 226, 170, 0.08)";
    g.fillRect(0, y + 6, 1024, 1);
  }
  for (let i = 0; i < 1400; i++) {
    g.strokeStyle = `rgba(90, 48, 16, ${0.03 + Math.random() * 0.05})`;
    g.beginPath();
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    g.moveTo(x, y);
    g.lineTo(x + 18 + Math.random() * 40, y + (Math.random() - 0.5) * 2);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 7);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function jerseyTexture(team, player) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  const panel = (x, back) => {
    g.fillStyle = team.colors.primary;
    g.fillRect(x, 0, 256, 256);
    g.fillStyle = team.colors.accent;
    g.fillRect(x, 0, 256, 16);
    g.fillRect(x, 240, 256, 16);
    g.fillStyle = team.colors.secondary;
    g.fillRect(x + 28, 28, 200, 7);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    g.font = "700 30px sans-serif";
    g.lineWidth = 6;
    g.strokeStyle = team.colors.secondary;
    g.fillStyle = team.colors.ink;
    const label = back ? player.short.toUpperCase() : team.abbr;
    g.strokeText(label, x + 128, 56);
    g.fillText(label, x + 128, 56);
    g.font = "800 148px sans-serif";
    g.lineWidth = 10;
    g.strokeText(String(player.num), x + 128, 158);
    g.fillText(String(player.num), x + 128, 158);
  };
  panel(0, false);
  panel(256, true);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  // Cylinder u=0 faces +Z. Shift so the front panel, not the seam, sits on the chest.
  tex.offset.x = 0.25;
  return tex;
}

function ballTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#d2651c";
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#3a1c0c";
  g.lineWidth = 6;
  g.beginPath();
  g.arc(128, 128, 118, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(128, 8);
  g.lineTo(128, 248);
  g.moveTo(8, 128);
  g.lineTo(248, 128);
  g.stroke();
  g.beginPath();
  g.arc(40, 128, 90, -0.9, 0.9);
  g.arc(216, 128, 90, Math.PI - 0.9, Math.PI + 0.9);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
  const skin = new THREE.MeshStandardMaterial({ color: skinFor(player.id), roughness: 0.52, metalness: 0.02 });
  const jerseyMat = new THREE.MeshStandardMaterial({ color: team.colors.primary, roughness: 0.48 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: team.colors.secondary, roughness: 0.5 });
  const trimMat = new THREE.MeshStandardMaterial({ color: team.colors.accent, roughness: 0.4 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.34 });
  const soleMat = new THREE.MeshStandardMaterial({ color: team.colors.primary, roughness: 0.5 });
  const sockMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.62 });

  // Athletic stance: longer legs, narrower waist, wider shoulders than the old tube body.
  const hipY = H * 0.52;
  const hips = new THREE.Group();
  hips.position.y = hipY;
  group.add(hips);

  const shorts = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.108, H * 0.1, H * 0.2, 24), shortsMat);
  shorts.position.y = -H * 0.055;
  shorts.scale.set(1.08, 1, 0.82);
  shorts.castShadow = true;
  hips.add(shorts);
  const waist = new THREE.Mesh(new THREE.TorusGeometry(H * 0.1, H * 0.01, 8, 24), trimMat);
  waist.rotation.x = Math.PI / 2;
  waist.scale.set(1.08, 0.82, 1);
  waist.position.y = H * 0.042;
  hips.add(waist);
  const shortHem = new THREE.Mesh(new THREE.TorusGeometry(H * 0.098, H * 0.009, 8, 24), trimMat);
  shortHem.rotation.x = Math.PI / 2;
  shortHem.scale.set(1.06, 0.82, 1);
  shortHem.position.y = -H * 0.15;
  hips.add(shortHem);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(H * 0.07, H * 0.2, 6, 16), jerseyMat);
  torso.position.y = H * 0.16;
  torso.scale.set(1.28, 1, 0.72);
  torso.castShadow = true;
  torso.receiveShadow = true;
  hips.add(torso);

  const jersey = new THREE.Mesh(
    new THREE.CylinderGeometry(H * 0.128, H * 0.098, H * 0.268, 36, 1, true),
    new THREE.MeshStandardMaterial({
      map: jerseyTexture(team, player),
      roughness: 0.46,
      side: THREE.DoubleSide,
    })
  );
  jersey.position.y = H * 0.158;
  jersey.scale.set(1.08, 1, 0.78);
  jersey.castShadow = true;
  hips.add(jersey);

  const yoke = new THREE.Mesh(new THREE.SphereGeometry(H * 0.078, 16, 12), jerseyMat);
  yoke.position.y = H * 0.268;
  yoke.scale.set(1.72, 0.34, 0.7);
  yoke.castShadow = true;
  hips.add(yoke);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.02, H * 0.026, H * 0.05, 12), skin);
  neck.position.y = H * 0.312;
  neck.castShadow = true;
  hips.add(neck);

  const headR = H * 0.052;
  const head = new THREE.Mesh(new THREE.SphereGeometry(headR, 20, 16), skin);
  head.position.y = H * 0.362;
  head.scale.set(0.88, 1.16, 0.92);
  head.castShadow = true;
  hips.add(head);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.35 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.12, 8, 6), eyeMat);
  const eyeR = eyeL.clone();
  eyeL.position.set(-headR * 0.3, H * 0.368, headR * 0.74);
  eyeR.position.set(headR * 0.3, H * 0.368, headR * 0.74);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.14, 8, 6), skin);
  nose.position.set(0, H * 0.356, headR * 0.86);
  nose.scale.set(0.65, 0.8, 1.1);
  const earL = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.16, 8, 6), skin);
  const earR = earL.clone();
  earL.position.set(-headR * 0.82, H * 0.36, 0);
  earR.position.set(headR * 0.82, H * 0.36, 0);
  earL.scale.set(0.45, 0.7, 0.55);
  earR.scale.set(0.45, 0.7, 0.55);
  hips.add(eyeL, eyeR, nose, earL, earR);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(headR * 1.04, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x1c140e, roughness: 0.82 })
  );
  hair.position.y = H * 0.376;
  hair.scale.set(0.92, 1.02, 0.96);
  hips.add(hair);

  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * H * 0.132, H * 0.252, 0);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(H * 0.034, 12, 10), jerseyMat);
    cap.castShadow = true;
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.036, H * 0.032, H * 0.07, 12), jerseyMat);
    sleeve.position.y = -H * 0.028;
    sleeve.castShadow = true;
    const upper = limb(H * 0.03, H * 0.128, skin);
    upper.position.y = -H * 0.1;
    const elbow = new THREE.Group();
    elbow.position.y = -H * 0.172;
    const forearm = limb(H * 0.026, H * 0.128, skin);
    forearm.position.y = -H * 0.074;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(H * 0.024, 12, 10), skin);
    hand.position.y = -H * 0.156;
    hand.scale.set(0.72, 1.28, 0.55);
    hand.castShadow = true;
    elbow.add(forearm, hand);
    shoulder.add(cap, sleeve, upper, elbow);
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
    const thigh = limb(H * 0.048, thighLen, skin);
    thigh.scale.set(1.08, 1, 1.04);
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
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(H * 0.052, H * 0.028, H * 0.128), shoeMat);
    shoe.position.set(0, -shinLen - H * 0.012, H * 0.034);
    shoe.castShadow = true;
    const toe = new THREE.Mesh(new THREE.SphereGeometry(H * 0.026, 10, 8), shoeMat);
    toe.position.set(0, -shinLen - H * 0.01, H * 0.09);
    toe.scale.set(1, 0.7, 1.15);
    toe.castShadow = true;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(H * 0.056, H * 0.012, H * 0.142), soleMat);
    sole.position.set(0, -shinLen - H * 0.028, H * 0.036);
    knee.add(shin, calf, sock, shoe, toe, sole);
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
    hips,
    armL,
    armR,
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
    color: 0xff5a00,
    emissive: 0xff4d00,
    emissiveIntensity: 0.28,
    metalness: 0.38,
    roughness: 0.34,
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

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.055, 12, 32), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 10, rimZ);
  rim.castShadow = true;

  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.55), rimMat);
  neck.position.set(0, 10, (boardZ + rimZ) / 2 - zSign * 0.05);

  g.add(base, pole, arm, brace, hanger, board, squareEdge, square, bottomPad, rim, neck);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 1.28, 5), netMat);
    const topR = 0.7;
    const botR = 0.38;
    const x1 = Math.cos(a) * topR;
    const z1 = rimZ + Math.sin(a) * topR;
    const x2 = Math.cos(a + 0.18) * botR;
    const z2 = rimZ + Math.sin(a + 0.18) * botR;
    strand.position.set((x1 + x2) / 2, 9.32, (z1 + z2) / 2);
    strand.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(x2 - x1, -1.28, z2 - z1).normalize()
    );
    g.add(strand);
  }
  const netRing = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.012, 6, 20), netMat);
  netRing.rotation.x = Math.PI / 2;
  netRing.position.set(0, 8.7, rimZ);
  g.add(netRing);

  g.userData.rim = rim;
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
    addSegment(scene, laneL, ftZ, laneR, ftZ);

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

    const cornerX = 22;
    const radius = 23.75;
    const dz = Math.sqrt(radius * radius - cornerX * cornerX);
    const meetZ = zSign * (HOOP_Z - dz);
    addSegment(scene, cornerX, zSign * BASELINE, cornerX, meetZ);
    addSegment(scene, -cornerX, zSign * BASELINE, -cornerX, meetZ);

    const start = Math.atan2(meetZ - zSign * HOOP_Z, cornerX);
    const end = Math.atan2(meetZ - zSign * HOOP_Z, -cornerX);
    let a0 = start;
    let a1 = end;
    // Sweep the arc on the midcourt side of the basket, not behind the backboard.
    if (zSign > 0) {
      if (a1 > a0) a1 -= Math.PI * 2;
    } else if (a1 < a0) {
      a1 += Math.PI * 2;
    }
    const steps = 48;
    for (let i = 0; i < steps; i++) {
      const t0 = a0 + (a1 - a0) * (i / steps);
      const t1 = a0 + (a1 - a0) * ((i + 1) / steps);
      addSegment(
        scene,
        Math.cos(t0) * radius,
        zSign * HOOP_Z + Math.sin(t0) * radius,
        Math.cos(t1) * radius,
        zSign * HOOP_Z + Math.sin(t1) * radius,
        0.16
      );
    }
  }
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
  const crowdMap = crowdTexture();
  const crowdMat = new THREE.MeshStandardMaterial({ map: crowdMap, roughness: 0.9 });
  const upperCrowd = new THREE.Mesh(new THREE.PlaneGeometry(108, 12.5), crowdMat);
  upperCrowd.position.set(0, 17.4, BASELINE + 28.2);
  scene.add(upperCrowd);
  const upperCrowd2 = upperCrowd.clone();
  upperCrowd2.position.z = -(BASELINE + 28.2);
  upperCrowd2.rotation.y = Math.PI;
  scene.add(upperCrowd2);
  const upperSide = new THREE.Mesh(new THREE.PlaneGeometry(146, 12.5), crowdMat);
  upperSide.position.set(COURT_W / 2 + 30.4, 17.4, 0);
  upperSide.rotation.y = -Math.PI / 2;
  scene.add(upperSide);
  const upperSide2 = upperSide.clone();
  upperSide2.position.x = -(COURT_W / 2 + 30.4);
  upperSide2.rotation.y = Math.PI / 2;
  scene.add(upperSide2);
  const highCrowd = new THREE.Mesh(new THREE.PlaneGeometry(112, 12), crowdMat);
  highCrowd.position.set(0, 24.2, BASELINE + 32.4);
  scene.add(highCrowd);
  const highCrowd2 = highCrowd.clone();
  highCrowd2.position.z = -(BASELINE + 32.4);
  highCrowd2.rotation.y = Math.PI;
  scene.add(highCrowd2);
  const highSide = new THREE.Mesh(new THREE.PlaneGeometry(150, 12), crowdMat);
  highSide.position.set(COURT_W / 2 + 34.2, 24.2, 0);
  highSide.rotation.y = -Math.PI / 2;
  scene.add(highSide);
  const highSide2 = highSide.clone();
  highSide2.position.x = -(COURT_W / 2 + 34.2);
  highSide2.rotation.y = Math.PI / 2;
  scene.add(highSide2);

  const baselineCrowd = new THREE.Mesh(new THREE.PlaneGeometry(90, 16), crowdMat);
  baselineCrowd.position.set(0, 9.2, BASELINE + 16.4);
  scene.add(baselineCrowd);
  const baselineCrowd2 = baselineCrowd.clone();
  baselineCrowd2.position.z = -(BASELINE + 16.4);
  baselineCrowd2.rotation.y = Math.PI;
  scene.add(baselineCrowd2);
  const sidelineCrowd = new THREE.Mesh(new THREE.PlaneGeometry(124, 16), crowdMat);
  sidelineCrowd.position.set(COURT_W / 2 + 18.6, 9.2, 0);
  sidelineCrowd.rotation.y = -Math.PI / 2;
  scene.add(sidelineCrowd);
  const sidelineCrowd2 = sidelineCrowd.clone();
  sidelineCrowd2.position.x = -(COURT_W / 2 + 18.6);
  sidelineCrowd2.rotation.y = Math.PI / 2;
  scene.add(sidelineCrowd2);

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

  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff8ea, emissive: 0xfff3d2, emissiveIntensity: 1.15 });
  for (const [x, z] of [[-22, 18], [22, 18], [-22, -18], [22, -18], [0, 0], [-22, 0], [22, 0]]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.22, 1.6), lampMat);
    lamp.position.set(x, 28.4, z);
    scene.add(lamp);
  }
}

export function createCourt(canvas, labelRoot, options = {}) {
  if (labelRoot) labelRoot.replaceChildren();

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.48;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x3d5670);
  scene.fog = new THREE.Fog(0x3d5670, 260, 460);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 400);
  camera.position.set(28.2, 2.9, -3.2);
  camera.lookAt(0, 3.4, 0);

  scene.add(new THREE.HemisphereLight(0xfff8ee, 0xc4a070, 1.28));
  scene.add(new THREE.AmbientLight(0xfff6ea, 0.46));

  const key = new THREE.DirectionalLight(0xfff4e0, 3.35);
  key.position.set(16, 38, 10);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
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
    new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.48, metalness: 0.04 })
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
  buildArena(scene);

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 20, 16),
    new THREE.MeshStandardMaterial({ map: ballTexture(), roughness: 0.38, emissive: 0x6a2a08, emissiveIntensity: 0.18 })
  );
  ball.castShadow = true;
  ball.scale.setScalar(1.18);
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
  let dribbleOwner = null;
  let attackDir = 1;
  let pausedFn = () => false;
  let speedFn = () => 1;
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
      figures.set(p.id, fig);
      scene.add(fig);
    }
    for (const p of awayTeam.players) {
      const fig = makePlayer(awayTeam, p);
      figures.set(p.id, fig);
      scene.add(fig);
    }
    parkPlayers(true);
  }

  function attackSign(event) {
    return event.attackPositiveZ ? 1 : -1;
  }

  function spots(team, offense, sign) {
    const baseZ = offense ? sign * 20 : sign * 26;
    const layout = [
      [0, baseZ + (offense ? -6 : 3) * sign],
      [-13, baseZ + 2 * sign],
      [13, baseZ + 2 * sign],
      [-7, baseZ - 7 * sign],
      [7, baseZ - 6 * sign],
    ];
    return team.players.map((p, i) => ({
      id: p.id,
      x: layout[i][0],
      z: layout[i][1],
    }));
  }

  function parkPlayers(instant = false) {
    if (!home) return;
    const homeSpots = spots(home, true, 1);
    const awaySpots = spots(away, false, 1);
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

  function setCamera(mode) {
    cameraMode = mode || "sideline";
  }

  function setCameraOption() {
    cameraOption = "b";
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

  function applyCamera(dt) {
    const narrow = camera.aspect < 1.05;
    const raised = cameraOption === "b";
    const shooting = Boolean(shotAnchor) || ball.position.y > 6.6 || cameraMode === "tight";
    const handler = ballHandler();
    const focusFig = shotAnchor || handler;
    const opening = !handler && Math.hypot(ball.position.x, ball.position.z) < 8;
    const chestY = (focusFig ? focusFig.position.y : 0) + 4.15;

    // A stays low on the sideline. B sits just above the players. Both look across at the ball.
    const camY = raised ? (narrow ? 5.65 : 6.15) : (narrow ? 2.15 : 2.05);
    const subjectX = focusFig ? focusFig.position.x : ball.position.x;
    // Switch sidelines only after the ball has clearly stayed on the other side.
    // Flipping as soon as it crosses mid-floor jumps the camera across the court.
    if (ball.position.x > 7 || ball.position.x < -7) {
      const want = ball.position.x > 0 ? 1 : -1;
      if (want !== camSide) {
        camSideHold += Math.max(dt, 0);
        if (dt <= 0 || camSideHold > 0.4) {
          camSide = want;
          camSideHold = 0;
        }
      } else camSideHold = 0;
    } else camSideHold = 0;

    const nearSide = Math.abs(subjectX) > 10 && Math.sign(subjectX) === camSide;
    let outside = opening ? 6.2 : nearSide ? 6.4 : shooting ? (narrow ? 3.8 : 3.0) : (narrow ? 5.0 : 4.2);
    const sideX = (side) => side * (COURT_W / 2 + outside);

    // Stay beside the ball so the camera sees the play in profile, not from behind.
    const focusZ = shooting
      ? ball.position.z
      : focusFig
        ? focusFig.position.z * 0.28 + ball.position.z * 0.72
        : ball.position.z;
    // Follow the ball to the baseline. Stopping at mid-paint leaves the rim and the players off frame.
    const anchorZ = THREE.MathUtils.clamp(focusZ, -43.2, 43.2);

    const blockedFrom = (side, z, distOut) => {
      const x = side * (COURT_W / 2 + distOut);
      const ballHit = sightBlocked(x, camY, z, ball.position.x, Math.max(1.2, ball.position.y), ball.position.z, null);
      const bodyHit = focusFig
        ? sightBlocked(x, camY, z, focusFig.position.x, chestY, focusFig.position.z, focusFig)
        : false;
      return ballHit || bodyHit;
    };

    // Stay on the sideline nearest the ball. Crossing the court puts the camera behind the play.
    let targetZ = anchorZ;
    let sidelineX = sideX(camSide);
    // Step back off the sideline when a body hides the ball. Sliding far down the sideline
    // turns the frame into a row of backs and loses the play.
    for (let step = 0; step < 6; step++) {
      const hidden = blockedFrom(camSide, targetZ, outside) || ballOccluded(sidelineX, camY, targetZ);
      if (!hidden) break;
      const nudge = step % 2 === 0 ? 2.4 : -2.4;
      const alt = THREE.MathUtils.clamp(anchorZ + nudge, anchorZ - 3.6, anchorZ + 3.6);
      if (!blockedFrom(camSide, alt, outside) && !ballOccluded(sideX(camSide), camY, alt)) {
        targetZ = alt;
        break;
      }
      outside = Math.min(shooting ? 5.2 : 8.2, outside + 1.05);
      sidelineX = sideX(camSide);
    }
    targetZ = THREE.MathUtils.clamp(targetZ, anchorZ - 3.6, anchorZ + 3.6);
    // At the baseline the backboard turns edge-on. Stand toward midcourt so the rim, glass, and players read clearly.
    if ((shooting || Math.abs(ball.position.z) > 36) && Math.abs(ball.position.z) > 32) {
      const towardMid = ball.position.z > 0 ? -1 : 1;
      targetZ = THREE.MathUtils.clamp(ball.position.z + towardMid * 9.2, -40.5, 40.5);
    }
    // A body on the sideline should not fill the lens. Step back until the nearest player has room.
    for (let step = 0; step < 5; step++) {
      const x = sideX(camSide);
      let nearest = 99;
      for (const fig of figures.values()) {
        nearest = Math.min(nearest, Math.hypot(fig.position.x - x, fig.position.z - targetZ));
      }
      if (nearest >= (narrow ? 8.6 : 9.6)) break;
      outside = Math.min(shooting ? 5.4 : 8.4, outside + 0.8);
      if (outside >= (shooting ? 5.4 : 8.4)) break;
    }
    sidelineX = sideX(camSide);

    const blockedNow = blockedFrom(camSide, camera.position.z, outside);
    // Ease along the sideline. Snapping when a body blocks the ball is the jump that empties the frame.
    const zFollow = dt <= 0 ? 1 : 1 - Math.exp(-dt * (blockedNow || shooting ? 7 : 4.5));
    camZ += (targetZ - camZ) * zFollow;

    let lookX = ball.position.x;
    let lookZ = ball.position.z;
    let lookY = shooting ? 4.2 : 3.55;
    if (focusFig && !shooting) {
      lookX = ball.position.x * 0.78 + focusFig.position.x * 0.22;
      lookZ = ball.position.z * 0.78 + focusFig.position.z * 0.22;
    } else if (shooting) {
      // Keep the shooter in the frame with the ball. Aiming only at a high ball
      // drops the players out of a tight courtside shot.
      const shooterX = focusFig ? focusFig.position.x : ball.position.x;
      const shooterZ = focusFig ? focusFig.position.z : ball.position.z;
      const gap = Math.hypot(ball.position.x - shooterX, ball.position.z - shooterZ);
      const atRim = Math.abs(ball.position.z) > 36 && gap > 8;
      const ballWeight = atRim ? 0.72 : gap > 10 ? 0.48 : 0.4;
      lookX = ball.position.x * ballWeight + shooterX * (1 - ballWeight);
      lookZ = ball.position.z * ballWeight + shooterZ * (1 - ballWeight);
      // Keep the rim in the same raised sideline frame as the shot, instead of letting it sit on the edge.
      // Portrait is narrower, so the look leans further toward the basket.
      lookZ = lookZ * (narrow ? 0.4 : 0.52) + attackDir * HOOP_Z * (narrow ? 0.6 : 0.48);
      lookX = lookX * (narrow ? 0.55 : 0.72);
      const shooterChest = (focusFig ? focusFig.position.y : 0) + 4.3;
      lookY = atRim
        ? THREE.MathUtils.clamp(ball.position.y * 0.35 + 4.2, 5.2, 7.4)
        : THREE.MathUtils.clamp(shooterChest * 0.62 + ball.position.y * 0.28, 3.8, 6.2);
      // A high release otherwise rides the top edge, especially from the raised camera.
      if (ball.position.y > 8) lookY = Math.max(lookY, Math.min(ball.position.y * 0.62, raised ? 8.6 : 7.6));
    }
    if (raised && shooting) lookY = Math.max(lookY, 4.2);
    if (raised && !shooting) lookY = Math.min(lookY, 2.7);
    if (narrow && !raised && !shooting) lookY = Math.min(lookY, 2.15);

    const dist = Math.max(8, Math.hypot(sidelineX - lookX, camY - lookY, camZ - lookZ));
    const wantHeight = opening ? 13.2 : shooting ? (narrow ? 11.4 : 10.6) : (narrow ? 10.4 : 9.4);
    const minFov = opening ? 24 : shooting ? (narrow ? 24 : 22) : (narrow ? 23 : 21);
    const maxFov = opening ? 32 : shooting ? (narrow ? 52 : 36) : (narrow ? 29 : 27);
    camera.fov = THREE.MathUtils.clamp(
      THREE.MathUtils.radToDeg(2 * Math.atan((wantHeight * 0.5) / dist)),
      minFov,
      maxFov
    );

    desired.set(sidelineX, camY, camZ);
    look.set(lookX, lookY, lookZ);

    const heldPos = camera.position.clone();
    const heldQuat = camera.quaternion.clone();
    const fovBefore = camera.fov;
    camera.position.copy(desired);
    camera.lookAt(look);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    const inFrame = (point, pad) => {
      const p = point.clone().project(camera);
      return p.z < 1 && Math.abs(p.x) < pad && Math.abs(p.y) < pad;
    };
    const chest = focusFig
      ? new THREE.Vector3(focusFig.position.x, chestY, focusFig.position.z)
      : ball.position;
    const feet = focusFig
      ? new THREE.Vector3(focusFig.position.x, focusFig.position.y + 0.4, focusFig.position.z)
      : ball.position;
    const head = focusFig
      ? new THREE.Vector3(focusFig.position.x, focusFig.position.y + (focusFig.userData.heightFt || 6.6), focusFig.position.z)
      : ball.position;
    const shooterNearBall = focusFig
      ? Math.hypot(ball.position.x - focusFig.position.x, ball.position.z - focusFig.position.z) < 14
      : false;
    const rimPoint = new THREE.Vector3(0, 10.05, attackDir * HOOP_Z);
    const boardPoint = new THREE.Vector3(0, 13.15, attackDir * (HOOP_Z + 1.15));
    const rimPad = narrow ? 0.74 : 0.84;
    const subjectsFit = () => shooting
      ? inFrame(ball.position, 0.86) && inFrame(rimPoint, rimPad) && inFrame(boardPoint, narrow ? 0.82 : 0.9) && (!shooterNearBall || (inFrame(chest, 0.9) && inFrame(head, 0.92) && inFrame(feet, 0.96)))
      : inFrame(ball.position, 0.8) && inFrame(chest, 0.88) && inFrame(feet, 0.94) && inFrame(head, 0.92);
    for (let i = 0; i < 8 && !subjectsFit(); i++) {
      camera.fov = Math.min(maxFov, camera.fov + 1.25);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
    }
    if (!subjectsFit()) {
      desired.x = sidelineX + Math.sign(sidelineX || 1) * (shooting ? 2.2 : 1.4);
      camera.position.copy(desired);
      camera.lookAt(look);
      camera.fov = maxFov;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
    }
    const fittedFov = camera.fov;
    camera.position.copy(heldPos);
    camera.quaternion.copy(heldQuat);
    camera.fov = dt <= 0 ? fittedFov : fovBefore + (fittedFov - fovBefore) * (1 - Math.exp(-dt * 4.5));
    camera.updateProjectionMatrix();

    // Pause still frames the ball. Live play eases, including on shots, so the camera does not cut.
    const follow = dt <= 0 ? 1 : 1 - Math.exp(-dt * 5.5);
    camera.position.lerp(desired, follow);
    focus.lerp(look, dt <= 0 ? 1 : 1 - Math.exp(-dt * 7));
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
      armL = -0.04 - swing * 0.24;
      armR = -0.42 + Math.sin(t * 11.2) * 0.55;
      elbowL = -0.72;
      elbowR = -0.78 + Math.sin(t * 11.2) * 0.28;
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
      targetYaw = Math.atan2(data.moveX, data.moveZ);
    } else if (dribbleOwner && data.player.id === dribbleOwner) {
      // Turn the handler toward the sideline camera so the dribble and ball stay readable.
      const side = Math.sign(ball.position.x) || 1;
      targetYaw = Math.atan2(side * 0.72, (attackDir * HOOP_Z - fig.position.z) * 0.28);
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
    // Scale motion with playback speed so 2x and 4x move the bodies with the clock.
    const rawDt = Math.min(0.5, clock.getDelta());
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
          fig.position.x += (dx / dist) * step;
          fig.position.z += (dz / dist) * step;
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
      if (ballMode === "dribble" && dribbleOwner) {
        const owner = figures.get(dribbleOwner);
        if (owner) {
          const bounce = Math.abs(Math.sin(t * 11));
          ball.position.set(
            owner.position.x + Math.sin(owner.rotation.y) * 0.72 + Math.cos(owner.rotation.y) * 0.42,
            0.42 + bounce * 1.85,
            owner.position.z + Math.cos(owner.rotation.y) * 0.72 - Math.sin(owner.rotation.y) * 0.42
          );
        }
      }
      ball.rotation.x += dt * 5;
      ball.rotation.z += dt * 2.4;
      applyCamera(dt);
    } else {
      // Snap the courtside frame while paused so the held ball stays centered.
      applyCamera(0);
    }
    renderer.render(scene, camera);
  }

  function lerpBall(from, to, u, arc = 0) {
    ball.position.lerpVectors(from, to, u);
    ball.position.y = from.y + (to.y - from.y) * u + Math.sin(Math.PI * u) * arc;
  }

  async function animate(duration, fn) {
    let elapsed = 0;
    let last = performance.now();
    return new Promise((resolve) => {
      const step = (now) => {
        if (!pausedFn()) elapsed += (now - last) * playbackRate();
        last = now;
        const u = Math.min(1, elapsed / Math.max(16, duration));
        fn(u, elapsed);
        // Ball motion happens here, after the main tick may already have aimed the camera.
        // Re-aim so the shot stays in frame. The main tick draws once, which avoids a double render.
        applyCamera(pausedFn() ? 0 : 0.016 * playbackRate());
        if (u < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  function handPoint(fig, y = 4.4) {
    if (!fig) return new THREE.Vector3(0, y, 0);
    return new THREE.Vector3(
      fig.position.x + Math.sin(fig.rotation.y) * 0.7,
      y,
      fig.position.z + Math.cos(fig.rotation.y) * 0.7
    );
  }

  function holdBall(fig) {
    if (!fig) return;
    ballMode = "dribble";
    dribbleOwner = fig.userData.player.id;
    fig.userData.pose = "dribble";
    shotAnchor = null;
  }

  function sendUnit(team, onOffense, sign, t = 0) {
    for (const spot of spots(team, onOffense, sign)) {
      const fig = figures.get(spot.id);
      if (!fig) continue;
      fig.userData.homeX = spot.x;
      fig.userData.homeZ = spot.z;
      fig.userData.tx = spot.x + Math.sin(t * 0.85 + spot.x) * 1.05;
      fig.userData.tz = spot.z + Math.cos(t * 0.7 + spot.z) * 0.75;
      fig.userData.pose = "run";
      fig.userData.faceYaw = Math.atan2(-spot.x * 0.2, sign * HOOP_Z - spot.z);
    }
  }

  function startBreakMotion(t) {
    for (const fig of figures.values()) {
      const hx = fig.userData.homeX ?? fig.userData.tx ?? fig.position.x;
      const hz = fig.userData.homeZ ?? fig.userData.tz ?? fig.position.z;
      fig.userData.tx = hx + Math.sin(t * 0.55 + hx) * 1.4;
      fig.userData.tz = hz + Math.cos(t * 0.45 + hz) * 1.1;
      fig.userData.pose = "run";
    }
  }

  function shotFlightSeconds(event) {
    if (event.shotType === "dunk") return 0.55;
    if (event.shotType === "layup") return 0.7;
    if (event.shotType === "three") return 1.05;
    return 0.85;
  }

  async function playEvent(event, durationMs, timing = {}) {
    if (!home || !event) return;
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

    if (event.type === "tip" || event.type === "period") {
      setCamera("sideline");
      parkPlayers();
      const homeC = figures.get(home.players[4].id);
      const awayC = figures.get(away.players[4].id);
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
      holdBall(figures.get(tipTeam.players[0].id));
      return;
    }

    if (event.type === "period_end" || event.type === "game_end") {
      setCamera("sideline");
      parkPlayers();
      const keeper = figures.get((event.offenseId === home.id ? home : away).players[0].id);
      holdBall(keeper);
      await animate(durationMs, (_u, elapsed) => startBreakMotion(elapsed / 1000));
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
    const thief = figures.get(event.stealerId) || (defense ? figures.get(defense.players[0].id) : null);
    const rebounder = figures.get(event.rebounderId);
    const shotSpot = { x: 0, z: sign * 28 };
    if (shooter) {
      const three = event.shotType === "three";
      shotSpot.x = (event.shotType === "dunk" || event.shotType === "layup" ? 1.5 : three ? 11 : 4) * (shooter.position.x >= 0 ? 1 : -1 || 1);
      if (Math.abs(shotSpot.x) < 0.2) shotSpot.x = three ? 10 : 3;
      shotSpot.z = sign * (three ? 23.5 : event.shotType === "mid" ? 28 : 35.5);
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
    if (passer) {
      setPose(passer, "dribble");
      dribbleOwner = passer.userData.player.id;
      ballMode = "dribble";
    }

    const rim = new THREE.Vector3(0, 10.05, sign * HOOP_Z);
    const miss = rim.clone().add(new THREE.Vector3(event.made ? 0 : 1.5, event.made ? 0 : -0.5, event.made ? 0 : sign * 0.7));
    const line = new THREE.Vector3(0, 3.4, sign * (BASELINE - 19));
    let phase = "";
    let phaseFrom = ball.position.clone();
    const needsPass = Boolean(passer && shooter && passer !== shooter && event.type !== "turnover");
    const flightSec = shotFlightSeconds(event);
    const finishSec = 0.85;
    const gatherSec = 0.4;
    const passSec = needsPass ? 0.48 : 0;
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
          const blocker = figures.get(event.blockerId);
          if (blocker) setPose(blocker, "shoot");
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

    const bringUp = (t) => {
      if (!passer || event.type === "freethrow") return;
      const span = Math.max(1.1, actionStart * 0.72);
      const u = Math.min(1, t / span);
      const sway = t < actionStart ? Math.sin(t * 1.35) * 0.7 : 0;
      passer.userData.tx = bringFrom.x + (shotSpot.x - bringFrom.x) * u + sway;
      passer.userData.tz = bringFrom.z + ((passer === shooter ? shotSpot.z : shotSpot.z - sign * 4) - bringFrom.z) * u;
      passer.userData.pose = "dribble";
    };

    // Absolute seconds keep the shot, pass, and rebound at NBA speed while the clock runs.
    await animate(durationMs, (_u, elapsed) => {
      const t = elapsed / 1000;
      if (event.highlight && t >= actionStart) setCamera("tight");
      if (t < actionStart) {
        enter("dribble");
        bringUp(t);
        for (const spot of [...offSpots, ...defSpots]) {
          const fig = figures.get(spot.id);
          if (!fig || fig === passer) continue;
          fig.userData.tx = spot.x + Math.sin(t * 0.9 + spot.x) * 1.15;
          fig.userData.tz = spot.z + Math.cos(t * 0.75 + spot.z) * 0.8;
          fig.userData.pose = "run";
        }
        return;
      }

      if (event.type === "turnover") {
        const stealAt = actionStart;
        const stealLen = Math.min(1.15, Math.max(0.45, liveWindow - actionStart));
        if (t < stealAt + stealLen) {
          enter("steal");
          const end = thief ? handPoint(thief, 3.2) : new THREE.Vector3(2, 2, sign * 20);
          lerpBall(phaseFrom, end, Math.min(1, (t - stealAt) / stealLen), 0.8);
        } else {
          holdBall(thief);
          if (thief) {
            thief.userData.tx = thief.position.x * 0.4;
            thief.userData.tz = -sign * 8;
          }
        }
        return;
      }

      if (event.type === "foul" || event.type === "freethrow") {
        const gatherAt = event.type === "freethrow" ? Math.min(2.4, totalSec * 0.38) : actionStart;
        const flightAt = gatherAt + 0.7;
        const flightDone = flightAt + 1.05;
        if (t < gatherAt) {
          enter("dribble");
          bringUp(t);
        } else if (t < flightAt) {
          enter("ftgather");
          lerpBall(phaseFrom, line, Math.min(1, (t - gatherAt) / 0.7), 0.3);
        } else if (event.type === "freethrow" && t < flightDone) {
          enter("ftflight");
          const target = event.made ? rim : rim.clone().add(new THREE.Vector3(1.3, -0.6, -sign * 0.4));
          lerpBall(phaseFrom, target, Math.min(1, (t - flightAt) / 1.05), 3.4);
        } else if (event.type === "freethrow" && event.made && t < flightDone + 0.55) {
          const drop = Math.min(1, (t - flightDone) / 0.45);
          ball.position.set(0, 10 - drop * 6.2, sign * HOOP_Z);
        } else if (event.type === "freethrow") {
          const last = event.attempt === event.fta;
          if (event.made && last) {
            sendUnit(defense, true, -sign, t);
            sendUnit(offense, false, -sign, t);
            holdBall(figures.get(defense.players[0].id));
          } else if (!event.made && last) {
            holdBall(rebounder || shooter);
          } else {
            holdBall(shooter);
          }
        } else {
          holdBall(shooter);
        }
        return;
      }

      const passAt = actionStart;
      const gatherAt = passAt + passLen;
      const flightAt = gatherAt + gatherLen;
      const finishAt = flightAt + flightLen;
      if (needsPass && t < gatherAt) {
        enter("pass");
        lerpBall(phaseFrom, handPoint(shooter, 4.2), Math.min(1, (t - passAt) / Math.max(0.08, passLen)), 1.4);
      } else if (t < flightAt) {
        enter("gather");
        const hold = handPoint(shooter, event.shotType === "dunk" ? 6.2 : 5.6);
        lerpBall(phaseFrom, hold, Math.min(1, (t - gatherAt) / Math.max(0.08, gatherLen)), 0.25);
      } else if (t < finishAt) {
        enter("flight");
        const shotU = Math.min(1, (t - flightAt) / Math.max(0.08, flightLen));
        lerpBall(phaseFrom, event.made ? rim : miss, shotU, event.shotType === "three" ? 6.4 : event.shotType === "dunk" ? 1.2 : 4.2);
        if (shooter && (event.shotType === "dunk" || event.shotType === "layup")) {
          shooter.userData.jump = Math.sin(shotU * Math.PI) * (event.shotType === "dunk" ? 1.7 : 0.8);
        }
      } else if (t < finishAt + finishLen) {
        enter("finish");
        if (shooter) shooter.userData.jump = 0;
        const endU = Math.min(1, (t - finishAt) / Math.max(0.08, finishLen));
        if (event.made) {
          ball.position.set(0, 10.05 - endU * 6.4, sign * HOOP_Z);
        } else {
          const end = rebounder ? handPoint(rebounder, 3.4) : new THREE.Vector3(2, 2.2, sign * 32);
          lerpBall(phaseFrom, end, endU, 1.6);
        }
      } else {
        // The whistle stops the clock, not the players. Keep the ball with someone and run the next action.
        setCamera("sideline");
        if (event.made || (!event.offensiveRebound && rebounder)) {
          const nextSign = event.made || !event.offensiveRebound ? -sign : sign;
          const nextOffense = event.made || !event.offensiveRebound ? defense : offense;
          const nextDefense = nextOffense === offense ? defense : offense;
          sendUnit(nextOffense, true, nextSign, t);
          sendUnit(nextDefense, false, nextSign, t);
          const carrier = event.made
            ? figures.get(defense.players[0].id)
            : rebounder;
          holdBall(carrier);
        } else {
          holdBall(rebounder || shooter);
          sendUnit(offense, true, sign, t);
          sendUnit(defense, false, sign, t);
        }
      }
    });

    for (const fig of figures.values()) fig.userData.jump = 0;
    if (!dribbleOwner) {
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

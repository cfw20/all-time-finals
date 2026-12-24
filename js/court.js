import * as THREE from "three";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";

const COURT_L = 94;
const COURT_W = 50;
const HOOP_Z = 41.75;

function woodTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#e0b56e";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 48; i++) {
    g.fillStyle = i % 2 ? "rgba(120, 70, 28, 0.10)" : "rgba(255, 220, 160, 0.08)";
    g.fillRect(0, i * 11, 512, 11);
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(80, 40, 10, ${Math.random() * 0.05})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 8);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function jerseyTexture(color, number, ink) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = color;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = ink;
  g.font = "bold 72px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(String(number), 64, 70);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePlayer(team, player) {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xc68642, roughness: 0.55 });
  const jersey = new THREE.MeshStandardMaterial({
    map: jerseyTexture(team.colors.primary, player.num, team.colors.ink),
    roughness: 0.45,
  });
  const shorts = new THREE.MeshStandardMaterial({ color: team.colors.secondary, roughness: 0.5 });
  const shoe = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 });

  const h = player.height;
  const scale = (h / 1.98) * 1.55;

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.38 * scale, 0.7 * scale, 4, 10), jersey);
  torso.position.y = 1.35 * scale;
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22 * scale, 16, 16), skin);
  head.position.y = 2.05 * scale;
  head.castShadow = true;

  const shortsMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.34 * scale, 0.3 * scale, 0.38 * scale, 10), shorts);
  shortsMesh.position.y = 0.92 * scale;

  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11 * scale, 0.55 * scale, 3, 8), skin);
  const legR = legL.clone();
  legL.position.set(-0.14 * scale, 0.48 * scale, 0);
  legR.position.set(0.14 * scale, 0.48 * scale, 0);

  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.18 * scale, 0.1 * scale, 0.34 * scale), shoe);
  const shoeR = shoeL.clone();
  shoeL.position.set(-0.14 * scale, 0.08 * scale, 0.04);
  shoeR.position.set(0.14 * scale, 0.08 * scale, 0.04);

  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.08 * scale, 0.5 * scale, 3, 8), skin);
  const armR = armL.clone();
  armL.position.set(-0.48 * scale, 1.4 * scale, 0);
  armR.position.set(0.48 * scale, 1.4 * scale, 0);
  armL.rotation.z = 0.25;
  armR.rotation.z = -0.25;

  group.add(torso, head, shortsMesh, legL, legR, shoeL, shoeR, armL, armR);

  const labelEl = document.createElement("div");
  labelEl.className = "player-label";
  labelEl.textContent = `${player.short}  ${player.num}`;
  const label = new CSS2DObject(labelEl);
  label.position.set(0, 2.45 * scale, 0);
  group.add(label);

  group.userData = { player, team, labelEl, arms: [armL, armR], scale };
  return group;
}

function hoop(zSign, color) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 8, 10),
    new THREE.MeshStandardMaterial({ color: 0x22262e, metalness: 0.4, roughness: 0.4 })
  );
  pole.position.set(0, 4, zSign * (HOOP_Z + 4.2));
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(6, 3.5, 0.18),
    new THREE.MeshPhysicalMaterial({ color: 0xdfe7f2, transparent: true, opacity: 0.55, roughness: 0.1 })
  );
  board.position.set(0, 10.2, zSign * (HOOP_Z + 1.2));
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.06, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xff6a1a, metalness: 0.5, roughness: 0.3 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 10, zSign * HOOP_Z);
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 3.6, 0.3),
    new THREE.MeshStandardMaterial({ color })
  );
  pad.position.set(0, 10.2, zSign * (HOOP_Z + 1.4));
  g.add(pole, pad, board, rim);
  g.userData.rim = rim;
  return g;
}

function lineRect(w, d, color = 0xf4efe4) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 })
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function settleLabels(labelRoot) {
  const root = labelRoot.getBoundingClientRect();
  if (!root.width || !root.height) return;
  const banner = labelRoot.parentElement?.querySelector(".highlight-banner.show");
  const reservedBottom = banner ? Math.min(banner.getBoundingClientRect().height + 12, root.height * 0.32) : 0;
  const pad = 4;
  const items = [...labelRoot.querySelectorAll(".player-label")]
    .filter((el) => el.style.display !== "none")
    .map((el) => {
      const match = el.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/);
      return {
        el,
        x: match ? Number(match[1]) : root.width / 2,
        y: match ? Number(match[2]) : root.height / 2,
        w: el.offsetWidth,
        h: el.offsetHeight,
      };
    });

  const clamp = (item) => {
    item.x = Math.min(root.width - pad - item.w / 2, Math.max(pad + item.w / 2, item.x));
    item.y = Math.min(root.height - reservedBottom - pad - item.h / 2, Math.max(pad + item.h / 2, item.y));
  };
  const overlaps = (a, b) =>
    Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 3 &&
    Math.abs(a.y - b.y) < (a.h + b.h) / 2 + 2;

  for (const item of items) clamp(item);
  for (let pass = 0; pass < 14; pass++) {
    let moved = false;
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        if (!overlaps(a, b)) continue;
        const gapX = (a.w + b.w) / 2 + 4 - Math.abs(a.x - b.x);
        const gapY = (a.h + b.h) / 2 + 3 - Math.abs(a.y - b.y);
        const dirY = a.y <= b.y ? -1 : 1;
        a.y += dirY * (gapY / 2);
        b.y -= dirY * (gapY / 2);
        clamp(a);
        clamp(b);
        if (overlaps(a, b)) {
          const dirX = a.x <= b.x ? -1 : 1;
          a.x += dirX * (gapX / 2);
          b.x -= dirX * (gapX / 2);
          clamp(a);
          clamp(b);
        }
        moved = true;
      }
    }
    if (!moved) break;
  }

  for (const item of items) {
    item.el.style.transform = `translate(-50%, -50%) translate(${item.x}px, ${item.y}px)`;
  }
}

export function createCourt(canvas, labelRoot) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.38;

  const labelRenderer = new CSS2DRenderer({ element: labelRoot });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9eb4cc);
  scene.fog = new THREE.Fog(0xb7c8da, 110, 220);

  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 400);
  camera.position.set(0, 46, 78);
  camera.lookAt(0, 2, 0);

  scene.add(new THREE.HemisphereLight(0xf4f7ff, 0xc4a574, 1.15));
  const key = new THREE.SpotLight(0xfff6e4, 260, 190, 0.62, 0.35, 1.1);
  key.position.set(0, 52, 10);
  key.castShadow = true;
  scene.add(key);
  const rimL = new THREE.SpotLight(0xfff1d2, 140, 150, 0.75, 0.4, 1);
  rimL.position.set(-30, 30, 20);
  scene.add(rimL);
  const rimR = rimL.clone();
  rimR.position.set(30, 30, -20);
  scene.add(rimR);
  const fill = new THREE.PointLight(0xffffff, 55, 120);
  fill.position.set(0, 22, 0);
  scene.add(fill);
  scene.add(new THREE.AmbientLight(0xffffff, 0.42));

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(COURT_W + 16, COURT_L + 18),
    new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.62, metalness: 0.04 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(COURT_W + 28, COURT_L + 30),
    new THREE.MeshStandardMaterial({ color: 0x8aa0b8, roughness: 0.85 })
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.02;
  scene.add(apron);

  // Court lines
  const outline = lineRect(COURT_W, 0.18);
  const outline2 = lineRect(COURT_W, 0.18);
  outline.position.set(0, 0.02, COURT_L / 2);
  outline2.position.set(0, 0.02, -COURT_L / 2);
  const sideA = lineRect(0.18, COURT_L);
  const sideB = lineRect(0.18, COURT_L);
  sideA.position.set(COURT_W / 2, 0.02, 0);
  sideB.position.set(-COURT_W / 2, 0.02, 0);
  const mid = lineRect(COURT_W, 0.16);
  mid.position.y = 0.02;
  scene.add(outline, outline2, sideA, sideB, mid);

  const circle = new THREE.Mesh(
    new THREE.RingGeometry(5.8, 6.05, 48),
    new THREE.MeshBasicMaterial({ color: 0xf4efe4, side: THREE.DoubleSide })
  );
  circle.rotation.x = -Math.PI / 2;
  circle.position.y = 0.025;
  scene.add(circle);

  function paintKey(zSign, color) {
    const keyPaint = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 19),
      new THREE.MeshStandardMaterial({ color, roughness: 0.55 })
    );
    keyPaint.rotation.x = -Math.PI / 2;
    keyPaint.position.set(0, 0.015, zSign * (COURT_L / 2 - 9.5));
    scene.add(keyPaint);
    const ft = new THREE.Mesh(
      new THREE.RingGeometry(5.8, 6.05, 40, 1, 0, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xf4efe4, side: THREE.DoubleSide })
    );
    ft.rotation.x = -Math.PI / 2;
    ft.rotation.z = zSign > 0 ? Math.PI : 0;
    ft.position.set(0, 0.03, zSign * (COURT_L / 2 - 19));
    scene.add(ft);
  }
  paintKey(1, 0x6e1b28);
  paintKey(-1, 0x145555);

  // Simple stands
  const standMat = new THREE.MeshStandardMaterial({ color: 0x6d829c, roughness: 0.8 });
  for (const [x, z, w, d] of [
    [0, 62, 90, 10],
    [0, -62, 90, 10],
    [42, 0, 10, 110],
    [-42, 0, 10, 110],
  ]) {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(w, 10, d), standMat);
    stand.position.set(x, 4, z);
    scene.add(stand);
  }
  const crowdGeo = new THREE.SphereGeometry(0.28, 6, 6);
  const crowdMat = [0xc8102e, 0x1f8a8a, 0xe4c36a, 0xf4f1ea, 0x4d627c].map(
    (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.7 })
  );
  for (let i = 0; i < 220; i++) {
    const m = new THREE.Mesh(crowdGeo, crowdMat[i % crowdMat.length]);
    const side = i % 4;
    if (side === 0) m.position.set((Math.random() - 0.5) * 80, 9.2, 58 + Math.random() * 6);
    if (side === 1) m.position.set((Math.random() - 0.5) * 80, 9.2, -58 - Math.random() * 6);
    if (side === 2) m.position.set(38 + Math.random() * 6, 9.2, (Math.random() - 0.5) * 100);
    if (side === 3) m.position.set(-38 - Math.random() * 6, 9.2, (Math.random() - 0.5) * 100);
    scene.add(m);
  }

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0xd4651a, roughness: 0.45 })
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
  let cameraMode = "sideline";
  let focus = new THREE.Vector3(0, 3, 0);
  const clock = new THREE.Clock();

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
    hoopPos = hoop(1, homeTeam.colors.primary);
    hoopNeg = hoop(-1, awayTeam.colors.primary);
    scene.add(hoopPos, hoopNeg);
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

  function teamOf(playerId) {
    if (home.players.some((p) => p.id === playerId)) return home;
    return away;
  }

  function attackSign(event) {
    return event.attackPositiveZ ? 1 : -1;
  }

  function spots(team, offense, sign) {
    const baseZ = offense ? sign * 22 : sign * 28;
    const layout = [
      [0, baseZ + (offense ? 8 : 4) * -sign],
      [-12, baseZ],
      [12, baseZ],
      [-8, baseZ - 8 * sign],
      [8, baseZ - 8 * sign],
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
    }
  }

  function setCamera(mode, target) {
    cameraMode = mode;
    if (target) focus.copy(target);
  }

  function applyCamera(dt) {
    const desired = new THREE.Vector3();
    const look = new THREE.Vector3(0, 2, 0);
    const portrait = camera.aspect < 0.85;
    if (cameraMode === "baseline") {
      const side = focus.z >= 0 ? 1 : -1;
      desired.set(portrait ? 0 : 16, portrait ? 22 : 16, side * (portrait ? 70 : 62));
      look.set(0, 4, side * 28);
    } else if (cameraMode === "tight") {
      const side = focus.z >= 0 ? 1 : -1;
      desired.set(focus.x * 0.35 + (portrait ? 0 : 18), portrait ? 20 : 14, side * (portrait ? 64 : 52));
      look.set(focus.x * 0.4, 5, side * 30);
    } else if (cameraMode === "overhead") {
      desired.set(0, portrait ? 92 : 78, 0.1);
      look.set(0, 0, 0);
    } else if (portrait) {
      desired.set(ball.position.x * 0.2, 34, ball.position.z + 46);
      look.set(ball.position.x * 0.3, 3, ball.position.z);
    } else {
      desired.set(ball.position.x + 48, 26, ball.position.z + 10);
      look.set(ball.position.x * 0.25, 3, ball.position.z);
    }
    camera.position.lerp(desired, 1 - Math.pow(0.0008, dt));
    camera.lookAt(look);
  }

  function resize() {
    const parent = canvas.parentElement;
    const w = parent.clientWidth || 640;
    const h = parent.clientHeight || 420;
    renderer.setSize(w, h, false);
    labelRenderer.setSize(w, h);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }

  function tick() {
    if (!running) return;
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    for (const fig of figures.values()) {
      const tx = fig.userData.tx ?? fig.position.x;
      const tz = fig.userData.tz ?? fig.position.z;
      fig.position.x += (tx - fig.position.x) * Math.min(1, dt * 4.5);
      fig.position.z += (tz - fig.position.z) * Math.min(1, dt * 4.5);
      fig.position.y = Math.abs(Math.sin(t * 6 + fig.position.x)) * 0.04;
      fig.lookAt(ball.position.x, fig.position.y, ball.position.z);
    }
    ball.rotation.x += dt * 4;
    ball.rotation.y += dt * 2;
    applyCamera(dt);
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
    settleLabels(labelRoot);
  }

  function lerpBall(from, to, u, arc = 0) {
    ball.position.lerpVectors(from, to, u);
    ball.position.y = from.y + (to.y - from.y) * u + Math.sin(Math.PI * u) * arc;
  }

  async function animate(duration, fn) {
    const start = performance.now();
    return new Promise((resolve) => {
      const step = (now) => {
        const u = Math.min(1, (now - start) / Math.max(16, duration));
        fn(u);
        if (u < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  async function playEvent(event, durationMs) {
    if (!home || !event) return;
    const offense = event.offenseId === home.id ? home : away;
    const defense = offense === home ? away : home;
    const sign = event.type === "tip" || event.type === "period" || event.type === "period_end" || event.type === "game_end"
      ? 1
      : attackSign(event);

    if (event.type === "tip" || event.type === "period") {
      setCamera("overhead");
      parkPlayers();
      ball.position.set(0, 4, 0);
      await animate(durationMs, (u) => {
        ball.position.y = 4 + Math.sin(u * Math.PI) * 8;
      });
      setCamera("sideline");
      return;
    }

    if (event.type === "period_end" || event.type === "game_end") {
      setCamera("sideline");
      parkPlayers();
      await animate(durationMs, () => {});
      return;
    }

    const offSpots = spots(offense, true, sign);
    const defSpots = spots(defense, false, sign);
    for (const s of [...offSpots, ...defSpots]) {
      const fig = figures.get(s.id);
      if (fig) {
        fig.userData.tx = s.x;
        fig.userData.tz = s.z;
      }
    }

    const shooter = figures.get(event.shooterId);
    const passer = figures.get(event.passerId) || shooter;
    if (shooter) {
      shooter.userData.tx = sign * 2 + (event.shotType === "three" ? 10 : 3);
      shooter.userData.tz = sign * (event.shotType === "three" ? 24 : event.shotType === "mid" ? 28 : 34);
    }

    setCamera(event.highlight ? "tight" : event.shotType === "dunk" ? "baseline" : "sideline", shooter ? shooter.position : new THREE.Vector3());

    const startBall = ball.position.clone();
    const passTarget = passer ? passer.position.clone().setY(2.2) : startBall;
    await animate(durationMs * 0.28, (u) => lerpBall(startBall, passTarget, u, 1.2));

    if (event.type === "turnover") {
      const thief = figures.get(event.stealerId) || figures.get(defense.players[0].id);
      const end = thief.position.clone().setY(2);
      await animate(durationMs * 0.5, (u) => lerpBall(passTarget, end, u, 0.6));
      setCamera("sideline");
      return;
    }

    if (event.type === "foul" || event.type === "freethrow") {
      const line = new THREE.Vector3(0, 2.1, sign * (COURT_L / 2 - 19));
      if (shooter) {
        shooter.userData.tx = 0;
        shooter.userData.tz = sign * (COURT_L / 2 - 20);
      }
      await animate(durationMs * 0.35, (u) => lerpBall(ball.position.clone(), line, u, 0.2));
      if (event.type === "freethrow") {
        const rim = new THREE.Vector3(0, 10, sign * HOOP_Z);
        const from = ball.position.clone();
        await animate(durationMs * 0.45, (u) => lerpBall(from, event.made ? rim : rim.clone().add(new THREE.Vector3(1.4, -1, 0)), u, 3.2));
      }
      setCamera("sideline");
      return;
    }

    // shot
    if (shooter) {
      const hold = shooter.position.clone().setY(2.4);
      await animate(durationMs * 0.18, (u) => lerpBall(ball.position.clone(), hold, u, 0.3));
      shooter.userData.arms[1].rotation.x = -1.1;
    }
    const rim = new THREE.Vector3(0, 10.1, sign * HOOP_Z);
    const from = ball.position.clone();
    const miss = rim.clone().add(new THREE.Vector3(event.made ? 0 : 1.6, event.made ? 0 : -0.4, event.made ? 0 : 0.8));
    await animate(durationMs * 0.38, (u) => {
      lerpBall(from, event.made ? rim : miss, u, event.shotType === "three" ? 7 : 4.5);
      if (shooter && event.shotType === "dunk") shooter.position.y = Math.sin(u * Math.PI) * 1.4;
    });
    if (shooter) shooter.userData.arms[1].rotation.x = 0;

    if (event.made) {
      await animate(durationMs * 0.12, (u) => {
        ball.position.set(0, 10.1 - u * 2.2, sign * HOOP_Z);
      });
    } else {
      const reb = figures.get(event.rebounderId);
      const end = reb ? reb.position.clone().setY(2.1) : new THREE.Vector3(2, 2, sign * 30);
      if (reb) {
        reb.userData.tx = end.x;
        reb.userData.tz = sign * 32;
      }
      const bounce = ball.position.clone();
      await animate(durationMs * 0.16, (u) => lerpBall(bounce, end, u, 1.5));
    }
    setCamera("sideline");
  }

  resize();
  tick();

  return {
    setMatchup,
    playEvent,
    setCamera,
    resize,
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      renderer.dispose();
    },
  };
}

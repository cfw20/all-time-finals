import { LEAGUE, TEAMS, DEMO_MATCHUP, teamById } from "./data.js";
import { simulateGame, formatClock, periodLabel } from "./engine.js";
import { watchSeconds } from "./playback.js";
import { resolveHomeAway, seriesMvp, HOME_PATTERN } from "./series.js";
import { hashSeed } from "./rng.js";
import { crestSvg, trophySvg } from "./logos.js";
import { createCourt } from "./court.js";

const screens = {
  intro: document.getElementById("screenIntro"),
  pregame: document.getElementById("screenPregame"),
  live: document.getElementById("screenLive"),
  result: document.getElementById("screenResult"),
  hub: document.getElementById("screenHub"),
  finale: document.getElementById("screenFinale"),
};

const state = {
  seed: 20261224,
  screen: "intro",
  series: null,
  gameIndex: 0,
  eventIndex: 0,
  playing: false,
  paused: true,
  speed: 1,
  court: null,
  liveBox: null,
  score: { home: 0, away: 0 },
  clock: 720,
  shotClock: 24,
  period: 1,
  review: null,
  cameraOption: "b",
  pendingGame: null,
};

function higher() { return teamById(DEMO_MATCHUP.higherSeedId); }
function lower() { return teamById(DEMO_MATCHUP.lowerSeedId); }

function show(name) {
  state.screen = name;
  for (const [key, el] of Object.entries(screens)) el.classList.toggle("active", key === name);
  document.getElementById("mastMeta").textContent =
    name === "live" ? `Game ${state.gameIndex + 1} · Live`
      : name === "result" ? `Game ${state.gameIndex + 1} · Final`
        : "Best of seven · 2-2-1-1-1";
  window.scrollTo(0, 0);
  if (name === "live") {
    requestAnimationFrame(() => state.court?.resize());
  }
}

function lineupHtml(team, right = false) {
  return `<ol class="lineup">${team.players.map((p) => right
    ? `<li><span class="pos">${p.pos}</span><span>${p.name}</span><span class="num">${p.num}</span></li>`
    : `<li><span class="num">${p.num}</span><span>${p.name}</span><span class="pos">${p.pos}</span></li>`
  ).join("")}</ol>`;
}

function sideCard(team, right = false) {
  return `
    <article class="side-card ${right ? "right" : ""}" style="--team:${team.colors.primary}">
      <div class="side-head">
        ${crestSvg(team, 78)}
        <div>
          <div class="era">${team.era} · ${team.seed} seed</div>
          <h2>${team.name}</h2>
        </div>
      </div>
      ${lineupHtml(team, right)}
    </article>`;
}

function renderIntro() {
  const a = higher();
  const b = lower();
  screens.intro.innerHTML = `
    <div class="hero">
      <div class="kicker">${LEAGUE.seriesName} · Opening night</div>
      <h2 class="hero-title">The Finals<span>Jordan Era vs LeBron Era</span></h2>
      <div class="match-card">
        ${sideCard(a)}
        <div class="versus"><div class="versus-badge">VS</div></div>
        ${sideCard(b, true)}
      </div>
      <p class="pattern">Home court 2-2-1-1-1 · Games 1, 2, 5, 7 at ${a.name} · Games 3, 4, 6 at ${b.name}</p>
      <div class="cta-row">
        <button class="btn-gold" id="btnEnter" type="button">Enter the Finals</button>
      </div>
    </div>`;
  document.getElementById("btnEnter").onclick = () => {
    startSeries();
    renderPregame();
  };
}

function startSeries() {
  state.series = {
    seed: state.seed,
    higherSeedId: DEMO_MATCHUP.higherSeedId,
    lowerSeedId: DEMO_MATCHUP.lowerSeedId,
    wins: { crown: 0, solstice: 0 },
    games: [],
    championId: null,
  };
  state.gameIndex = 0;
}

function currentGameNumber() {
  return state.gameIndex + 1;
}

function prepareGame() {
  const n = currentGameNumber();
  const { home, away } = resolveHomeAway(n, higher(), lower());
  const seed = hashSeed(`${state.seed}:g${n}:${home.id}:${away.id}`);
  const game = simulateGame({ home, away, seed, gameNumber: n });
  state.series.games[state.gameIndex] = game;
  state.eventIndex = 0;
  state.score = { home: 0, away: 0 };
  state.clock = 720;
  state.shotClock = 24;
  state.period = 1;
  state.liveBox = emptyLiveBox(game);
  return game;
}

function emptyLiveBox(game) {
  const box = { home: {}, away: {} };
  for (const side of ["home", "away"]) {
    for (const p of game[side].players) box[side][p.id] = { name: p.short, pts: 0, reb: 0, ast: 0 };
  }
  return box;
}

function renderPregame() {
  const n = currentGameNumber();
  const { home, away } = resolveHomeAway(n, higher(), lower());
  const series = state.series;
  screens.pregame.innerHTML = `
    <div class="hero">
      <div class="kicker">${LEAGUE.name} · Game ${n}</div>
      <h2 class="hero-title">Game ${n}<span>${home.name} home floor</span></h2>
      <div class="choice-row">
        <button class="choice-card" id="btnWatch" type="button">
          <strong>Watch full game</strong>
          <span>The whole game plays out possession by possession. Pause or change speed. There is no skip ahead.</span>
        </button>
        <button class="choice-card skip" id="btnSkipGame" type="button">
          <strong>Skip entire game</strong>
          <span>Simulate Game ${n} instantly, then show the final score and box score.</span>
        </button>
      </div>
      <p class="pattern">Series ${higher().short} ${series.wins[higher().id]} · ${lower().short} ${series.wins[lower().id]} · ${home.short} hosts</p>
      <div class="match-card">
        ${sideCard(home)}
        <div class="versus"><div class="versus-badge">${series.wins[higher().id]}-${series.wins[lower().id]}</div></div>
        ${sideCard(away, true)}
      </div>
    </div>`;
  show("pregame");
  document.getElementById("btnWatch").onclick = () => beginLive();
  document.getElementById("btnSkipGame").onclick = () => skipEntireGame();
}

function ensureCourt() {
  if (state.court) return;
  try {
    state.court = createCourt(document.getElementById("court"), document.getElementById("labels"), { camera: state.cameraOption });
    state.court.setPaused?.(() => state.paused);
    state.court.setSpeed?.(() => state.speed);
  } catch (err) {
    console.warn("3D court unavailable, using the broadcast fallback.", err);
    state.court = createFallbackCourt(document.getElementById("court"));
  }
  window.addEventListener("resize", () => state.court?.resize());
}

function createFallbackCourt(canvas) {
  const ctx = canvas.getContext("2d");
  let home = null;
  let away = null;
  function resize() {
    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth || 640;
    canvas.height = parent.clientHeight || 420;
    draw();
  }
  function draw(event) {
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#9eb4cc";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#d7a86a";
    ctx.fillRect(w * 0.08, h * 0.12, w * 0.84, h * 0.76);
    ctx.strokeStyle = "#f4efe4";
    ctx.strokeRect(w * 0.08, h * 0.12, w * 0.84, h * 0.76);
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 28, 0, Math.PI * 2);
    ctx.stroke();
    if (home && away) {
      home.players.forEach((p, i) => {
        ctx.fillStyle = home.colors.primary;
        ctx.beginPath();
        ctx.arc(w * 0.28, h * (0.25 + i * 0.12), 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#141820";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText(p.short, w * 0.28 + 16, h * (0.25 + i * 0.12) + 4);
      });
      away.players.forEach((p, i) => {
        ctx.fillStyle = away.colors.primary;
        ctx.beginPath();
        ctx.arc(w * 0.68, h * (0.25 + i * 0.12), 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#141820";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText(p.short, w * 0.68 + 16, h * (0.25 + i * 0.12) + 4);
      });
    }
    if (event?.shooterName) {
      ctx.fillStyle = "#e4c36a";
      ctx.font = "20px sans-serif";
      ctx.fillText(event.shooterName, w * 0.42, h * 0.5);
    }
  }
  resize();
  return {
    setMatchup(h, a) { home = h; away = a; draw(); },
    async playEvent(event) { draw(event); },
    setCamera() {},
    setCameraOption() {},
    setPaused() {},
    setSpeed() {},
    resize,
    dispose() {},
  };
}

function skipEntireGame() {
  const game = prepareGame();
  state.pendingGame = game;
  renderResult(game, { skipped: true });
}

function beginLive() {
  const game = state.series.games[state.gameIndex] || prepareGame();
  state.pendingGame = game;
  ensureCourt();
  state.court.setCameraOption?.(state.cameraOption);
  state.court.setMatchup(game.home, game.away);
  state.paused = false;
  state.playing = true;
  show("live");
  renderScoreboard(game);
  document.getElementById("pbp").innerHTML = "";
  renderLiveBox(game);
  loopPlayback(game);
}

function renderScoreboard(game) {
  const home = game.home;
  const away = game.away;
  const series = state.series;
  document.getElementById("scoreboard").innerHTML = `
    <div class="sb-top">
      <div class="sb-team">
        ${crestSvg(home, 52)}
        <div>
          <small>${home.era} · Home</small>
          <h3><span class="full-name">${home.name}</span><span class="short-name">${home.short}</span></h3>
        </div>
        <div class="sb-score" id="scoreHome">${state.score.home}</div>
      </div>
      <div class="sb-mid">
        <div class="period-pill" id="periodLabel">${periodLabel(state.period)}</div>
        <div class="game-clock" id="gameClock">${formatClock(state.clock)}</div>
        <div class="shot-clock" id="shotClock">${Math.ceil(state.shotClock)}</div>
        <div class="series-pill">Series ${series.wins[higher().id]}–${series.wins[lower().id]}</div>
      </div>
      <div class="sb-team away">
        <div class="sb-score" id="scoreAway">${state.score.away}</div>
        <div>
          <small>${away.era} · Away</small>
          <h3><span class="full-name">${away.name}</span><span class="short-name">${away.short}</span></h3>
        </div>
        ${crestSvg(away, 52)}
      </div>
    </div>
    <div class="sb-bottom">
      <span class="home-tag">${home.short} home</span>
      <span>Game ${game.gameNumber} · ${LEAGUE.trophy}</span>
      <span>${away.short} road</span>
    </div>`;
}

function updateScoreboard() {
  const sh = document.getElementById("scoreHome");
  if (!sh) return;
  sh.textContent = state.score.home;
  document.getElementById("scoreAway").textContent = state.score.away;
  document.getElementById("gameClock").textContent = formatClock(state.clock);
  document.getElementById("periodLabel").textContent = periodLabel(state.period);
  const sc = document.getElementById("shotClock");
  sc.textContent = Math.max(0, Math.ceil(state.shotClock));
  sc.classList.toggle("hot", state.shotClock <= 5);
}

function pushPbp(event) {
  const root = document.getElementById("pbp");
  const line = document.createElement("div");
  const scored = (event.points || 0) > 0 || (event.type === "freethrow" && event.made);
  line.className = `pbp-line${scored ? " score" : ""}`;
  line.innerHTML = `<span class="meta">${periodLabel(event.period)} · ${formatClock(event.clock)}</span>${event.text}`;
  root.prepend(line);
}

function applyEventStats(game, event) {
  const side = event.offenseId === game.homeId ? "home" : "away";
  const def = side === "home" ? "away" : "home";
  if (event.type === "shot" && event.made) {
    state.liveBox[side][event.shooterId].pts += event.points;
    if (event.assist) state.liveBox[side][event.passerId].ast += 1;
  }
  if (event.type === "shot" && !event.made && event.rebounderId) {
    const rebSide = event.offensiveRebound ? side : def;
    state.liveBox[rebSide][event.rebounderId].reb += 1;
  }
  if (event.type === "freethrow" && event.made) state.liveBox[side][event.shooterId].pts += 1;
  if (event.type === "freethrow" && !event.made && event.rebounderId) {
    const rebSide = event.offensiveRebound ? side : def;
    state.liveBox[rebSide][event.rebounderId].reb += 1;
  }
  if (event.type === "turnover" && event.steal) state.liveBox[def][event.stealerId] && (state.liveBox[def][event.stealerId].reb += 0);
  state.score.home = event.scoreHome;
  state.score.away = event.scoreAway;
  state.clock = event.clock;
  state.shotClock = event.shotClockStart ?? event.shotClock ?? 0;
  state.period = event.period;
}

function renderLiveBox(game) {
  const rows = (side) => game[side].players.map((p) => {
    const line = state.liveBox[side][p.id];
    return `<tr><td>${p.short}</td><td>${line.pts}</td><td>${line.reb}</td><td>${line.ast}</td></tr>`;
  }).join("");
  document.getElementById("liveBox").innerHTML = `
    <div class="live-box-grid">
      <table class="mini-box"><thead><tr><th>${game.home.abbr}</th><th>PTS</th><th>REB</th><th>AST</th></tr></thead><tbody>${rows("home")}</tbody></table>
      <table class="mini-box"><thead><tr><th>${game.away.abbr}</th><th>PTS</th><th>REB</th><th>AST</th></tr></thead><tbody>${rows("away")}</tbody></table>
    </div>`;
}

function showHighlight(game, event) {
  const banner = document.getElementById("highlightBanner");
  if (!event.highlight) {
    banner.classList.remove("show");
    return;
  }
  const team = event.offenseId === game.homeId ? game.home : game.away;
  banner.classList.toggle("sol", team.id === "solstice");
  banner.classList.add("show");
  const labels = {
    poster: "Poster dunk",
    "deep-three": "Deep three",
    "and-one": "And-one",
    buzzer: "Buzzer",
    "lead-change": "Lead change",
    block: "Rejection",
  };
  document.getElementById("highlightTag").textContent = `${team.short} highlight`;
  document.getElementById("highlightText").textContent = `${event.shooterName || ""} · ${labels[event.highlight] || "Key play"}`;
}

function waitFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

async function hold(ms) {
  const start = performance.now();
  let elapsed = 0;
  let last = start;
  while (elapsed < ms) {
    await waitFrame();
    const now = performance.now();
    if (!state.paused) elapsed += (now - last) * state.speed;
    last = now;
    if (state.screen !== "live") return;
  }
}

async function playTimed(durationMs, onTick) {
  let elapsed = 0;
  let last = performance.now();
  while (elapsed < durationMs && state.screen === "live") {
    await waitFrame();
    const now = performance.now();
    if (!state.paused) elapsed += (now - last) * state.speed;
    last = now;
    onTick?.(Math.min(durationMs, elapsed));
  }
}

async function loopPlayback(game) {
  while (state.eventIndex < game.events.length && state.screen === "live") {
    if (state.paused) {
      await waitFrame();
      continue;
    }
    const event = game.events[state.eventIndex];
    const nextEvent = game.events[state.eventIndex + 1] || null;
    const plan = watchSeconds(event, nextEvent);
    const duration = Math.max(400, plan.total * 1000);
    const liveMs = plan.live * 1000;
    const startClock = event.startClock ?? event.clock;
    const startShot = event.shotClockStart ?? event.shotClock ?? state.shotClock;
    // Keep the highlight banner off the long live dribble. Show it as the shot goes up.
    const bannerAt = event.highlight ? Math.max(0, liveMs - 2400) : Infinity;
    showHighlight(game, { highlight: null });
    state.clock = startClock;
    if (event.startClock != null) state.shotClock = startShot;
    updateScoreboard();
    const anim = state.court.playEvent(event, duration, { liveMs });
    const tickClock = playTimed(duration, (elapsed) => {
      if (liveMs > 0) {
        const liveElapsed = Math.min(liveMs, elapsed) / 1000;
        state.clock = Math.max(event.clock, startClock - liveElapsed);
        state.shotClock = Math.max(0, startShot - liveElapsed);
      } else {
        state.clock = event.clock;
        if (event.type === "freethrow") state.shotClock = 0;
      }
      if (event.highlight && elapsed >= bannerAt) showHighlight(game, event);
      updateScoreboard();
    });
    await Promise.all([anim, tickClock]);
    applyEventStats(game, event);
    updateScoreboard();
    pushPbp(event);
    renderLiveBox(game);
    state.eventIndex += 1;
    if (event.highlight) showHighlight(game, { highlight: null });
  }
  if (state.screen === "live" && state.eventIndex >= game.events.length) {
    state.pendingGame = game;
    renderResult(game, { skipped: false });
  }
}

function finishGame(game) {
  state.playing = false;
  state.paused = true;
  state.series.games[state.gameIndex] = game;
  state.series.wins[game.winnerId] += 1;
  if (state.series.wins.crown === 4 || state.series.wins.solstice === 4) {
    state.series.championId = state.series.wins.crown === 4 ? "crown" : "solstice";
    state.series.mvp = seriesMvp(state.series);
    renderFinale();
  } else {
    renderHub();
  }
}

function boxTable(game, side) {
  const team = game[side];
  const box = game.box[side];
  const rows = team.players.map((p) => {
    const l = box.players[p.id];
    return `<tr><td>${p.name}</td><td>${l.min}</td><td>${l.pts}</td><td>${l.reb}</td><td>${l.ast}</td><td>${l.stl}</td><td>${l.blk}</td><td>${l.fgm}-${l.fga}</td><td>${l.tpm}-${l.tpa}</td><td>${l.ftm}-${l.fta}</td></tr>`;
  }).join("");
  const cards = team.players.map((p) => {
    const l = box.players[p.id];
    return `<article class="box-card">
      <h5>${p.name} <span>${p.num}</span></h5>
      <dl>
        <div><dt>MIN</dt><dd>${l.min}</dd></div>
        <div><dt>PTS</dt><dd>${l.pts}</dd></div>
        <div><dt>REB</dt><dd>${l.reb}</dd></div>
        <div><dt>AST</dt><dd>${l.ast}</dd></div>
        <div><dt>STL</dt><dd>${l.stl}</dd></div>
        <div><dt>BLK</dt><dd>${l.blk}</dd></div>
        <div><dt>FG</dt><dd>${l.fgm}-${l.fga}</dd></div>
        <div><dt>3P</dt><dd>${l.tpm}-${l.tpa}</dd></div>
        <div><dt>FT</dt><dd>${l.ftm}-${l.fta}</dd></div>
      </dl>
    </article>`;
  }).join("");
  return `<div class="panel box-wrap"><h4>${team.name} · ${box.pts}</h4>
    <div class="box-scroll"><table class="box"><thead><tr><th>Player</th><th>MIN</th><th>PTS</th><th>REB</th><th>AST</th><th>STL</th><th>BLK</th><th>FG</th><th>3P</th><th>FT</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="box-cards">${cards}</div></div>`;
}

function renderResult(game, { skipped = false } = {}) {
  const winner = teamById(game.winnerId);
  const winsAfter = { ...state.series.wins, [game.winnerId]: state.series.wins[game.winnerId] + 1 };
  const seriesOver = winsAfter.crown === 4 || winsAfter.solstice === 4;
  screens.result.innerHTML = `
    <div class="hub result-screen">
      <div class="kicker">${skipped ? "Skipped game" : "Final"} · Game ${game.gameNumber}</div>
      <h2 class="result-title">${game.home.short} ${game.scoreHome} · ${game.away.short} ${game.scoreAway}</h2>
      <p class="pattern">${winner.name} wins${game.overtime ? ` · ${game.overtime}OT` : ""} · ${game.home.name} home</p>
      <div class="series-hero">
        <div class="sb-team">${crestSvg(game.home, 64)}<div><small>${game.home.era} · Home</small><h3>${game.home.name}</h3></div></div>
        <div class="series-score">${game.scoreHome}–${game.scoreAway}</div>
        <div class="sb-team away">${crestSvg(game.away, 64)}<div><small>${game.away.era} · Away</small><h3>${game.away.name}</h3></div></div>
      </div>
      ${boxTable(game, "home")}
      ${boxTable(game, "away")}
      <div class="cta-row">
        <button class="btn-gold" id="btnResultContinue" type="button">${seriesOver ? "See the championship" : "Continue to series hub"}</button>
      </div>
    </div>`;
  show("result");
  document.getElementById("btnResultContinue").onclick = () => finishGame(game);
}

function renderHub() {
  const series = state.series;
  const last = series.games[series.games.length - 1];
  const next = series.games.length + 1;
  const cards = [];
  for (let n = 1; n <= 7; n++) {
    const g = series.games[n - 1];
    const host = resolveHomeAway(n, higher(), lower()).home;
    if (g) {
      cards.push(`<article class="game-card done"><div class="gn">Game ${n} · ${host.abbr} home</div><div class="gs">${g.scoreHome}–${g.scoreAway}</div><div>${g.home.abbr} vs ${g.away.abbr}</div><div>${teamById(g.winnerId).short} wins${g.overtime ? ` · ${g.overtime}OT` : ""}</div></article>`);
    } else if (n === next && !series.championId) {
      cards.push(`<article class="game-card next"><div class="gn">Game ${n} · next</div><div class="gs">${host.short} home</div></article>`);
    } else {
      cards.push(`<article class="game-card"><div class="gn">Game ${n}</div><div class="gs">—</div></article>`);
    }
  }
  screens.hub.innerHTML = `
    <div class="hub">
      <div class="kicker">Series hub</div>
      <div class="series-hero">
        <div class="sb-team">${crestSvg(higher(), 72)}<div><small>${higher().era}</small><h3>${higher().name}</h3></div></div>
        <div class="series-score">${series.wins.crown}–${series.wins.solstice}</div>
        <div class="sb-team away">${crestSvg(lower(), 72)}<div><small>${lower().era}</small><h3>${lower().name}</h3></div></div>
      </div>
      <div class="game-grid">${cards.join("")}</div>
      ${last ? boxTable(last, "home") + boxTable(last, "away") : ""}
      <div class="cta-row">
        <button class="btn-gold" id="btnNext" type="button">Pregame · Game ${next}</button>
      </div>
    </div>`;
  show("hub");
  document.getElementById("btnNext").onclick = () => {
    state.gameIndex = series.games.length;
    renderPregame();
  };
}

function renderFinale() {
  const series = state.series;
  const champ = teamById(series.championId);
  const mvp = series.mvp;
  const mvpTeam = teamById(mvp.teamId);
  screens.finale.innerHTML = `
    <canvas class="confetti" id="confetti"></canvas>
    <div class="finale">
      <div class="finale-hero">
        ${trophySvg()}
        <div class="kicker">${LEAGUE.trophy} champions</div>
        <h2>${champ.name}</h2>
        <p class="pattern">${champ.era} · ${higher().short} ${series.wins.crown}, ${lower().short} ${series.wins.solstice}</p>
      </div>
      <div class="mvp-card">
        ${crestSvg(mvpTeam, 84)}
        <div>
          <div class="era">Finals MVP</div>
          <h3>${mvp.name}</h3>
          <p>${mvp.ppg.toFixed(1)} PPG · ${mvp.rpg.toFixed(1)} RPG · ${mvp.apg.toFixed(1)} APG</p>
        </div>
      </div>
      <div class="game-grid">${series.games.map((g) => `<article class="game-card done"><div class="gn">Game ${g.gameNumber}</div><div class="gs">${g.scoreHome}–${g.scoreAway}</div><div>${teamById(g.winnerId).short}</div></article>`).join("")}</div>
      ${series.games.map((g) => boxTable(g, "home") + boxTable(g, "away")).join("")}
      <div class="cta-row"><button class="btn-gold" id="btnAgain" type="button">New series</button></div>
    </div>`;
  show("finale");
  runConfetti(champ.colors.primary);
  document.getElementById("btnAgain").onclick = () => {
    state.seed = (state.seed + 97) >>> 0;
    renderIntro();
    show("intro");
  };
}

function runConfetti(color) {
  const canvas = document.getElementById("confetti");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  resize();
  const bits = Array.from({ length: 140 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height,
    r: 3 + Math.random() * 5,
    c: Math.random() > 0.5 ? color : "#e4c36a",
    v: 1.5 + Math.random() * 3,
  }));
  let frames = 0;
  const draw = () => {
    if (state.screen !== "finale" || frames++ > 420) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const b of bits) {
      b.y += b.v;
      b.x += Math.sin(b.y / 18);
      ctx.fillStyle = b.c;
      ctx.fillRect(b.x, b.y, b.r, b.r * 1.6);
    }
    requestAnimationFrame(draw);
  };
  draw();
}

function bindControls() {
  document.getElementById("btnPlay").onclick = () => { state.paused = false; };
  document.getElementById("btnPause").onclick = () => { state.paused = true; };
  document.querySelectorAll(".speed").forEach((btn) => {
    btn.onclick = () => {
      state.speed = Number(btn.dataset.speed);
      document.querySelectorAll(".speed").forEach((b) => b.classList.toggle("active", b === btn));
    };
  });
}

function jumpReview(mode) {
  state.review = mode;
  startSeries();
  if (mode === "intro") {
    renderIntro();
    show("intro");
    return;
  }
  if (mode === "pregame") {
    renderPregame();
    return;
  }
  const game = prepareGame();
  if (mode === "live" || mode === "highlight") {
    show("live");
    ensureCourt();
    state.court.resize();
    state.court.setCameraOption?.(state.cameraOption);
    state.court.setMatchup(game.home, game.away);
    renderScoreboard(game);
    // Advance the book to a mid-game or highlight moment for review stills.
    const target = mode === "highlight"
      ? game.events.findIndex((e) => e.highlight)
      : game.events.findIndex((e) => e.period === 2 && e.clock < 400);
    const stop = target >= 0 ? target : 8;
    for (let i = 0; i <= stop; i++) {
      applyEventStats(game, game.events[i]);
      pushPbp(game.events[i]);
    }
    state.eventIndex = stop + 1;
    updateScoreboard();
    renderLiveBox(game);
    const ev = game.events[stop];
    showHighlight(game, mode === "highlight" ? { ...ev, highlight: ev.highlight || "poster", shooterName: ev.shooterName || game.home.players[1].short } : ev);
    state.court.setCameraOption?.(state.cameraOption);
    state.court.playEvent(ev, 700).then(() => {
      state.court.setCamera(mode === "highlight" ? "tight" : "sideline", undefined);
    });
    state.paused = true;
    return;
  }
  if (mode === "hub") {
    state.series.wins[game.winnerId] += 1;
    state.series.games = [game];
    renderHub();
    return;
  }
  if (mode === "champion") {
    // Play the series out in the book, then show the celebration.
    state.series.games = [];
    state.series.wins = { crown: 0, solstice: 0 };
    for (let n = 1; n <= 7; n++) {
      if (state.series.wins.crown === 4 || state.series.wins.solstice === 4) break;
      state.gameIndex = n - 1;
      const g = prepareGame();
      state.series.wins[g.winnerId] += 1;
    }
    state.series.championId = state.series.wins.crown === 4 ? "crown" : "solstice";
    state.series.mvp = seriesMvp(state.series);
    renderFinale();
  }
}

function boot() {
  bindControls();
  renderIntro();
  show("intro");
  const params = new URLSearchParams(location.search);
  if (params.get("seed")) state.seed = Number(params.get("seed")) || state.seed;
  // Camera B is the raised courtside view for every watched game and highlight.
  state.cameraOption = "b";
  const review = params.get("review");
  if (review) jumpReview(review);
  window.FinalsReview = {
    state,
    jumpReview,
    setCameraOption() {
      state.cameraOption = "b";
      state.court?.setCameraOption?.("b");
    },
    ballInFrame() {
      return state.court?.ballInFrame?.() || null;
    },
    debugCamera() {
      return state.court?.debugCamera?.() || null;
    },
    HOME_PATTERN,
  };
}

boot();

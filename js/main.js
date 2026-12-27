import { LEAGUE, TEAMS, DEMO_MATCHUP, teamById } from "./data.js";
import { simulateGame, formatClock, periodLabel } from "./engine.js";
import { watchSeconds } from "./playback.js";
import { resolveHomeAway, seriesMvp, HOME_PATTERN } from "./series.js";
import { hashSeed } from "./rng.js";
import { crestSvg, trophySvg } from "./logos.js";
import { createCourt } from "./court.js";
import { createAnnouncer } from "./broadcast.js";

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
  commentary: "full",
};
const announcer = createAnnouncer();

function shownEvent(event) {
  // The call may name a pass only when that pass was shown on the floor.
  const shown = state.court?.shownAction?.();
  if (!event || !event.passerId || !event.shooterId || event.passerId === event.shooterId) return event;
  if (shown?.passShown && shown.passerId === event.passerId) return event;
  let text = String(event.text || "");
  if (event.passerName && event.shooterName) {
    text = text.replace(`${event.passerName} passes to ${event.shooterName}. `, "");
  }
  if (shown?.passShown && shown.passerName && shown.passerId !== event.passerId) {
    text = `${shown.passerName} passes to ${event.shooterName}. ${text}`;
    return { ...event, passerId: shown.passerId, passerName: shown.passerName, text };
  }
  return { ...event, passerId: event.shooterId, passerName: event.shooterName, text };
}

function callGame(game, event) {
  announcer.setMode(state.commentary);
  announcer.call(shownEvent(event), game);
}

function higher() { return teamById(DEMO_MATCHUP.higherSeedId); }
function lower() { return teamById(DEMO_MATCHUP.lowerSeedId); }

function namedScore(game, scoreHome = game.scoreHome, scoreAway = game.scoreAway) {
  const crown = game.homeId === "crown" ? scoreHome : scoreAway;
  const solstice = game.homeId === "solstice" ? scoreHome : scoreAway;
  return { crown, solstice, text: `Crown ${crown}, Solstice ${solstice}` };
}

function winnerOf(game) {
  // The winner is the team with the higher final score, even when that team is the road side.
  if (game.scoreHome === game.scoreAway) return teamById(game.winnerId) || game.home;
  return game.scoreHome > game.scoreAway ? game.home : game.away;
}

function show(name) {
  state.screen = name;
  for (const [key, el] of Object.entries(screens)) el.classList.toggle("active", key === name);
  document.getElementById("mastMeta").textContent =
    name === "live" ? `Game ${state.gameIndex + 1} · Live`
      : name === "result" ? `Game ${state.gameIndex + 1} · Final`
        : "Best of seven · 2-2-1-1-1";
  window.scrollTo(0, 0);
  state.court?.setLive?.(name === "live");
  if (name === "live") {
    requestAnimationFrame(() => state.court?.resize());
  }
}

function lineupHtml(team, right = false) {
  return `<ol class="lineup">${team.players.map((p) => {
    const role = p.starter ? p.pos : "BN";
    return right
      ? `<li class="${p.starter ? "" : "bench"}"><span class="pos">${role}</span><span>${p.name}</span><span class="num">${p.num}</span></li>`
      : `<li class="${p.starter ? "" : "bench"}"><span class="num">${p.num}</span><span>${p.name}</span><span class="pos">${role}</span></li>`;
  }).join("")}</ol>`;
}

function pct(made, att) {
  if (!att) return "—";
  return `${Math.round((made / att) * 100)}%`;
}

function trueShooting(line) {
  const denom = 2 * (line.fga + 0.44 * line.fta);
  if (!denom) return "—";
  return `${Math.round((line.pts / denom) * 100)}%`;
}

function plusMinus(value) {
  const n = value || 0;
  return n > 0 ? `+${n}` : `${n}`;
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
      <h2 class="hero-title">The Finals<span>1990s vs 2010s</span></h2>
      <section class="tutorial" aria-label="How to watch">
        <h3>How to watch</h3>
        <ol>
          <li>Press Enter the Finals to start the series.</li>
          <li>Before each game, watch the full game or skip the entire game.</li>
          <li>While watching, use Play and Pause. The game stays at real speed.</li>
          <li>The scoreboard shows the score, quarter, and clocks. Play-by-play lists each possession. The box score shows points, rebounds, assists, shooting, and plus/minus.</li>
        </ol>
      </section>
      <div class="cta-row">
        <button class="btn-gold" id="btnEnter" type="button">Enter the Finals</button>
      </div>
      <div class="match-card">
        ${sideCard(a)}
        <div class="versus"><div class="versus-badge">VS</div></div>
        ${sideCard(b, true)}
      </div>
      <p class="pattern">Home court 2-2-1-1-1 · Games 1, 2, 5, 7 at ${a.name} · Games 3, 4, 6 at ${b.name}</p>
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
    for (const p of game[side].players) {
      box[side][p.id] = { name: p.short, pts: 0, reb: 0, ast: 0, fgm: 0, fga: 0, tpm: 0, tpa: 0, ftm: 0, fta: 0, tov: 0, pm: 0 };
    }
  }
  return box;
}

function livePct(made, att) {
  if (!att) return "—";
  return `${Math.round((made / att) * 100)}%`;
}

function liveTrueShooting(line) {
  const denom = 2 * (line.fga + 0.44 * line.fta);
  if (!denom) return "—";
  return `${Math.round((line.pts / denom) * 100)}%`;
}

function bumpLivePlusMinus(game, event, points) {
  if (!points || !event.lineup) return;
  const offense = event.offenseId === game.homeId ? "home" : "away";
  const defense = offense === "home" ? "away" : "home";
  for (const id of event.lineup[offense] || []) {
    if (state.liveBox[offense][id]) state.liveBox[offense][id].pm += points;
  }
  for (const id of event.lineup[defense] || []) {
    if (state.liveBox[defense][id]) state.liveBox[defense][id].pm -= points;
  }
}

function renderPregame() {
  const n = currentGameNumber();
  const { home, away } = resolveHomeAway(n, higher(), lower());
  const series = state.series;
  screens.pregame.innerHTML = `
    <div class="hero">
      <div class="kicker">${LEAGUE.name} · Game ${n}</div>
      <h2 class="hero-title">Game ${n}<span>${home.name} home floor</span></h2>
      <div class="commentary-choice" role="group" aria-label="Commentary">
        <span>Commentary</span>
        <button type="button" data-call="full">Play-by-play and color</button>
        <button type="button" data-call="play">Play-by-play only</button>
        <button type="button" data-call="off">No commentary</button>
      </div>
      <div class="choice-row">
        <button class="choice-card" id="btnWatch" type="button">
          <strong>Watch full game</strong>
          <span>The whole game plays out possession by possession at real speed. Pause any time. There is no skip ahead.</span>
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
  for (const button of screens.pregame.querySelectorAll("[data-call]")) {
    button.classList.toggle("on", button.dataset.call === state.commentary);
    button.onclick = () => {
      state.commentary = button.dataset.call;
      announcer.setMode(state.commentary);
      for (const other of screens.pregame.querySelectorAll("[data-call]")) {
        other.classList.toggle("on", other.dataset.call === state.commentary);
      }
    };
  }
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
  state.score = { home: 0, away: 0 };
  state.clock = 720;
  state.shotClock = 24;
  state.period = 1;
  ensureCourt();
  state.court.setCameraOption?.(state.cameraOption);
  state.court.setMatchup(game.home, game.away);
  state.paused = false;
  state.playing = true;
  state.eventIndex = 0;
  show("live");
  renderScoreboard(game);
  document.getElementById("pbp").innerHTML = "";
  renderLiveBox(game);
  // A review start still plays the real event. It only skips the wait to reach that play.
  const startAt = Math.max(0, Math.floor(Number(new URLSearchParams(location.search).get("startEvent")) || 0));
  if (startAt > 0 && startAt < game.events.length) {
    for (let i = 0; i < startAt; i++) applyEventStats(game, game.events[i]);
    state.eventIndex = startAt;
    const prev = game.events[startAt - 1];
    const ev = game.events[startAt];
    if (prev?.scoreHome != null) {
      state.score.home = prev.scoreHome;
      state.score.away = prev.scoreAway;
    }
    state.period = ev.period || state.period;
    state.clock = ev.startClock ?? ev.clock ?? state.clock;
    state.shotClock = ev.shotClockStart ?? ev.shotClock ?? state.shotClock;
    renderScoreboard(game);
    renderLiveBox(game);
  }
  const callMode = document.getElementById("callMode");
  if (callMode) callMode.value = state.commentary;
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
        <div class="series-pill" id="namedScore">${namedScore(game, state.score.home, state.score.away).text}</div>
        <div class="series-pill">Series Crown ${series.wins.crown}, Solstice ${series.wins.solstice}</div>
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
  const named = document.getElementById("namedScore");
  const game = state.pendingGame;
  if (named && game) named.textContent = namedScore(game, state.score.home, state.score.away).text;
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
  const game = state.pendingGame;
  const scoreText = game && event.scoreHome != null ? ` ${namedScore(game, event.scoreHome, event.scoreAway).text}.` : "";
  line.className = `pbp-line${scored ? " score" : ""}`;
  line.innerHTML = `<span class="meta">${periodLabel(event.period)} · ${formatClock(event.clock)}</span>${shownEvent(event).text}${scoreText}`;
  root.prepend(line);
}

function applyEventStats(game, event) {
  const side = event.offenseId === game.homeId ? "home" : "away";
  const def = side === "home" ? "away" : "home";
  const shooterLine = state.liveBox[side][event.shooterId];
  if (event.type === "shot" && shooterLine) {
    shooterLine.fga += 1;
    if (event.points === 3 || event.shotType === "three") shooterLine.tpa += 1;
    if (event.made) {
      shooterLine.fgm += 1;
      shooterLine.pts += event.points;
      if (event.points === 3 || event.shotType === "three") shooterLine.tpm += 1;
      bumpLivePlusMinus(game, event, event.points);
    }
    if (event.assist && event.made && state.liveBox[side][event.passerId]) state.liveBox[side][event.passerId].ast += 1;
  }
  if (event.type === "foul" && event.andOneMade && shooterLine) {
    const andOnePoints = event.points || 2;
    shooterLine.fga += 1;
    shooterLine.fgm += 1;
    if (andOnePoints === 3) {
      shooterLine.tpa += 1;
      shooterLine.tpm += 1;
    }
    shooterLine.pts += andOnePoints;
    bumpLivePlusMinus(game, event, andOnePoints);
  }
  if (event.type === "shot" && !event.made && event.rebounderId) {
    const rebSide = event.offensiveRebound ? side : def;
    if (state.liveBox[rebSide][event.rebounderId]) state.liveBox[rebSide][event.rebounderId].reb += 1;
  }
  if (event.type === "freethrow" && shooterLine) {
    shooterLine.fta += 1;
    if (event.made) {
      shooterLine.ftm += 1;
      shooterLine.pts += 1;
      bumpLivePlusMinus(game, event, 1);
    }
  }
  if (event.type === "freethrow" && !event.made && event.rebounderId) {
    const rebSide = event.offensiveRebound ? side : def;
    if (state.liveBox[rebSide][event.rebounderId]) state.liveBox[rebSide][event.rebounderId].reb += 1;
  }
  if (event.type === "turnover" && shooterLine) shooterLine.tov += 1;
  if (event.type === "turnover" && event.steal && state.liveBox[def][event.stealerId]) {
    state.liveBox[def][event.stealerId].stl = (state.liveBox[def][event.stealerId].stl || 0) + 1;
  }
  // The board, the play-by-play, and the box all read the points on this event.
  if (event.scoreHome != null && event.scoreAway != null) {
    state.score.home = event.scoreHome;
    state.score.away = event.scoreAway;
  }
  // A watched play owns the clock. Booking the score must not jump the clock backward.
  const liveWatch = state.playing && state.screen === "live" && !state.review;
  if (!liveWatch) {
    state.clock = event.clock;
    state.shotClock = event.shotClockNext ?? event.shotClock ?? state.shotClock;
  }
  state.period = event.period;
}

function renderLiveBox(game) {
  const rows = (side) => game[side].players.map((p) => {
    const line = state.liveBox[side][p.id];
    const pm = line.pm > 0 ? `+${line.pm}` : `${line.pm}`;
    return `<tr><td>${p.short}</td><td>${line.pts}</td><td>${line.fgm}-${line.fga}</td><td>${livePct(line.fgm, line.fga)}</td><td>${line.tpm}-${line.tpa}</td><td>${line.ftm}-${line.fta}</td><td>${line.reb}</td><td>${line.ast}</td><td>${line.tov}</td><td>${liveTrueShooting(line)}</td><td>${pm}</td></tr>`;
  }).join("");
  const head = `<thead><tr><th>Player</th><th>PTS</th><th>FG</th><th>FG%</th><th>3P</th><th>FT</th><th>REB</th><th>AST</th><th>TOV</th><th>TS%</th><th>+/-</th></tr></thead>`;
  document.getElementById("liveBox").innerHTML = `
    <div class="live-box-grid">
      <div class="live-box-scroll"><table class="mini-box">${head}<tbody>${rows("home")}</tbody></table></div>
      <div class="live-box-scroll"><table class="mini-box">${head}<tbody>${rows("away")}</tbody></table></div>
    </div>`;
}

function showHighlight(game, event) {
  const banner = document.getElementById("highlightBanner");
  if (!event.highlight) {
    banner.classList.remove("show");
    return;
  }
  const defensive = event.highlight === "block";
  const teamId = defensive ? event.defenseId : event.offenseId;
  const team = teamId === game.homeId ? game.home : game.away;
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
  const name = defensive ? (event.blockerName || "") : (event.shooterName || "");
  document.getElementById("highlightTag").textContent = `${team.short} highlight`;
  document.getElementById("highlightText").textContent = `${name} · ${labels[event.highlight] || "Key play"}`;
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
    // A hitch must not skip the play or the clock.
    if (!state.paused) elapsed += Math.min(250, now - last) * state.speed;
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
    // A hitch must not skip the play or book the score before the shot.
    if (!state.paused) elapsed += Math.min(250, now - last) * state.speed;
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
    showBreak(event);
    // A new possession must not put time back on the clock. Quarter starts still reset to 12:00.
    const quarterReset = event.type === "period" || event.type === "tip" || event.period !== state.period;
    state.clock = quarterReset ? startClock : Math.min(state.clock, startClock);
    state.shotClock = event.startClock != null ? startShot : (event.shotClockNext ?? event.shotClock ?? state.shotClock);
    updateScoreboard();
    const caption = document.getElementById("commentaryCaption");
    if (caption) caption.hidden = true;
    let booked = false;
    let called = false;
    let heldCall = "";
    const bookScore = () => {
      if (booked) return;
      booked = true;
      applyEventStats(game, event);
      updateScoreboard();
      pushPbp(event);
      renderLiveBox(game);
      heldCall = shownEvent(event).text || "";
      if (!called) {
        called = true;
        callGame(game, event);
      }
      if (event.made || event.andOneMade || event.blocked) {
        const deepCrowd = event.shotType === "three" && event.shotSpot && Math.hypot(event.shotSpot.x, event.shotSpot.zFromHoop) >= 28;
        state.court.reactCrowd?.(event.blocked ? "block" : event.shotType === "dunk" ? "dunk" : deepCrowd ? "deep" : "make");
      }
    };
    const scoringPlay = (event.type === "shot" && event.made)
      || (event.type === "foul" && event.andOneMade)
      || (event.type === "freethrow" && event.made);
    // A score changes only after the made shot or free throw is shown going in.
    let animDone = false;
    const anim = state.court.playEvent(event, duration, { liveMs, nextEvent }).catch((err) => {
      console.warn("play animation failed", err);
    }).finally(() => {
      animDone = true;
    });
    const tickClock = playTimed(duration, (elapsed) => {
      const inboundOpen = Boolean(state.court.debugMotion?.().inboundPending);
      const madeStop = scoringPlay && state.court.makeShown?.();
      if (madeStop) {
        // A made basket stops the clock. The inbound that follows is a dead ball.
        // Stopping the clock must not put time back on the board.
        state.clock = Math.min(state.clock, event.clock);
      } else if (inboundOpen && liveMs > 0 && elapsed < liveMs) {
        // A leftover inbound is a dead ball. Do not run this possession's clock until the ball is inbounded.
      } else if (liveMs > 0 && elapsed < liveMs) {
        const liveElapsed = elapsed / 1000;
        state.clock = Math.min(state.clock, Math.max(event.clock, startClock - liveElapsed));
        // Shot clock and game clock run down together while the game clock is live.
        state.shotClock = Math.max(0, startShot - liveElapsed);
      } else {
        state.clock = Math.min(state.clock, event.clock);
        // The game clock has stopped. Hold the shot clock, and show the reset as soon as the other team has the ball.
        state.shotClock = event.shotClockNext ?? event.shotClock ?? state.shotClock;
      }
      if (scoringPlay) {
        if (state.court.makeShown?.()) {
          bookScore();
          // The basket is in. The old shot-clock count is over.
          state.shotClock = event.shotClockNext ?? 24;
        }
      } else if (state.court.playShown?.()) {
        bookScore();
      }
      if (caption && state.commentary !== "off") {
        const live = state.court.liveLine?.();
        // After the play is booked, the caption stays on the same line as the call and the play-by-play.
        const line = booked && heldCall ? heldCall : live;
        if (line) {
          caption.hidden = false;
          caption.textContent = line;
        } else {
          caption.hidden = true;
        }
      }
      if (event.highlight && elapsed >= bannerAt) showHighlight(game, event);
      updateScoreboard();
    });
    await tickClock;
    // The inbound pass can finish after the possession clock. Keep the caption on that play.
    while (!animDone && state.screen === "live") {
      if (caption && state.commentary !== "off") {
        const live = booked && heldCall ? heldCall : state.court.liveLine?.();
        if (live) {
          caption.hidden = false;
          caption.textContent = live;
        }
      }
      await waitFrame();
    }
    await anim;
    if (scoringPlay && !state.court.makeShown?.()) {
      // The timer ending is not a made basket. Finish the drop through the rim before the score can change.
      await state.court.finishMake?.();
    }
    if (scoringPlay) {
      if (!state.court.makeShown?.()) await state.court.finishMake?.();
      if (state.court.makeShown?.()) bookScore();
    } else if (state.court.playShown?.()) {
      bookScore();
    } else if (!scoringPlay && !["shot", "block", "turnover", "foul", "freethrow"].includes(event.type)) {
      bookScore();
    } else if (!scoringPlay && state.court.playShown?.()) {
      bookScore();
    }
    state.eventIndex += 1;
    if (event.highlight) showHighlight(game, { highlight: null });
    showBreak(null);
  }
  if (state.screen === "live" && state.eventIndex >= game.events.length) {
    state.pendingGame = game;
    renderResult(game, { skipped: false });
  }
}

function finishGame(game) {
  state.playing = false;
  state.paused = true;
  const winner = winnerOf(game);
  game.winnerId = winner.id;
  state.series.games[state.gameIndex] = game;
  if (!game.winCounted) {
    game.winCounted = true;
    state.series.wins[winner.id] += 1;
  }
  if (state.series.wins.crown === 4 || state.series.wins.solstice === 4) {
    state.series.championId = state.series.wins.crown === 4 ? "crown" : "solstice";
    try {
      state.series.mvp = seriesMvp(state.series);
    } catch (err) {
      console.warn("Series MVP unavailable", err);
      state.series.mvp = null;
    }
    renderFinale();
  } else {
    renderHub();
  }
}

function ratingsTable(game) {
  const block = (team) => {
    const rows = team.players.map((p) => {
      const r = p.ratings || {};
      return `<tr><td>${p.name}</td><td>${r.overall ?? "—"}</td><td>${r.scoring ?? "—"}</td><td>${r.three ?? "—"}</td><td>${r.mid ?? "—"}</td><td>${r.finish ?? "—"}</td><td>${r.playmaking ?? "—"}</td><td>${r.rebound ?? "—"}</td><td>${r.defense ?? "—"}</td><td>${r.ft ?? "—"}</td></tr>`;
    }).join("");
    return `<div class="panel box-wrap ratings-wrap"><h4>${team.name} ratings</h4>
      <div class="box-scroll"><table class="box"><thead><tr><th>Player</th><th>OVR</th><th>SCR</th><th>3PT</th><th>MID</th><th>FIN</th><th>PAS</th><th>REB</th><th>DEF</th><th>FT</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
  };
  return block(game.home) + block(game.away);
}

function boxTable(game, side) {
  const team = game[side];
  const box = game.box[side];
  const rows = team.players.map((p) => {
    const l = box.players[p.id];
    return `<tr><td>${p.name}</td><td>${l.min}</td><td>${l.pts}</td><td>${l.reb}</td><td>${l.ast}</td><td>${l.stl}</td><td>${l.blk}</td><td>${l.tov}</td><td>${l.fgm}-${l.fga}</td><td>${pct(l.fgm, l.fga)}</td><td>${l.tpm}-${l.tpa}</td><td>${pct(l.tpm, l.tpa)}</td><td>${l.ftm}-${l.fta}</td><td>${pct(l.ftm, l.fta)}</td><td>${trueShooting(l)}</td><td>${plusMinus(l.pm)}</td></tr>`;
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
        <div><dt>TOV</dt><dd>${l.tov}</dd></div>
        <div><dt>FG</dt><dd>${l.fgm}-${l.fga}</dd></div>
        <div><dt>FG%</dt><dd>${pct(l.fgm, l.fga)}</dd></div>
        <div><dt>3P</dt><dd>${l.tpm}-${l.tpa}</dd></div>
        <div><dt>3P%</dt><dd>${pct(l.tpm, l.tpa)}</dd></div>
        <div><dt>FT</dt><dd>${l.ftm}-${l.fta}</dd></div>
        <div><dt>FT%</dt><dd>${pct(l.ftm, l.fta)}</dd></div>
        <div><dt>TS%</dt><dd>${trueShooting(l)}</dd></div>
        <div><dt>+/-</dt><dd>${plusMinus(l.pm)}</dd></div>
      </dl>
    </article>`;
  }).join("");
  return `<div class="panel box-wrap"><h4>${team.name} · ${box.pts}</h4>
    <div class="box-scroll"><table class="box"><thead><tr><th>Player</th><th>MIN</th><th>PTS</th><th>REB</th><th>AST</th><th>STL</th><th>BLK</th><th>TOV</th><th>FG</th><th>FG%</th><th>3P</th><th>3P%</th><th>FT</th><th>FT%</th><th>TS%</th><th>+/-</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="box-cards">${cards}</div></div>`;
}

function renderResult(game, { skipped = false } = {}) {
  const winner = winnerOf(game);
  const score = namedScore(game);
  const winsAfter = { ...state.series.wins, [winner.id]: (state.series.wins[winner.id] || 0) + (game.winCounted ? 0 : 1) };
  const seriesOver = winsAfter.crown === 4 || winsAfter.solstice === 4;
  screens.result.innerHTML = `
    <div class="hub result-screen">
      <div class="kicker">${skipped ? "Skipped game" : "Final"} · Game ${game.gameNumber}</div>
      <h2 class="result-title">${score.text}</h2>
      <p class="pattern">${winner.name} wins${game.overtime ? ` · ${game.overtime}OT` : ""} · ${game.home.name} home</p>
      <div class="series-hero">
        <div class="sb-team">${crestSvg(game.home, 64)}<div><small>${game.home.name} · Home</small><h3>${game.scoreHome}</h3></div></div>
        <div class="series-score">${score.crown}–${score.solstice}</div>
        <div class="sb-team away">${crestSvg(game.away, 64)}<div><small>${game.away.name} · Away</small><h3>${game.scoreAway}</h3></div></div>
      </div>
      ${boxTable(game, "home")}
      ${boxTable(game, "away")}
      ${ratingsTable(game)}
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
      const score = namedScore(g);
      const winner = winnerOf(g);
      cards.push(`<article class="game-card done"><div class="gn">Game ${n} · ${host.abbr} home</div><div class="gs">${score.text}</div><div>${winner.short} wins${g.overtime ? ` · ${g.overtime}OT` : ""}</div></article>`);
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
        <div class="series-score">Crown ${series.wins.crown}, Solstice ${series.wins.solstice}</div>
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
  const champ = teamById(series.championId) || (series.wins.crown >= series.wins.solstice ? higher() : lower());
  const mvp = series.mvp;
  const mvpTeam = mvp ? teamById(mvp.teamId) : null;
  const games = (series.games || []).filter(Boolean);
  let boxes = "";
  try {
    boxes = games.map((g) => boxTable(g, "home") + boxTable(g, "away")).join("");
  } catch (err) {
    console.warn("Series box score unavailable", err);
  }
  screens.finale.innerHTML = `
    <canvas class="confetti" id="confetti"></canvas>
    <div class="finale">
      <div class="finale-hero">
        ${trophySvg()}
        <div class="kicker">${LEAGUE.trophy} champions</div>
        <h2>${champ.name}</h2>
        <p class="pattern">${champ.name} wins the series. Crown ${series.wins.crown}, Solstice ${series.wins.solstice}.</p>
        <p class="pattern">The same teams can play another series.</p>
        <div class="cta-row"><button class="btn-gold" id="btnAgain" type="button">New series</button></div>
      </div>
      ${mvp && mvpTeam ? `<div class="mvp-card">
        ${crestSvg(mvpTeam, 84)}
        <div>
          <div class="era">Finals MVP</div>
          <h3>${mvp.name}</h3>
          <p>${Number(mvp.ppg || 0).toFixed(1)} PPG · ${Number(mvp.rpg || 0).toFixed(1)} RPG · ${Number(mvp.apg || 0).toFixed(1)} APG</p>
        </div>
      </div>` : ""}
      <div class="game-grid">${games.map((g) => {
        const score = namedScore(g);
        const winner = winnerOf(g);
        return `<article class="game-card done"><div class="gn">Game ${g.gameNumber}</div><div class="gs">${score.text}</div><div>${winner.short} wins</div></article>`;
      }).join("")}</div>
      ${boxes}
      <div class="cta-row"><button class="btn-gold" id="btnAgainBottom" type="button">New series</button></div>
    </div>`;
  show("finale");
  try { runConfetti(champ.colors.primary); } catch (err) { console.warn("Confetti unavailable", err); }
  const startOver = () => {
    announcer.stop();
    state.playing = false;
    state.paused = true;
    state.pendingGame = null;
    state.eventIndex = 0;
    state.court?.setLive?.(false);
    state.seed = (state.seed + 97) >>> 0;
    startSeries();
    renderIntro();
    show("intro");
  };
  document.getElementById("btnAgain").onclick = startOver;
  document.getElementById("btnAgainBottom").onclick = startOver;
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

function showBreak(event) {
  const card = document.getElementById("breakCard");
  if (!card) return;
  if (!event || (event.type !== "period_end" && event.type !== "game_end")) {
    card.hidden = true;
    return;
  }
  const title = event.type === "game_end" ? "Final" : event.period === 2 ? "Halftime" : `End of quarter ${event.period}`;
  card.hidden = false;
  card.innerHTML = `<strong>${title}</strong><span>${event.scoreHome} – ${event.scoreAway}</span>`;
}

function bindControls() {
  document.getElementById("btnPlay").onclick = () => {
    state.paused = false;
    announcer.unlock?.();
  };
  const soundBtn = document.getElementById("btnSound");
  if (soundBtn) {
    soundBtn.onclick = () => {
      if (state.commentary === "off") state.commentary = "full";
      const callMode = document.getElementById("callMode");
      if (callMode) callMode.value = state.commentary;
      announcer.setMode(state.commentary);
      announcer.unlock?.(true);
      soundBtn.textContent = "Sound on";
      soundBtn.setAttribute("aria-pressed", "true");
      soundBtn.dataset.sound = "on";
    };
  }
  document.getElementById("btnPause").onclick = () => {
    state.paused = true;
    announcer.stop();
  };
  const callMode = document.getElementById("callMode");
  if (callMode) {
    callMode.value = state.commentary;
    callMode.onchange = () => {
      state.commentary = callMode.value;
      announcer.setMode(state.commentary);
    };
  }
  state.speed = 1;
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
    showHighlight(game, mode === "highlight" ? { ...ev, highlight: ev.highlight || "poster", shooterName: ev.shooterName || game.home.players[1].short, blockerName: ev.blockerName } : ev);
    state.court.setCameraOption?.(state.cameraOption);
    state.court.playEvent(ev, 700).then(() => {
      state.court.setCamera("sideline");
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
      state.series.wins[winnerOf(g).id] += 1;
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

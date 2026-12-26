import { createRng } from "./rng.js";
import { cloneTeam, startersOf } from "./data.js";

export const QUARTER_SECONDS = 12 * 60;
export const OT_SECONDS = 5 * 60;
export const SHOT_CLOCK = 24;
export const ORB_SHOT_CLOCK = 14;
export const MAX_OT = 12;

const EMPTY_LINE = () => ({
  min: 0, sec: 0, pts: 0, reb: 0, orb: 0, drb: 0, ast: 0, stl: 0, blk: 0, tov: 0, pf: 0, pm: 0,
  fgm: 0, fga: 0, tpm: 0, tpa: 0, ftm: 0, fta: 0,
});

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

function avg(players, key) {
  return players.reduce((s, p) => s + p.ratings[key], 0) / players.length;
}

function periodLength(period) {
  return period <= 4 ? QUARTER_SECONDS : OT_SECONDS;
}

function periodLabel(period) {
  if (period <= 4) return `Q${period}`;
  if (period === 5) return "OT";
  return `${period - 4}OT`;
}

function formatClock(seconds) {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  const tenth = Math.floor((s % 1) * 10);
  if (s < 60) return `${r}.${tenth}`;
  return `${m}:${String(r).padStart(2, "0")}`;
}

function emptyTeamBox(team) {
  const players = {};
  for (const p of team.players) players[p.id] = { ...EMPTY_LINE(), id: p.id, name: p.name, pos: p.pos, num: p.num };
  return {
    id: team.id,
    name: team.name,
    pts: 0,
    reb: 0,
    ast: 0,
    stl: 0,
    blk: 0,
    tov: 0,
    pf: 0,
    fgm: 0,
    fga: 0,
    tpm: 0,
    tpa: 0,
    ftm: 0,
    fta: 0,
    players,
  };
}

function addStat(box, playerId, key, amount = 1) {
  box.players[playerId][key] += amount;
  if (key in box && key !== "id" && key !== "name") box[key] += amount;
}

function offenseEnds() {
  // Every possession attacks the same basket, so the direction of play never reverses.
  return "home";
}

function attacksPositive(offenseKey) {
  // Home attacks +Z and defends -Z. Away attacks -Z and defends +Z.
  // A team scores only at the basket it attacks, never at the basket it defends.
  return offenseKey === "home";
}

const THREE_ARC = 23.75;
const THREE_CORNER_X = 22;
const THREE_CORNER_BREAK = Math.sqrt(THREE_ARC * THREE_ARC - THREE_CORNER_X * THREE_CORNER_X);

export function isThreePointSpot(spot) {
  if (!spot) return false;
  const ax = Math.abs(spot.x);
  const z = spot.zFromHoop;
  // Corner lines run straight until they meet the 23.75 ft arc.
  // The line belongs to the two-point area. A toe on the line is a two.
  // A three only counts when the shooter is behind the line and not touching it.
  const toe = 0.55;
  if (z < THREE_CORNER_BREAK) return ax > THREE_CORNER_X + toe;
  return Math.hypot(spot.x, z) > THREE_ARC + toe;
}

function shotValue(shotType, spot) {
  if (shotType === "dunk" || shotType === "layup") return 2;
  return isThreePointSpot(spot) ? 3 : 2;
}

export function shotDistance(spot) {
  if (!spot) return 0;
  return Math.hypot(spot.x, spot.zFromHoop);
}

// A deep three is a real three-pointer from well beyond the arc.
// A corner three, a short three just behind the line, a two, and a rim finish are not deep threes.
export function isDeepThree(event) {
  if (!event || event.shotType !== "three" || !event.shotSpot) return false;
  if (!isThreePointSpot(event.shotSpot)) return false;
  return shotDistance(event.shotSpot) >= 28;
}

function threeCall(event) {
  return isDeepThree(event) ? "deep three" : "three-pointer";
}

function playerMap(team) {
  return new Map(team.players.map((p) => [p.id, p]));
}

function onCourt(game, side) {
  const byId = game.byId[side];
  return game.lineup[side].map((id) => byId.get(id));
}

function chooseShooter(rng, players, passer) {
  return rng.weighted(players, (p) => {
    const star = p.ratings.usage;
    const hot = p.id === passer.id ? 0.72 : 1;
    return star * hot;
  });
}

function choosePasser(rng, players) {
  return rng.weighted(players, (p) => p.ratings.playmaking * 1.15 + p.ratings.usage * 0.12);
}

function chooseRebounder(rng, players, offense) {
  return rng.weighted(players, (p) => {
    const posBoost = p.pos === "C" ? 1.25 : p.pos === "PF" ? 1.12 : p.pos === "PG" ? 0.72 : 0.9;
    return p.ratings.rebound * posBoost * (offense ? 0.85 : 1);
  });
}

function chooseDefender(rng, players, shooter) {
  const same = players.find((p) => p.pos === shooter.pos);
  if (same && rng.chance(0.62)) return same;
  return rng.weighted(players, (p) => p.ratings.defense);
}

function shotProfile(rng, shooter, teamId) {
  const r = shooter.ratings;
  // Shot mix comes from the player, not from which team he plays for.
  let threeShare = clamp((r.three - 40) / 90, 0.04, 0.62);
  if (shooter.pos === "C" && r.three < 70) threeShare *= 0.35;
  if (shooter.pos === "PG" || shooter.pos === "SG") threeShare += 0.04;

  const roll = rng();
  if (roll < threeShare) return "three";
  if (roll < threeShare + 0.34 + (r.finish - 70) / 400) {
    return r.athletic >= 88 && r.finish >= 90 && rng.chance(0.34) ? "dunk" : "layup";
  }
  return "mid";
}

function makeChance(shotType, shooter, defender, homeOffense) {
  const r = shooter.ratings;
  const d = defender.ratings.defense;
  let base;
  if (shotType === "dunk") base = 0.870;
  else if (shotType === "layup") base = 0.610;
  else if (shotType === "mid") base = 0.450;
  else base = 0.368;

  const skill = shotType === "three" ? r.three : shotType === "mid" ? r.mid : r.finish;
  const skillAdj = (skill - 80) * 0.0044;
  const defAdj = (d - 84) * -0.0036;
  // Both teams shoot under the same make chance. Home court does not add points.
  const homeAdj = 0;
  const formAdj = ((shooter.form || 1) - 1) * 0.22;
  return clamp(base + skillAdj + defAdj + homeAdj + formAdj, 0.18, 0.95);
}

function ftChance(shooter) {
  // Prime free-throw rates sit near the rating. A 51-rated Shaq stays a poor foul shooter.
  return clamp(0.30 + shooter.ratings.ft * 0.0065, 0.48, 0.93);
}

function passSuccess(passer, distance) {
  const skill = passer.ratings.playmaking;
  const range = distance > 28 ? -0.06 : distance > 18 ? -0.025 : 0;
  return clamp(0.78 + skill * 0.0021 + range, 0.84, 0.985);
}

function shotLocation(rng, shotType, shooter) {
  const side = rng.chance(0.5) ? -1 : 1;
  if (shotType === "dunk" || shotType === "layup") {
    // A rim finish is released at the basket, not from the arc.
    return { x: side * rng.float(0.3, 2.4), zFromHoop: rng.float(0.8, 3.4), zone: "rim" };
  }
  if (shotType === "mid") {
    const roll = rng();
    // Stay clearly inside the arc so a two cannot be released from three-point range.
    if (roll < 0.36) return { x: side * rng.float(10.2, 15.6), zFromHoop: rng.float(8.2, 12.6), zone: "wing" };
    if (roll < 0.68) return { x: side * rng.float(5.5, 9.2), zFromHoop: rng.float(12.2, 15.4), zone: "elbow" };
    return { x: side * rng.float(0.4, 4.2), zFromHoop: rng.float(10.5, 15.2), zone: "nail" };
  }
  // NBA threes come from the corners, the wings, and the top, all beyond the line.
  const cornerBias = shooter.ratings.three >= 84 ? 0.4 : 0.3;
  const roll = rng();
  if (roll < cornerBias) return { x: side * rng.float(22.8, 23.6), zFromHoop: rng.float(2.2, 7.0), zone: "corner" };
  if (roll < cornerBias + 0.4) {
    // Wing threes sit behind the arc, with the toe clear of the line.
    const x = side * rng.float(15.8, 19.6);
    const zFromHoop = rng.float(19.2, 21.6);
    return { x, zFromHoop, zone: "wing" };
  }
  return { x: side * rng.float(0.4, 6.5), zFromHoop: rng.float(25.2, 27.6), zone: "top" };
}

function zoneAdjust(shotType, zone) {
  if (shotType !== "three") return zone === "rim" ? 0.02 : 0;
  if (zone === "corner") return 0.028;
  if (zone === "wing") return 0.004;
  return -0.012;
}

function isHighlight(event, scoreDiffBefore, period, clock) {
  if (event.type === "shot" && event.made && event.shotType === "dunk") return "poster";
  if (event.type === "shot" && event.made && isDeepThree(event)) return "deep-three";
  if (event.type === "shot" && event.andOne) return "and-one";
  if (event.type === "shot" && event.made && clock <= 2.4 && Math.abs(scoreDiffBefore) <= 3) return "buzzer";
  if (event.leadChange && period >= 4) return "lead-change";
  if (event.blocked) return "block";
  return null;
}

function commentary(event, teams) {
  const off = teams[event.offenseId];
  const def = teams[event.defenseId];
  const shooter = event.shooterName;
  const passer = event.passerName;
  switch (event.type) {
    case "tip":
      return `Tip-off. ${event.winnerName} wins the tap and takes the first possession.`;
    case "period":
      return event.period <= 4
        ? `${periodLabel(event.period)} is underway.`
        : `${periodLabel(event.period)} — the Finals will not end tied.`;
    case "shot": {
      const atRim = (event.shotType === "layup" || event.shotType === "dunk")
        && (!event.shotSpot || event.shotSpot.zFromHoop <= 6);
      // Call a deep three only when the shot is a three from well beyond the arc.
      // "At the rim" is only a layup or dunk at the basket.
      const where = event.shotType === "three"
        ? threeCall(event)
        : atRim
          ? (event.shotType === "dunk" ? "with the dunk at the rim" : "at the rim")
          : "from the midrange";
      if (event.made) {
        const passed = event.passerId && event.shooterId && event.passerId !== event.shooterId;
        const setup = passed ? `${passer} passes to ${shooter}. ` : "";
        const bang = event.shotType === "dunk"
          ? "Hammered home."
          : event.shotType === "three"
            ? (isDeepThree(event) ? "Deep three. It is good." : "Three-pointer. It is good.")
            : "Good.";
        const worth = event.points === 3 ? "Three points." : "Two points.";
        return `${setup}${shooter} ${where}. ${bang} ${worth}`;
      }
      const passed = event.passerId && event.shooterId && event.passerId !== event.shooterId;
      const setup = passed ? `${passer} passes to ${shooter}. ` : "";
      if (event.blocked) return `${setup}${shooter} shoots ${where}. ${event.blockerName} blocks it. ${event.rebounderName || "The defense"} takes the rebound.`;
      return `${setup}${shooter} shoots ${where}. No good. ${event.rebounderName} ${event.offensiveRebound ? "keeps it alive" : "cleans the glass"} for ${event.offensiveRebound ? off.short : def.short}.`;
    }
    case "turnover":
      return event.steal
        ? `${event.stealerName} steals it from ${shooter}. ${def.short} ball.`
        : `${event.badPass ? `${event.passerName} throws the pass away.` : `${shooter} loses the ball.`} ${def.short} takes possession.`;
    case "foul":
      return event.andOneMade
        ? `${shooter} finishes${event.shotType === "dunk" || event.shotType === "layup" ? " at the rim" : event.points === 3 ? " from three" : ""} and is fouled by ${event.foulerName}. The basket counts for ${event.points}. One free throw.`
        : `${event.foulerName} fouls ${shooter}. ${event.fta} free throws.`;
    case "timeout":
      return event.official
        ? `Official timeout. ${periodLabel(event.period)}, ${formatClock(event.clock)}.`
        : `${event.teamName} timeout. ${event.timeoutsLeft} left.`;
    case "freethrow":
      return `${shooter} at the line, ${event.attempt} of ${event.fta}. ${event.made ? "Good." : "No good."}${event.rebounderName ? ` ${event.rebounderName} rebounds.` : ""}`;
    case "substitution":
      return `${event.inName} checks in for ${event.outName}. ${teams[event.teamId].short} substitution.`;
    case "period_end":
      return `End of ${periodLabel(event.period)}. ${teams.home.short} ${event.scoreHome}, ${teams.away.short} ${event.scoreAway}.`;
    case "game_end":
      return `Final. ${event.winnerName} ${Math.max(event.scoreHome, event.scoreAway)}, ${event.loserName} ${Math.min(event.scoreHome, event.scoreAway)}.`;
    default:
      return event.text || "";
  }
}

function snapshotLineup(game) {
  return { home: game.lineup.home.slice(), away: game.lineup.away.slice() };
}

function pushEvent(game, event) {
  event.index = game.events.length;
  event.lineup = snapshotLineup(game);
  event.text = commentary(event, game.teams);
  game.events.push(event);
  return event;
}

function applyPlusMinus(game, offenseKey, points) {
  const defenseKey = offenseKey === "home" ? "away" : "home";
  for (const id of game.lineup[offenseKey]) game.box[offenseKey].players[id].pm += points;
  for (const id of game.lineup[defenseKey]) game.box[defenseKey].players[id].pm -= points;
}

function creditClock(game, seconds) {
  if (!(seconds > 0)) return;
  for (const side of ["home", "away"]) {
    const active = new Set(game.lineup[side]);
    for (const player of game.sides[side].players) {
      if (active.has(player.id)) {
        game.box[side].players[player.id].sec += seconds;
        game.stint[side][player.id] += seconds;
        game.rest[side][player.id] = 0;
      } else {
        game.rest[side][player.id] += seconds;
        game.stint[side][player.id] = 0;
      }
    }
  }
}

function eligibleBench(game, side) {
  const active = new Set(game.lineup[side]);
  return game.sides[side].players.filter((p) => !active.has(p.id) && game.box[side].players[p.id].pf < 6);
}

function foulTrouble(period, fouls) {
  if (fouls >= 5) return true;
  if (period <= 1 && fouls >= 2) return true;
  if (period === 2 && fouls >= 3) return true;
  if (period === 3 && fouls >= 4) return true;
  return false;
}

function swapPlayer(game, side, outId, inId) {
  const slot = game.lineup[side].indexOf(outId);
  if (slot < 0 || game.lineup[side].includes(inId)) return false;
  game.lineup[side][slot] = inId;
  game.stint[side][outId] = 0;
  game.stint[side][inId] = 0;
  game.rest[side][inId] = 0;
  return true;
}

function emitSub(game, side, outPlayer, inPlayer, period, clock, offenseKey, shotClock = SHOT_CLOCK) {
  pushEvent(game, {
    type: "substitution",
    period,
    clock,
    shotClock,
    shotClockNext: shotClock,
    offenseId: game.sides[offenseKey].id,
    defenseId: game.sides[offenseKey === "home" ? "away" : "home"].id,
    teamId: game.sides[side].id,
    outId: outPlayer.id,
    outName: outPlayer.short,
    inId: inPlayer.id,
    inName: inPlayer.short,
    scoreHome: game.score.home,
    scoreAway: game.score.away,
    duration: 1.4,
    key: false,
  });
}

function bestReplacement(game, side, outgoing, period) {
  const bench = eligibleBench(game, side);
  if (!bench.length) return null;
  const same = bench.filter((p) => p.pos === outgoing.pos);
  // A substitute plays the same position. Nobody checks in at a random spot.
  if (!same.length) return null;
  const pool = same;
  return pool.slice().sort((a, b) => {
    const rest = game.rest[side][b.id] - game.rest[side][a.id];
    if (Math.abs(rest) > 30) return rest;
    return b.ratings.overall - a.ratings.overall;
  })[0];
}

function rotateSide(game, rng, side, period, clock, offenseKey, { periodBreak = false, shotClock = SHOT_CLOCK } = {}) {
  const team = game.sides[side];
  const byId = game.byId[side];
  let voluntary = 0;

  const foulOuts = game.lineup[side]
    .map((id) => byId.get(id))
    .filter((p) => game.box[side].players[p.id].pf >= 6);
  for (const outgoing of foulOuts) {
    const incoming = bestReplacement(game, side, outgoing, period);
    if (!incoming) continue;
    if (swapPlayer(game, side, outgoing.id, incoming.id)) {
      emitSub(game, side, outgoing, incoming, period, clock, offenseKey, shotClock);
    }
  }

  const troubled = game.lineup[side]
    .map((id) => byId.get(id))
    .filter((p) => foulTrouble(period, game.box[side].players[p.id].pf) && game.box[side].players[p.id].pf < 6)
    .sort((a, b) => game.box[side].players[b.id].pf - game.box[side].players[a.id].pf);
  for (const outgoing of troubled) {
    if (voluntary >= 1) break;
    const incoming = bestReplacement(game, side, outgoing, period);
    if (!incoming || game.rest[side][incoming.id] < 40) continue;
    if (swapPlayer(game, side, outgoing.id, incoming.id)) {
      emitSub(game, side, outgoing, incoming, period, clock, offenseKey, shotClock);
      voluntary += 1;
    }
  }

  if (periodBreak) {
    const starters = startersOf(team);
    for (const starter of starters) {
      if (game.lineup[side].includes(starter.id)) continue;
      if (game.box[side].players[starter.id].pf >= 6) continue;
      if (foulTrouble(period, game.box[side].players[starter.id].pf)) continue;
      if (game.rest[side][starter.id] < 90 && period !== 3) continue;
      const occupant = game.lineup[side]
        .map((id) => byId.get(id))
        .find((p) => !p.starter && (p.pos === starter.pos || true));
      const benchOnCourt = game.lineup[side].map((id) => byId.get(id)).filter((p) => !p.starter);
      const outgoing = benchOnCourt.find((p) => p.pos === starter.pos) || benchOnCourt[0];
      if (!outgoing) continue;
      if (swapPlayer(game, side, outgoing.id, starter.id)) {
        emitSub(game, side, outgoing, starter, period, clock, offenseKey, shotClock);
      }
    }
    return;
  }

  if (voluntary >= 1) return;
  const closeLate = period >= 4 && clock < 300 && Math.abs(game.score.home - game.score.away) <= 8;
  const tired = game.lineup[side]
    .map((id) => byId.get(id))
    .filter((p) => {
      const stint = game.stint[side][p.id];
      if (closeLate && p.starter) return stint > 520;
      if (p.starter) return stint > (period === 1 ? 430 : 380);
      return stint > 300;
    })
    .sort((a, b) => game.stint[side][b.id] - game.stint[side][a.id]);
  const outgoing = tired[0];
  if (!outgoing) return;
  const incoming = bestReplacement(game, side, outgoing, period);
  if (!incoming) return;
  if (!outgoing.starter && incoming.starter && game.rest[side][incoming.id] < 120) return;
  if (outgoing.starter && game.rest[side][incoming.id] < 80 && game.box[side].players[incoming.id].sec > 0) return;
  if (swapPlayer(game, side, outgoing.id, incoming.id)) {
    emitSub(game, side, outgoing, incoming, period, clock, offenseKey, shotClock);
  }
  void rng;
}

function deadBallSubs(game, rng, period, clock, offenseKey, options = {}) {
  rotateSide(game, rng, "home", period, clock, offenseKey, options);
  rotateSide(game, rng, "away", period, clock, offenseKey, options);
}

function callTimeout(game, side, period, clock, offenseKey, official = false) {
  if (!official) {
    if ((game.timeouts[side] || 0) <= 0) return false;
    game.timeouts[side] -= 1;
  }
  const team = game.sides[side];
  pushEvent(game, {
    type: "timeout",
    period,
    clock,
    shotClock: SHOT_CLOCK,
    shotClockNext: SHOT_CLOCK,
    offenseId: game.sides[offenseKey].id,
    defenseId: game.sides[offenseKey === "home" ? "away" : "home"].id,
    teamId: team.id,
    teamName: team.name,
    timeoutsLeft: game.timeouts[side],
    official,
    scoreHome: game.score.home,
    scoreAway: game.score.away,
    duration: 2,
    attackPositiveZ: attacksPositive(offenseKey),
    key: true,
  });
  deadBallSubs(game, null, period, clock, offenseKey, { shotClock: SHOT_CLOCK });
  return true;
}

function maybeTimeout(game, rng, period, clock, offenseKey) {
  if (clock < 12 || clock > periodLength(period) - 25) return;
  const marginHome = game.score.home - game.score.away;
  // NBA teams call timeout to stop a run, to set a late play, or when the quarter needs a mandatory stop.
  for (const side of ["home", "away"]) {
    const trailing = side === "home" ? -marginHome : marginHome;
    const late = period >= 4 && clock <= 150;
    const mandatoryDue = !game.officialTimeout[period] && clock <= periodLength(period) - 360;
    if (mandatoryDue && rng.chance(0.08)) {
      game.officialTimeout[period] = true;
      callTimeout(game, side, period, clock, offenseKey, true);
      return;
    }
    if ((game.timeouts[side] || 0) <= 0) continue;
    const wants = (trailing >= 7 && rng.chance(0.16))
      || (late && Math.abs(marginHome) <= 6 && rng.chance(0.12))
      || (clock < 90 && rng.chance(0.08));
    if (wants && callTimeout(game, side, period, clock, offenseKey, false)) return;
  }
}

function shootFreeThrows(game, rng, offenseKey, shooter, fta, clock, period, fouler) {
  const offense = game.sides[offenseKey];
  const defenseKey = offenseKey === "home" ? "away" : "home";
  const box = game.box[offenseKey];
  let lastClock = clock;
  for (let attempt = 1; attempt <= fta; attempt++) {
    const made = rng.chance(ftChance(shooter));
    addStat(box, shooter.id, "fta");
    if (made) {
      addStat(box, shooter.id, "ftm");
      addStat(box, shooter.id, "pts", 1);
      game.score[offenseKey] += 1;
      applyPlusMinus(game, offenseKey, 1);
    }
    let rebounder = null;
    let offensiveRebound = false;
    if (!made && attempt === fta) {
      offensiveRebound = rng.chance(0.18);
      const rebKey = offensiveRebound ? offenseKey : defenseKey;
      rebounder = chooseRebounder(rng, onCourt(game, rebKey), offensiveRebound);
      addStat(game.box[rebKey], rebounder.id, "reb");
      addStat(game.box[rebKey], rebounder.id, offensiveRebound ? "orb" : "drb");
    }
    const lastAttempt = attempt === fta;
    const nextShot = !lastAttempt
      ? SHOT_CLOCK
      : made || !offensiveRebound
        ? SHOT_CLOCK
        : ORB_SHOT_CLOCK;
    // Free throws are dead-ball stoppages. The game clock stays where the foul left it.
    pushEvent(game, {
      type: "freethrow",
      period,
      clock: lastClock,
      shotClock: nextShot,
      shotClockNext: nextShot,
      offenseId: offense.id,
      defenseId: game.sides[defenseKey].id,
      shooterId: shooter.id,
      shooterName: shooter.short,
      foulerName: fouler.short,
      attempt,
      fta,
      made,
      rebounderId: rebounder?.id || null,
      rebounderName: rebounder?.short || null,
      offensiveRebound,
      scoreHome: game.score.home,
      scoreAway: game.score.away,
      duration: rng.float(1.6, 2.2),
      attackPositiveZ: attacksPositive(offenseKey),
      key: true,
    });
  }
  return { clock: lastClock, offensiveRebound: game.events[game.events.length - 1].offensiveRebound };
}

/**
 * Simulate one NBA-rules game. Always returns a winner.
 * Home/away only affect a small make-rate edge and the broadcast card.
 */
export function simulateGame({ home, away, seed, gameNumber = 1 }) {
  const rng = createRng(seed);
  const homeTeam = cloneTeam(home);
  const awayTeam = cloneTeam(away);
  for (const team of [homeTeam, awayTeam]) {
    for (const player of team.players) player.form = rng.float(0.9, 1.12);
  }
  const game = {
    seed,
    gameNumber,
    homeId: homeTeam.id,
    awayId: awayTeam.id,
    teams: { home: homeTeam, away: awayTeam, [homeTeam.id]: homeTeam, [awayTeam.id]: awayTeam },
    sides: { home: homeTeam, away: awayTeam },
    byId: { home: playerMap(homeTeam), away: playerMap(awayTeam) },
    lineup: {
      home: startersOf(homeTeam).map((p) => p.id),
      away: startersOf(awayTeam).map((p) => p.id),
    },
    stint: { home: {}, away: {} },
    rest: { home: {}, away: {} },
    score: { home: 0, away: 0 },
    box: { home: emptyTeamBox(homeTeam), away: emptyTeamBox(awayTeam) },
    events: [],
    periods: [],
    periodScores: { home: [], away: [] },
    timeouts: { home: 7, away: 7 },
    officialTimeout: {},
  };
  for (const side of ["home", "away"]) {
    for (const player of game.sides[side].players) {
      game.stint[side][player.id] = 0;
      game.rest[side][player.id] = 0;
    }
  }

  const tipWinner = rng.chance(0.5) ? "home" : "away";
  let offenseKey = tipWinner;
  pushEvent(game, {
    type: "tip",
    period: 1,
    clock: QUARTER_SECONDS,
    shotClock: SHOT_CLOCK,
    shotClockNext: SHOT_CLOCK,
    offenseId: game.sides[offenseKey].id,
    defenseId: game.sides[offenseKey === "home" ? "away" : "home"].id,
    winnerName: game.sides[tipWinner].name,
    scoreHome: 0,
    scoreAway: 0,
    duration: 2.4,
    key: true,
  });

  let period = 1;
  let safety = 0;

  while (safety++ < 40) {
    const length = periodLength(period);
    let clock = length;
    let shotClock = SHOT_CLOCK;
    let periodStartHome = game.score.home;
    let periodStartAway = game.score.away;
    let orbContinue = false;

    pushEvent(game, {
      type: "period",
      period,
      clock,
      shotClock,
      shotClockNext: shotClock,
      offenseId: game.sides[offenseKey].id,
      defenseId: game.sides[offenseKey === "home" ? "away" : "home"].id,
      scoreHome: game.score.home,
      scoreAway: game.score.away,
      duration: period === 1 ? 1.6 : 2.2,
      attackPositiveZ: attacksPositive(offenseKey),
      key: true,
    });

    while (clock > 0.05) {
      const defenseKey = offenseKey === "home" ? "away" : "home";
      const offense = game.sides[offenseKey];
      const defense = game.sides[defenseKey];
      const offenseFive = onCourt(game, offenseKey);
      const defenseFive = onCourt(game, defenseKey);
      const homeOffense = offenseKey === "home";

      const pace = rng.float(11.6, 17.4);
      let used = Math.min(clock, shotClock, pace);
      if (clock < 8 && rng.chance(0.35)) used = clock;
      used = Math.max(0.4, used);
      const startClock = clock;
      clock = Math.max(0, clock - used);
      shotClock = Math.max(0, shotClock - used);
      creditClock(game, used);

      const passer = choosePasser(rng, offenseFive);
      const shooter = chooseShooter(rng, offenseFive, passer);
      const defender = chooseDefender(rng, defenseFive, shooter);
      const scoreDiffBefore = game.score.home - game.score.away;

      // End-of-period heave if the horn is about to sound.
      const heave = clock <= 0.05 && startClock <= 2.2;

      const tovRate = clamp(0.112 - (avg(offenseFive, "playmaking") - 86) * 0.0015 + (avg(defenseFive, "defense") - 86) * 0.0011, 0.075, 0.16);
      const foulRate = 0.105;
      // A finisher attacking the rim does not cough the ball up with nobody there to take it.
      const rimAttack = shooter.ratings.finish >= 88 && shooter.ratings.athletic >= 84;
      const turnoverNow = !heave && rng.chance(rimAttack ? tovRate * 0.45 : tovRate);

      if (turnoverNow) {
        const steal = rng.chance(rimAttack ? 0.78 : 0.56);
        const stealer = steal ? chooseDefender(rng, defenseFive, shooter) : null;
        addStat(game.box[offenseKey], shooter.id, "tov");
        if (steal) addStat(game.box[defenseKey], stealer.id, "stl");
        pushEvent(game, {
          type: "turnover",
          period,
          clock,
          shotClock,
          shotClockNext: SHOT_CLOCK,
          startClock,
          shotClockStart: shotClock + used,
          offenseId: offense.id,
          defenseId: defense.id,
          passerId: passer.id,
          passerName: passer.short,
          shooterId: shooter.id,
          shooterName: shooter.short,
          steal,
          stealerId: stealer?.id || null,
          stealerName: stealer?.short || null,
          scoreHome: game.score.home,
          scoreAway: game.score.away,
          duration: rng.float(1.5, 2.3),
          attackPositiveZ: attacksPositive(offenseKey),
          key: false,
        });
        offenseKey = defenseKey;
        shotClock = SHOT_CLOCK;
        orbContinue = false;
        // A steal stays live. A dead-ball turnover is a substitution window.
        if (!steal) deadBallSubs(game, rng, period, clock, offenseKey, { shotClock: SHOT_CLOCK });
        maybeTimeout(game, rng, period, clock, offenseKey);
        continue;
      }

      if (!heave && rng.chance(foulRate)) {
        const fouler = defender;
        addStat(game.box[defenseKey], fouler.id, "pf");
        const andOne = rng.chance(0.18);
        // An and-one is a made basket through contact, usually a layup or dunk at the rim.
        // It is a three only when that made basket was actually released behind the line.
        let foulShotType;
        let foulSpot;
        if (andOne && shooter.ratings.three >= 90 && rng.chance(0.1)) {
          foulShotType = "three";
          foulSpot = shotLocation(rng, "three", shooter);
        } else if (andOne) {
          foulShotType = shooter.ratings.athletic >= 88 && shooter.ratings.finish >= 90 && rng.chance(0.42) ? "dunk" : "layup";
          foulSpot = shotLocation(rng, foulShotType, shooter);
        } else {
          foulShotType = shotProfile(rng, shooter, offense.id);
          foulSpot = shotLocation(rng, foulShotType, shooter);
        }
        const foulPoints = shotValue(foulShotType, foulSpot);
        const threeAttempt = foulPoints === 3;
        const fta = andOne ? 1 : threeAttempt ? 3 : 2;
        // Count the and-one before the foul is recorded. The scoreboard reads this event's score.
        // A made three-point and-one is worth 3, not 2.
        if (andOne) {
          addStat(game.box[offenseKey], shooter.id, "fga");
          addStat(game.box[offenseKey], shooter.id, "fgm");
          if (threeAttempt) {
            addStat(game.box[offenseKey], shooter.id, "tpa");
            addStat(game.box[offenseKey], shooter.id, "tpm");
          }
          addStat(game.box[offenseKey], shooter.id, "pts", foulPoints);
          game.score[offenseKey] += foulPoints;
          applyPlusMinus(game, offenseKey, foulPoints);
        }
        pushEvent(game, {
          type: "foul",
          period,
          clock,
          shotClock,
          shotClockNext: shotClock,
          startClock,
          shotClockStart: shotClock + used,
          offenseId: offense.id,
          defenseId: defense.id,
          shooterId: shooter.id,
          shooterName: shooter.short,
          foulerId: fouler.id,
          foulerName: fouler.short,
          fta,
          andOne,
          andOneMade: andOne,
          points: andOne ? foulPoints : 0,
          made: andOne,
          shotType: foulShotType === "dunk" || foulShotType === "layup" ? foulShotType : (foulPoints === 3 ? "three" : "mid"),
          shotSpot: foulSpot,
          scoreHome: game.score.home,
          scoreAway: game.score.away,
          duration: 1.5,
          attackPositiveZ: attacksPositive(offenseKey),
          highlight: andOne ? "and-one" : null,
          key: andOne,
        });
        const ft = shootFreeThrows(game, rng, offenseKey, shooter, fta, clock, period, fouler);
        clock = Math.min(clock, ft.clock);
        if (ft.offensiveRebound) {
          shotClock = ORB_SHOT_CLOCK;
          orbContinue = true;
        } else {
          offenseKey = defenseKey;
          shotClock = SHOT_CLOCK;
          orbContinue = false;
        }
        // Fouls and free throws stop the clock, so this is a legal substitution window.
        deadBallSubs(game, rng, period, clock, offenseKey, { shotClock });
        maybeTimeout(game, rng, period, clock, offenseKey);
        continue;
      }

      const shotType = heave ? "three" : shotProfile(rng, shooter, offense.id);
      const spot = shotLocation(rng, shotType, shooter);
      const passDistance = passer.id === shooter.id ? 0 : 8 + Math.abs(spot.x) * 0.35 + spot.zFromHoop * 0.15;
      if (!heave && passer.id !== shooter.id && !rng.chance(passSuccess(passer, passDistance))) {
        addStat(game.box[offenseKey], passer.id, "tov");
        pushEvent(game, {
          type: "turnover",
          period,
          clock,
          shotClock,
          shotClockNext: SHOT_CLOCK,
          startClock,
          shotClockStart: shotClock + used,
          offenseId: offense.id,
          defenseId: defense.id,
          passerId: passer.id,
          passerName: passer.short,
          shooterId: passer.id,
          shooterName: passer.short,
          steal: false,
          stealerId: null,
          stealerName: null,
          badPass: true,
          scoreHome: game.score.home,
          scoreAway: game.score.away,
          duration: rng.float(1.5, 2.2),
          attackPositiveZ: attacksPositive(offenseKey),
          key: false,
        });
        offenseKey = defenseKey;
        shotClock = SHOT_CLOCK;
        orbContinue = false;
        deadBallSubs(game, rng, period, clock, offenseKey, { shotClock: SHOT_CLOCK });
        continue;
      }
      const releaseType = shotType === "dunk" || shotType === "layup" ? shotType : (shotValue(shotType, spot) === 3 ? "three" : "mid");
      let chance = makeChance(releaseType, shooter, defender, homeOffense) + zoneAdjust(releaseType, spot.zone);
      chance = clamp(chance, 0.16, 0.95);
      if (heave) chance *= 0.18;
      // A made shot off a pass is an assist only when the passer actually delivered it.
      const passQuality = passer.id === shooter.id ? 0 : passer.ratings.playmaking;
      const blocked = !heave && (releaseType === "layup" || releaseType === "dunk" || releaseType === "mid") && rng.chance(clamp((defender.ratings.defense - 70) * 0.0022 + (shooter.pos === "C" ? 0.01 : 0.03), 0.015, 0.09));
      // A rejection is a miss. The shooter does not score on a blocked shot.
      const made = !blocked && rng.chance(chance);
      const points = shotValue(releaseType, spot);
      const scoredThree = made && points === 3;
      const assist = made && shooter.id !== passer.id && rng.chance(clamp(0.34 + passQuality / 220, 0.48, 0.9));

      addStat(game.box[offenseKey], shooter.id, "fga");
      if (points === 3) addStat(game.box[offenseKey], shooter.id, "tpa");
      if (made) {
        addStat(game.box[offenseKey], shooter.id, "fgm");
        if (scoredThree) addStat(game.box[offenseKey], shooter.id, "tpm");
        addStat(game.box[offenseKey], shooter.id, "pts", points);
        game.score[offenseKey] += points;
        applyPlusMinus(game, offenseKey, points);
        if (assist) addStat(game.box[offenseKey], passer.id, "ast");
      }

      let rebounder = null;
      let offensiveRebound = false;
      let blocker = blocked ? defender : null;
      if (blocked) addStat(game.box[defenseKey], defender.id, "blk");

      if (!made) {
        const orbRate = clamp(0.24 + (avg(offenseFive, "rebound") - avg(defenseFive, "rebound")) * 0.004, 0.16, 0.34);
        offensiveRebound = rng.chance(orbRate);
        const rebKey = offensiveRebound ? offenseKey : defenseKey;
        rebounder = chooseRebounder(rng, onCourt(game, rebKey), offensiveRebound);
        addStat(game.box[rebKey], rebounder.id, "reb");
        addStat(game.box[rebKey], rebounder.id, offensiveRebound ? "orb" : "drb");
      }

      const leadChange = made && Math.sign(scoreDiffBefore) !== Math.sign(game.score.home - game.score.away) && game.score.home !== game.score.away;
      const event = {
        type: "shot",
        period,
        clock,
        shotClock,
        shotClockNext: made || !offensiveRebound ? SHOT_CLOCK : Math.min(ORB_SHOT_CLOCK, Math.max(clock, 0.4)),
        startClock,
        shotClockStart: shotClock + used,
        offenseId: offense.id,
        defenseId: defense.id,
        passerId: passer.id,
        passerName: passer.short,
        shooterId: shooter.id,
        shooterName: shooter.short,
        shooterOverall: shooter.ratings.overall,
        defenderId: defender.id,
        shotType: releaseType,
        shotSpot: spot,
        made,
        blocked,
        blockerId: blocker?.id || null,
        blockerName: blocker?.short || null,
        points: made && !blocked ? points : 0,
        assist,
        rebounderId: rebounder?.id || null,
        rebounderName: rebounder?.short || null,
        offensiveRebound,
        leadChange,
        scoreHome: game.score.home,
        scoreAway: game.score.away,
        duration: releaseType === "three" ? rng.float(2.1, 2.8) : rng.float(1.7, 2.4),
        attackPositiveZ: attacksPositive(offenseKey),
        heave,
        key: false,
      };
      event.highlight = isHighlight(event, scoreDiffBefore, period, clock);
      event.key = Boolean(event.highlight) || leadChange || (period >= 4 && clock < 120 && Math.abs(game.score.home - game.score.away) <= 6);
      pushEvent(game, event);

      if (made || !offensiveRebound) {
        offenseKey = defenseKey;
        shotClock = SHOT_CLOCK;
        orbContinue = false;
        // A timeout is a dead-ball stoppage after the basket or the defensive rebound.
        maybeTimeout(game, rng, period, clock, offenseKey);
      } else {
        shotClock = Math.min(ORB_SHOT_CLOCK, Math.max(clock, 0.4));
        orbContinue = true;
      }
      // Made baskets and rebounds stay live. No substitution here.
    }

    game.periodScores.home.push(game.score.home - periodStartHome);
    game.periodScores.away.push(game.score.away - periodStartAway);
    game.periods.push(period);
    pushEvent(game, {
      type: "period_end",
      period,
      clock: 0,
      shotClock: 0,
      shotClockNext: SHOT_CLOCK,
      offenseId: game.sides[offenseKey].id,
      defenseId: game.sides[offenseKey === "home" ? "away" : "home"].id,
      scoreHome: game.score.home,
      scoreAway: game.score.away,
      duration: 2.4,
      key: true,
    });

    const tied = game.score.home === game.score.away;
    if (period >= 4 && !tied) break;
    if (period >= 4 + MAX_OT && tied) {
      // Sudden-death possessions so a game cannot remain tied.
      let sudden = 0;
      const beforeHome = game.score.home;
      const beforeAway = game.score.away;
      while (game.score.home === game.score.away && sudden++ < 30) {
        const key = sudden % 2 === 0 ? "home" : "away";
        const five = onCourt(game, key);
        const shooter = chooseShooter(rng, five, five[0]);
        addStat(game.box[key], shooter.id, "fga");
        addStat(game.box[key], shooter.id, "fgm");
        addStat(game.box[key], shooter.id, "pts", 2);
        game.score[key] += 2;
        applyPlusMinus(game, key, 2);
        pushEvent(game, {
          type: "shot",
          period,
          clock: 0,
          shotClock: 0,
          offenseId: game.sides[key].id,
          defenseId: game.sides[key === "home" ? "away" : "home"].id,
          shooterId: shooter.id,
          shooterName: shooter.short,
          passerId: shooter.id,
          passerName: shooter.short,
          shotType: "layup",
          shotSpot: { x: 1.2, zFromHoop: 2.2, zone: "rim" },
          made: true,
          points: 2,
          assist: false,
          scoreHome: game.score.home,
          scoreAway: game.score.away,
          duration: 2,
          attackPositiveZ: attacksPositive(key),
          highlight: "buzzer",
          key: true,
          suddenDeath: true,
        });
      }
      const last = game.periodScores.home.length - 1;
      game.periodScores.home[last] += game.score.home - beforeHome;
      game.periodScores.away[last] += game.score.away - beforeAway;
      break;
    }
    period += 1;
    offenseKey = period % 2 === 1 ? "home" : "away";
    deadBallSubs(game, rng, period, periodLength(period), offenseKey, { periodBreak: true, shotClock: SHOT_CLOCK });
    void orbContinue;
  }

  for (const side of ["home", "away"]) {
    for (const p of game.sides[side].players) {
      const line = game.box[side].players[p.id];
      line.min = Math.round(line.sec / 60);
    }
  }

  const winnerKey = game.score.home > game.score.away ? "home" : "away";
  const loserKey = winnerKey === "home" ? "away" : "home";
  pushEvent(game, {
    type: "game_end",
    period,
    clock: 0,
    shotClock: 0,
    offenseId: game.sides[winnerKey].id,
    defenseId: game.sides[loserKey].id,
    winnerId: game.sides[winnerKey].id,
    loserId: game.sides[loserKey].id,
    winnerName: game.sides[winnerKey].name,
    loserName: game.sides[loserKey].name,
    scoreHome: game.score.home,
    scoreAway: game.score.away,
    duration: 3.2,
    key: true,
  });

  return {
    seed,
    gameNumber,
    homeId: homeTeam.id,
    awayId: awayTeam.id,
    home: homeTeam,
    away: awayTeam,
    scoreHome: game.score.home,
    scoreAway: game.score.away,
    winnerId: game.sides[winnerKey].id,
    loserId: game.sides[loserKey].id,
    periods: game.periods.slice(),
    overtime: Math.max(0, period - 4),
    periodScores: game.periodScores,
    box: game.box,
    events: game.events,
    formatClock,
    periodLabel,
  };
}

export function validateGame(game) {
  const errors = [];
  if (game.scoreHome === game.scoreAway) errors.push("game ended tied");
  if (game.periods.length < 4) errors.push("fewer than four periods");
  if (game.scoreHome > game.scoreAway && game.winnerId !== game.homeId) errors.push("winner mismatch");
  if (game.scoreAway > game.scoreHome && game.winnerId !== game.awayId) errors.push("winner mismatch");
  const sumH = game.periodScores.home.reduce((a, b) => a + b, 0);
  const sumA = game.periodScores.away.reduce((a, b) => a + b, 0);
  if (sumH !== game.scoreHome || sumA !== game.scoreAway) errors.push("period scores do not sum to final");
  const clockSeconds = game.periods.reduce((sum, period) => sum + (period <= 4 ? QUARTER_SECONDS : OT_SECONDS), 0);
  for (const side of ["home", "away"]) {
    const box = game.box[side];
    const pts = Object.values(box.players).reduce((s, p) => s + p.pts, 0);
    const reb = Object.values(box.players).reduce((s, p) => s + p.reb, 0);
    const ast = Object.values(box.players).reduce((s, p) => s + p.ast, 0);
    const sec = Object.values(box.players).reduce((s, p) => s + p.sec, 0);
    if (pts !== box.pts) errors.push(`${side} player points ${pts} != team ${box.pts}`);
    if (reb !== box.reb) errors.push(`${side} rebound mismatch`);
    if (ast !== box.ast) errors.push(`${side} assist mismatch`);
    if (Math.abs(sec - clockSeconds * 5) > 3) errors.push(`${side} minutes ${sec} != ${clockSeconds * 5}`);
    const teamScore = side === "home" ? game.scoreHome : game.scoreAway;
    if (box.pts !== teamScore) errors.push(`${side} box points ${box.pts} != score ${teamScore}`);
    for (const p of Object.values(box.players)) {
      if (p.pts < 0 || p.reb < 0 || p.ast < 0 || p.fga < p.fgm || p.tpa < p.tpm || p.fta < p.ftm) {
        errors.push(`${side} ${p.name} impossible line`);
      }
      if (p.pts !== p.fgm * 2 + p.tpm + p.ftm) errors.push(`${side} ${p.name} scoring identity failed`);
    }
  }
  if (game.periods.length === 4 && game.periodScores.home.length !== 4) errors.push("period count mismatch");
  for (const event of game.events) {
    if (!event.lineup) {
      errors.push("event missing lineup");
      break;
    }
    if (event.lineup.home.length !== 5 || event.lineup.away.length !== 5) errors.push("lineup is not five");
    if (new Set(event.lineup.home).size !== 5 || new Set(event.lineup.away).size !== 5) errors.push("duplicate player on court");
    if (event.attackPositiveZ != null) {
      const offenseAttacksPositive = event.offenseId === game.homeId;
      if (event.attackPositiveZ !== offenseAttacksPositive) errors.push("scored at the defended basket");
    }
    if ((event.type === "shot" || (event.type === "foul" && event.andOneMade)) && event.shotSpot) {
      const expect = event.shotType === "dunk" || event.shotType === "layup" ? 2 : (isThreePointSpot(event.shotSpot) ? 3 : 2);
      if (event.blocked && (event.made || event.points)) errors.push("blocked shot scored");
      if (event.made && event.points !== expect) errors.push(`shot value ${event.points} != ${expect}`);
      if (event.shotType === "three" && expect !== 3) errors.push("three released inside the arc");
      if ((event.shotType === "dunk" || event.shotType === "layup") && event.points && event.points !== 2) errors.push("dunk or layup not worth 2");
      if ((event.shotType === "dunk" || event.shotType === "layup") && event.shotSpot.zFromHoop > 6) errors.push("rim finish released away from the basket");
      if (event.andOneMade && event.fta !== 1) errors.push("and-one without one free throw");
      if (event.andOneMade && event.points === 3 && !isThreePointSpot(event.shotSpot)) errors.push("and-one scored as three from inside the arc");
    }
    if (event.type === "timeout" && event.clock <= 0) errors.push("timeout after the horn");
  }
  return errors;
}

export { formatClock, periodLabel };

import { createRng } from "./rng.js";
import { cloneTeam } from "./data.js";

export const QUARTER_SECONDS = 12 * 60;
export const OT_SECONDS = 5 * 60;
export const SHOT_CLOCK = 24;
export const ORB_SHOT_CLOCK = 14;
export const MAX_OT = 12;

const EMPTY_LINE = () => ({
  min: 0, pts: 0, reb: 0, orb: 0, drb: 0, ast: 0, stl: 0, blk: 0, tov: 0, pf: 0,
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
  // Each team attacks the same basket for the whole game.
  // No switch between quarters, at halftime, in overtime, or during a possession.
  return "home";
}

function chooseShooter(rng, team, passer) {
  return rng.weighted(team.players, (p) => {
    const star = p.ratings.usage;
    const hot = p.id === passer.id ? 0.72 : 1;
    return star * hot;
  });
}

function choosePasser(rng, team) {
  return rng.weighted(team.players, (p) => p.ratings.playmaking * 1.15 + p.ratings.usage * 0.12);
}

function chooseRebounder(rng, team, offense) {
  return rng.weighted(team.players, (p) => {
    const posBoost = p.pos === "C" ? 1.25 : p.pos === "PF" ? 1.12 : p.pos === "PG" ? 0.72 : 0.9;
    return p.ratings.rebound * posBoost * (offense ? 0.85 : 1);
  });
}

function chooseDefender(rng, team, shooter) {
  const same = team.players.find((p) => p.pos === shooter.pos);
  if (same && rng.chance(0.62)) return same;
  return rng.weighted(team.players, (p) => p.ratings.defense);
}

function shotProfile(rng, shooter, teamId) {
  const r = shooter.ratings;
  const eraThree = teamId === "solstice" ? 0.05 : -0.03;
  let threeShare = clamp((r.three - 40) / 90 + eraThree, 0.04, 0.62);
  if (shooter.pos === "C" && r.three < 70) threeShare *= 0.35;
  if (shooter.pos === "PG" || shooter.pos === "SG") threeShare += 0.04;

  const roll = rng();
  if (roll < threeShare) return "three";
  if (roll < threeShare + 0.34 + (r.finish - 70) / 400) {
    return r.athletic > 90 && rng.chance(0.38) ? "dunk" : "layup";
  }
  return "mid";
}

function makeChance(shotType, shooter, defender, homeOffense) {
  const r = shooter.ratings;
  const d = defender.ratings.defense;
  let base;
  if (shotType === "dunk") base = 0.88;
  else if (shotType === "layup") base = 0.62;
  else if (shotType === "mid") base = 0.455;
  else base = 0.372;

  const skill = shotType === "three" ? r.three : shotType === "mid" ? r.mid : r.finish;
  const skillAdj = (skill - 80) * 0.0044;
  const defAdj = (d - 84) * -0.0036;
  const homeAdj = homeOffense ? 0.018 : 0;
  const formAdj = ((shooter.form || 1) - 1) * 0.22;
  return clamp(base + skillAdj + defAdj + homeAdj + formAdj, 0.18, 0.95);
}

function ftChance(shooter) {
  return clamp(0.55 + shooter.ratings.ft * 0.004, 0.52, 0.94);
}

function isHighlight(event, scoreDiffBefore, period, clock) {
  if (event.type === "shot" && event.made && event.shotType === "dunk") return "poster";
  if (event.type === "shot" && event.made && event.shotType === "three" && event.shooterOverall >= 94) return "deep-three";
  if (event.type === "shot" && event.andOne) return "and-one";
  if (event.type === "shot" && event.made && clock <= 2.4 && Math.abs(scoreDiffBefore) <= 3) return "buzzer";
  if (event.leadChange && period >= 4) return "lead-change";
  if (event.type === "block") return "block";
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
      const where = event.shotType === "three" ? "from deep" : event.shotType === "dunk" ? "with the flush" : event.shotType === "layup" ? "at the rim" : "from the midrange";
      if (event.made) {
        const helper = event.assist ? ` ${passer} with the assist.` : "";
        const bang = event.shotType === "dunk" ? "Hammered home." : event.shotType === "three" ? "Splash." : "Good.";
        return `${shooter} ${where}. ${bang}${helper}`;
      }
      if (event.blocked) return `${shooter} ${where} — rejected by ${event.blockerName}.`;
      return `${shooter} ${where} — no good. ${event.rebounderName} ${event.offensiveRebound ? "keeps it alive" : "cleans the glass"} for ${event.offensiveRebound ? off.short : def.short}.`;
    }
    case "turnover":
      return event.steal
        ? `${event.stealerName} jumps the lane. ${shooter} turns it over.`
        : `${shooter} coughs it up. ${def.short} ball.`;
    case "foul":
      return `${event.foulerName} fouls ${shooter}. ${event.fta} free throws.`;
    case "freethrow":
      return `${shooter} at the line, ${event.attempt} of ${event.fta}. ${event.made ? "Good." : "No good."}${event.rebounderName ? ` ${event.rebounderName} rebounds.` : ""}`;
    case "period_end":
      return `End of ${periodLabel(event.period)}. ${teams.home.short} ${event.scoreHome}, ${teams.away.short} ${event.scoreAway}.`;
    case "game_end":
      return `Final. ${event.winnerName} ${Math.max(event.scoreHome, event.scoreAway)}, ${event.loserName} ${Math.min(event.scoreHome, event.scoreAway)}.`;
    default:
      return event.text || "";
  }
}

function pushEvent(game, event) {
  event.index = game.events.length;
  event.text = commentary(event, game.teams);
  game.events.push(event);
  return event;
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
    }
    let rebounder = null;
    let offensiveRebound = false;
    if (!made && attempt === fta) {
      offensiveRebound = rng.chance(0.18);
      const rebTeam = offensiveRebound ? offense : game.sides[defenseKey];
      const rebKey = offensiveRebound ? offenseKey : defenseKey;
      rebounder = chooseRebounder(rng, rebTeam, offensiveRebound);
      addStat(game.box[rebKey], rebounder.id, "reb");
      addStat(game.box[rebKey], rebounder.id, offensiveRebound ? "orb" : "drb");
    }
    // Free throws are dead-ball stoppages. The game clock stays where the foul left it.
    pushEvent(game, {
      type: "freethrow",
      period,
      clock: lastClock,
      shotClock: 0,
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
      key: true,
    });
    if (made && attempt === fta) {
      // possession ends
    }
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
    score: { home: 0, away: 0 },
    box: { home: emptyTeamBox(homeTeam), away: emptyTeamBox(awayTeam) },
    events: [],
    periods: [],
    periodScores: { home: [], away: [] },
  };

  const tipWinner = rng.chance(0.5) ? "home" : "away";
  let offenseKey = tipWinner;
  pushEvent(game, {
    type: "tip",
    period: 1,
    clock: QUARTER_SECONDS,
    shotClock: SHOT_CLOCK,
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
      offenseId: game.sides[offenseKey].id,
      defenseId: game.sides[offenseKey === "home" ? "away" : "home"].id,
      scoreHome: game.score.home,
      scoreAway: game.score.away,
      duration: period === 1 ? 1.6 : 2.2,
      key: true,
    });

    while (clock > 0.05) {
      const defenseKey = offenseKey === "home" ? "away" : "home";
      const offense = game.sides[offenseKey];
      const defense = game.sides[defenseKey];
      const homeOffense = offenseKey === "home";

      const pace = offense.id === "solstice" ? rng.float(11.2, 16.8) : rng.float(12.4, 18.2);
      let used = Math.min(clock, shotClock, pace);
      if (clock < 8 && rng.chance(0.35)) used = clock;
      used = Math.max(0.4, used);
      const startClock = clock;
      clock = Math.max(0, clock - used);
      shotClock = Math.max(0, shotClock - used);

      const passer = choosePasser(rng, offense);
      const shooter = chooseShooter(rng, offense, passer);
      const defender = chooseDefender(rng, defense, shooter);
      const scoreDiffBefore = game.score.home - game.score.away;

      // End-of-period heave if the horn is about to sound.
      const heave = clock <= 0.05 && startClock <= 2.2;

      const tovRate = clamp(0.112 - (avg(offense.players, "playmaking") - 86) * 0.0015 + (avg(defense.players, "defense") - 86) * 0.0011, 0.075, 0.16);
      const foulRate = 0.105;

      if (!heave && rng.chance(tovRate)) {
        const steal = rng.chance(0.56);
        const stealer = steal ? chooseDefender(rng, defense, shooter) : null;
        addStat(game.box[offenseKey], shooter.id, "tov");
        if (steal) addStat(game.box[defenseKey], stealer.id, "stl");
        pushEvent(game, {
          type: "turnover",
          period,
          clock,
          shotClock: 0,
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
          attackPositiveZ: offenseEnds(period) === offenseKey,
          key: false,
        });
        offenseKey = defenseKey;
        shotClock = SHOT_CLOCK;
        orbContinue = false;
        continue;
      }

      if (!heave && rng.chance(foulRate)) {
        const fouler = defender;
        addStat(game.box[defenseKey], fouler.id, "pf");
        const threeAttempt = rng.chance(offense.id === "solstice" ? 0.28 : 0.16);
        const andOne = rng.chance(0.18);
        const fta = andOne ? 1 : threeAttempt ? 3 : 2;
        pushEvent(game, {
          type: "foul",
          period,
          clock,
          shotClock: 0,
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
          scoreHome: game.score.home,
          scoreAway: game.score.away,
          duration: 1.5,
          attackPositiveZ: offenseEnds(period) === offenseKey,
          highlight: andOne ? "and-one" : null,
          key: andOne,
        });
        if (andOne) {
          addStat(game.box[offenseKey], shooter.id, "fga");
          addStat(game.box[offenseKey], shooter.id, "fgm");
          addStat(game.box[offenseKey], shooter.id, "pts", 2);
          game.score[offenseKey] += 2;
          game.events[game.events.length - 1].andOneMade = true;
        }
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
        continue;
      }

      const shotType = heave ? "three" : shotProfile(rng, shooter, offense.id);
      let chance = makeChance(shotType, shooter, defender, homeOffense);
      if (heave) chance *= 0.18;
      const blocked = !heave && (shotType === "layup" || shotType === "dunk" || shotType === "mid") && rng.chance(clamp((defender.ratings.defense - 70) * 0.0022 + (shooter.pos === "C" ? 0.01 : 0.03), 0.015, 0.09));
      const made = !blocked && rng.chance(chance);
      const points = shotType === "three" ? 3 : 2;
      const assist = made && shooter.id !== passer.id && rng.chance(clamp(0.42 + passer.ratings.playmaking / 280, 0.46, 0.86));

      addStat(game.box[offenseKey], shooter.id, "fga");
      if (shotType === "three") addStat(game.box[offenseKey], shooter.id, "tpa");
      if (made) {
        addStat(game.box[offenseKey], shooter.id, "fgm");
        if (shotType === "three") addStat(game.box[offenseKey], shooter.id, "tpm");
        addStat(game.box[offenseKey], shooter.id, "pts", points);
        game.score[offenseKey] += points;
        if (assist) addStat(game.box[offenseKey], passer.id, "ast");
      }

      let rebounder = null;
      let offensiveRebound = false;
      let blocker = blocked ? defender : null;
      if (blocked) addStat(game.box[defenseKey], defender.id, "blk");

      if (!made) {
        const orbRate = clamp(0.24 + (avg(offense.players, "rebound") - avg(defense.players, "rebound")) * 0.004, 0.16, 0.34);
        offensiveRebound = rng.chance(orbRate);
        const rebKey = offensiveRebound ? offenseKey : defenseKey;
        rebounder = chooseRebounder(rng, game.sides[rebKey], offensiveRebound);
        addStat(game.box[rebKey], rebounder.id, "reb");
        addStat(game.box[rebKey], rebounder.id, offensiveRebound ? "orb" : "drb");
      }

      const leadChange = made && Math.sign(scoreDiffBefore) !== Math.sign(game.score.home - game.score.away) && game.score.home !== game.score.away;
      const event = {
        type: blocked ? "block" : "shot",
        period,
        clock,
        shotClock: 0,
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
        shotType,
        made,
        blocked,
        blockerId: blocker?.id || null,
        blockerName: blocker?.short || null,
        points: made ? points : 0,
        assist,
        rebounderId: rebounder?.id || null,
        rebounderName: rebounder?.short || null,
        offensiveRebound,
        leadChange,
        scoreHome: game.score.home,
        scoreAway: game.score.away,
        duration: shotType === "three" ? rng.float(2.1, 2.8) : rng.float(1.7, 2.4),
        attackPositiveZ: offenseEnds(period) === offenseKey,
        heave,
        key: false,
      };
      event.highlight = isHighlight(event, scoreDiffBefore, period, clock);
      event.key = Boolean(event.highlight) || leadChange || (period >= 4 && clock < 120 && Math.abs(game.score.home - game.score.away) <= 6);
      if (blocked) {
        event.type = "shot";
        event.blocked = true;
      }
      pushEvent(game, event);

      if (made || !offensiveRebound) {
        offenseKey = defenseKey;
        shotClock = SHOT_CLOCK;
        orbContinue = false;
      } else {
        shotClock = Math.min(ORB_SHOT_CLOCK, Math.max(clock, 0.4));
        orbContinue = true;
      }
    }

    game.periodScores.home.push(game.score.home - periodStartHome);
    game.periodScores.away.push(game.score.away - periodStartAway);
    game.periods.push(period);
    pushEvent(game, {
      type: "period_end",
      period,
      clock: 0,
      shotClock: 0,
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
        const shooter = chooseShooter(rng, game.sides[key], game.sides[key].players[0]);
        addStat(game.box[key], shooter.id, "fga");
        addStat(game.box[key], shooter.id, "fgm");
        addStat(game.box[key], shooter.id, "pts", 2);
        game.score[key] += 2;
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
          made: true,
          points: 2,
          assist: false,
          scoreHome: game.score.home,
          scoreAway: game.score.away,
          duration: 2,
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
    void orbContinue;
  }

  // Minutes: five-man units play the whole night.
  const minutes = 48 + Math.max(0, period - 4) * 5;
  for (const side of ["home", "away"]) {
    for (const p of game.sides[side].players) game.box[side].players[p.id].min = minutes;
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
  for (const side of ["home", "away"]) {
    const box = game.box[side];
    const pts = Object.values(box.players).reduce((s, p) => s + p.pts, 0);
    const reb = Object.values(box.players).reduce((s, p) => s + p.reb, 0);
    const ast = Object.values(box.players).reduce((s, p) => s + p.ast, 0);
    if (pts !== box.pts) errors.push(`${side} player points ${pts} != team ${box.pts}`);
    if (reb !== box.reb) errors.push(`${side} rebound mismatch`);
    if (ast !== box.ast) errors.push(`${side} assist mismatch`);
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
  return errors;
}

export { formatClock, periodLabel };

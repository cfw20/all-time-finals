import { DEMO_MATCHUP, teamById, teamPower } from "./data.js";
import { simulateGame, validateGame } from "./engine.js";
import { hashSeed } from "./rng.js";

export const HOME_PATTERN = DEMO_MATCHUP.homePattern;

export function homeSideForGame(gameNumber) {
  if (gameNumber < 1 || gameNumber > 7) throw new Error(`Invalid game number ${gameNumber}`);
  return HOME_PATTERN[gameNumber - 1];
}

export function resolveHomeAway(gameNumber, higherSeed, lowerSeed) {
  const side = homeSideForGame(gameNumber);
  return side === "higher"
    ? { home: higherSeed, away: lowerSeed, homeSeed: "higher" }
    : { home: lowerSeed, away: higherSeed, homeSeed: "lower" };
}

export function seriesMvp(series) {
  const totals = {};
  for (const game of series.games) {
    for (const side of ["home", "away"]) {
      const teamId = game[side].id;
      for (const line of Object.values(game.box[side].players)) {
        if (!totals[line.id]) {
          totals[line.id] = {
            id: line.id,
            name: line.name,
            teamId,
            pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, games: 0,
          };
        }
        totals[line.id].pts += line.pts;
        totals[line.id].reb += line.reb;
        totals[line.id].ast += line.ast;
        totals[line.id].stl += line.stl;
        totals[line.id].blk += line.blk;
        totals[line.id].games += 1;
      }
    }
  }
  const champ = series.championId;
  const ranked = Object.values(totals).map((p) => {
    const score = p.pts + p.reb * 1.2 + p.ast * 1.5 + p.stl * 2 + p.blk * 2 + (p.teamId === champ ? 12 : 0);
    return { ...p, score, ppg: p.pts / p.games, rpg: p.reb / p.games, apg: p.ast / p.games };
  }).sort((a, b) => b.score - a.score);
  return ranked[0];
}

export function simulateSeries({ seed = 2026, higherSeedId = DEMO_MATCHUP.higherSeedId, lowerSeedId = DEMO_MATCHUP.lowerSeedId } = {}) {
  const higherSeed = teamById(higherSeedId);
  const lowerSeed = teamById(lowerSeedId);
  const series = {
    seed,
    higherSeedId,
    lowerSeedId,
    higherSeed,
    lowerSeed,
    wins: { [higherSeedId]: 0, [lowerSeedId]: 0 },
    games: [],
    championId: null,
    homePattern: HOME_PATTERN.slice(),
  };

  for (let gameNumber = 1; gameNumber <= 7; gameNumber++) {
    if (series.wins[higherSeedId] === 4 || series.wins[lowerSeedId] === 4) break;
    const { home, away } = resolveHomeAway(gameNumber, higherSeed, lowerSeed);
    const gameSeed = hashSeed(`${seed}:g${gameNumber}:${home.id}:${away.id}`);
    const game = simulateGame({ home, away, seed: gameSeed, gameNumber });
    const errors = validateGame(game);
    if (errors.length) {
      const err = new Error(`Game ${gameNumber} failed validation: ${errors.join("; ")}`);
      err.errors = errors;
      err.game = game;
      throw err;
    }
    series.games.push(game);
    series.wins[game.winnerId] += 1;
  }

  if (series.wins[higherSeedId] === 4) series.championId = higherSeedId;
  else if (series.wins[lowerSeedId] === 4) series.championId = lowerSeedId;
  else throw new Error("Series ended without a champion");

  series.mvp = seriesMvp(series);
  series.higherPower = teamPower(higherSeed);
  series.lowerPower = teamPower(lowerSeed);
  return series;
}

export function validateSeries(series) {
  const errors = [];
  const hi = series.higherSeedId;
  const lo = series.lowerSeedId;
  if (series.wins[hi] !== 4 && series.wins[lo] !== 4) errors.push("series did not end at four wins");
  if (series.wins[hi] === 4 && series.wins[lo] === 4) errors.push("both teams have four wins");
  if (series.games.length < 4 || series.games.length > 7) errors.push(`game count ${series.games.length}`);
  if (series.wins[hi] + series.wins[lo] !== series.games.length) errors.push("wins do not match games");
  const last = series.games[series.games.length - 1];
  if (last && series.wins[last.winnerId] !== 4) errors.push("series continued after a team reached four, or ended early");
  series.games.forEach((game, i) => {
    const n = i + 1;
    const expected = resolveHomeAway(n, series.higherSeed, series.lowerSeed);
    if (game.homeId !== expected.home.id || game.awayId !== expected.away.id) {
      errors.push(`game ${n} home pattern wrong: ${game.homeId} vs ${game.awayId}`);
    }
    if (game.scoreHome === game.scoreAway) errors.push(`game ${n} tied`);
    errors.push(...validateGame(game).map((e) => `game ${n}: ${e}`));
  });
  if (!series.championId) errors.push("missing champion");
  if (!series.mvp) errors.push("missing MVP");
  return errors;
}

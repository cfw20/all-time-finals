import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { simulateGame, validateGame } from "../js/engine.js";
import { TEAMS } from "../js/data.js";
import { homeSideForGame, resolveHomeAway, simulateSeries, validateSeries } from "../js/series.js";

test("NBA Finals home pattern is 2-2-1-1-1", () => {
  assert.deepEqual(
    [1, 2, 3, 4, 5, 6, 7].map(homeSideForGame),
    ["higher", "higher", "lower", "lower", "higher", "lower", "higher"]
  );
  const hi = TEAMS.crown;
  const lo = TEAMS.solstice;
  assert.equal(resolveHomeAway(1, hi, lo).home.id, "crown");
  assert.equal(resolveHomeAway(3, hi, lo).home.id, "solstice");
  assert.equal(resolveHomeAway(6, hi, lo).home.id, "solstice");
  assert.equal(resolveHomeAway(7, hi, lo).home.id, "crown");
});

test("a regulation game has four quarters and a winner", () => {
  const game = simulateGame({ home: TEAMS.crown, away: TEAMS.solstice, seed: 77, gameNumber: 1 });
  assert.equal(validateGame(game).length, 0);
  assert.ok(game.periods.length >= 4);
  assert.notEqual(game.scoreHome, game.scoreAway);
  assert.equal(game.periodScores.home.length, game.periods.length);
});

test("tied games continue through overtime until there is a winner", () => {
  let found = 0;
  for (let i = 1; i <= 800 && found < 3; i++) {
    const game = simulateGame({ home: TEAMS.crown, away: TEAMS.solstice, seed: 4000 + i * 29, gameNumber: 2 });
    const regHome = game.periodScores.home.slice(0, 4).reduce((a, b) => a + b, 0);
    const regAway = game.periodScores.away.slice(0, 4).reduce((a, b) => a + b, 0);
    if (regHome === regAway) {
      found++;
      assert.ok(game.overtime >= 1);
      assert.ok(game.periods.length >= 5);
      assert.notEqual(game.scoreHome, game.scoreAway);
      assert.equal(validateGame(game).length, 0);
    }
  }
  assert.ok(found >= 1, "expected at least one overtime game in the sample");
});

test("many series finish at four wins with no ties and the correct hosts", () => {
  const lengths = { 4: 0, 5: 0, 6: 0, 7: 0 };
  let crown = 0;
  for (let i = 1; i <= 120; i++) {
    const series = simulateSeries({ seed: 100 + i * 17 });
    const errors = validateSeries(series);
    assert.deepEqual(errors, []);
    assert.ok(series.games.length >= 4 && series.games.length <= 7);
    assert.equal(series.wins[series.championId], 4);
    const loser = series.championId === "crown" ? "solstice" : "crown";
    assert.ok(series.wins[loser] < 4);
    lengths[series.games.length]++;
    if (series.championId === "crown") crown++;
    series.games.forEach((game, idx) => {
      const expected = resolveHomeAway(idx + 1, TEAMS.crown, TEAMS.solstice);
      assert.equal(game.homeId, expected.home.id);
      assert.equal(game.awayId, expected.away.id);
      assert.notEqual(game.scoreHome, game.scoreAway);
    });
  }
  assert.ok(crown > 10 && crown < 110, `series split too lopsided: crown ${crown}/120`);
  assert.ok(lengths[4] + lengths[5] + lengths[6] + lengths[7] === 120);
});

test("the broadcast page has fast-forward and no mid-game skip-to-result control", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
  assert.match(html, /data-speed="1"/);
  assert.match(html, /data-speed="2"/);
  assert.match(html, /data-speed="4"/);
  assert.match(html, /Pause/);
  assert.match(html, /id="btnPlay"/);
  assert.doesNotMatch(html, /skip to (the )?result/i);
  assert.doesNotMatch(html, /sim to end/i);
  assert.doesNotMatch(html, /id="btnSkip"/);
  assert.match(main, /Watch full game/);
  assert.match(main, /Skip entire game/);
  assert.match(main, /id="btnSkipGame"/);
  assert.match(main, /cameraOption: "b"/);
  assert.doesNotMatch(main, /params.get\("cam"\)/);
  assert.doesNotMatch(html, /id="btnSkipGame"/);
  const court = readFileSync(new URL("../js/court.js", import.meta.url), "utf8");
  assert.doesNotMatch(court, /CSS2D/);
  assert.doesNotMatch(court, /player-label/);
  assert.match(court, /let cameraOption = "b"/);
  assert.match(court, /cameraOption === "b"/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { simulateGame, validateGame } from "../js/engine.js";
import { gameWatchSeconds, watchSeconds } from "../js/playback.js";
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

test("the broadcast page has play and pause and no mid-game skip-to-result control", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
  assert.doesNotMatch(html, /data-speed="1"/);
  assert.doesNotMatch(html, /data-speed="2"/);
  assert.doesNotMatch(html, /data-speed="4"/);
  assert.doesNotMatch(html, />2x</);
  assert.doesNotMatch(html, />4x</);
  assert.doesNotMatch(main, /change speed/);
  assert.doesNotMatch(main, /dataset\.speed/);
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
  assert.match(main, /watchSeconds/);
  assert.match(main, /Math\.min\(250, now - last\) \* state\.speed/);
  assert.match(court, /Math\.min\(0\.25, clock\.getDelta\(\)\)/);
  assert.match(court, /rawDt \* playbackRate\(\)/);
  assert.match(court, /17 \* dt/);
  assert.match(court, /moveSpeed/);
  assert.match(court, /data\.stepped/);
  assert.match(court, /speed > 2\.6/);
  assert.match(court, /travelWindow/);
  assert.match(court, /net > 1\.05/);
  assert.match(court, /showMadeShot/);
  assert.match(court, /face-project/);
  assert.match(main, /shown.passerId === event.passerId/);
  assert.match(court, /dropThroughRim/);
  assert.match(court, /finishMake/);
  assert.doesNotMatch(court, /const moving = speed > 0\.12/);
  assert.match(court, /elbowBend = moving \? -1\.18 : -0\.78/);
  assert.match(court, /setNetDeformed/);
  assert.match(court, /netShake - dt \/ 1\.15/);
  assert.doesNotMatch(court, /net\.rotation\.z = wave/);
  assert.match(court, /gap >= 2\.55/);
  assert.doesNotMatch(court, /defenderFig\.position\.x = nx/);
  assert.match(court, /radius \+ 0\.015/);
  assert.doesNotMatch(court, /elbowL = 0\.48/);
  assert.doesNotMatch(main, /Math\.min\(state\.speed, 2\)/);
});

test("a live possession lasts as long as the game clock it uses", () => {
  const plan = watchSeconds({
    type: "shot",
    made: false,
    startClock: 700,
    clock: 686,
  });
  assert.equal(plan.live, 14);
  assert.equal(plan.stop, 0);
  assert.equal(plan.total, 14);
});

test("a road win is credited to the team with the higher score", () => {
  const game = simulateGame({ home: TEAMS.solstice, away: TEAMS.crown, seed: 4242, gameNumber: 3 });
  const winnerId = game.scoreHome > game.scoreAway ? game.homeId : game.awayId;
  assert.equal(game.winnerId, winnerId);
  const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
  assert.match(main, /function winnerOf/);
  assert.match(main, /Crown \$\{crown\}, Solstice \$\{solstice\}/);
  assert.match(main, /New series/);
  assert.match(main, /wins the series/);
});

test("each free throw is its own attempt and the court shoots it at the line", () => {
  const game = simulateGame({ home: TEAMS.crown, away: TEAMS.solstice, seed: 20261224, gameNumber: 1 });
  const trips = [];
  for (let i = 0; i < game.events.length; i++) {
    if (game.events[i].type !== "foul") continue;
    const fta = game.events[i].fta;
    const attempts = game.events.slice(i + 1, i + 1 + fta);
    assert.equal(attempts.length, fta);
    assert.ok(attempts.every((event) => event.type === "freethrow"));
    assert.deepEqual(attempts.map((event) => event.attempt), attempts.map((_, n) => n + 1));
    assert.ok(fta === 1 || fta === 2 || fta === 3);
    trips.push(fta);
  }
  assert.ok(trips.includes(1) || trips.includes(2) || trips.includes(3));
  assert.ok(trips.some((fta) => fta >= 2), "expected a two-shot or three-shot trip");
  const court = readFileSync(new URL("../js/court.js", import.meta.url), "utf8");
  assert.match(court, /playFreeThrow/);
  assert.match(court, /BASELINE - 19/);
  assert.match(court, /event\.type === "freethrow"/);
  const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
  assert.match(main, /event\.type === "freethrow"/);
  assert.match(main, /makeShown/);
  assert.match(main, /finishMake/);
  assert.doesNotMatch(main, /elapsed >= resolveAt/);
  assert.match(court, /rimReached/);
  assert.match(court, /function placeTip/);
  assert.match(court, /gearSide/);
  assert.match(court, /layoutInbound/);
  assert.match(court, /closeOnVictim/);
  assert.match(court, /stealGap > 2\.35/);
  assert.match(court, /event\?\.attackPositiveZ === true/);
  assert.match(court, /attackDir = signNow/);
  const period = game.events.find((event) => event.type === "period" && event.period === 1);
  assert.equal(period.attackPositiveZ, period.offenseId === game.homeId);
});

test("free throws and period breaks are clock stoppages", () => {
  const ft = watchSeconds({ type: "freethrow", clock: 640, startClock: null });
  assert.equal(ft.live, 0);
  assert.ok(ft.stop >= 5);
  const half = watchSeconds({ type: "period_end", period: 2 }, { type: "period", period: 3 });
  const quarter = watchSeconds({ type: "period_end", period: 1 }, { type: "period", period: 2 });
  assert.ok(half.stop > quarter.stop);
  assert.ok(quarter.stop >= 60);
});

test("each team attacks the same basket for the whole game", () => {
  const game = simulateGame({ home: TEAMS.crown, away: TEAMS.solstice, seed: 20261224, gameNumber: 1 });
  const directed = game.events.filter((event) => event.attackPositiveZ != null);
  assert.ok(directed.length > 20);
  for (const event of directed) {
    const homeAttacksPositive = event.offenseId === game.homeId ? event.attackPositiveZ : !event.attackPositiveZ;
    assert.equal(homeAttacksPositive, true, `period ${event.period} changed ends`);
  }
  const court = readFileSync(new URL("../js/court.js", import.meta.url), "utf8");
  assert.match(court, /camSide = 1/);
  assert.doesNotMatch(court, /camSide = want/);
});

test("a watched regulation game is 48 minutes of clock plus stoppages", () => {
  const game = simulateGame({ home: TEAMS.crown, away: TEAMS.solstice, seed: 20261224, gameNumber: 1 });
  const watch = gameWatchSeconds(game);
  assert.equal(game.overtime, 0);
  assert.ok(Math.abs(watch.live - 48 * 60) < 0.05, `live clock ${watch.live}`);
  assert.ok(watch.stop > 8 * 60, `stoppages ${watch.stop}`);
  assert.ok(watch.total > 56 * 60 && watch.total < 110 * 60, `watch ${watch.total}`);
  const freeThrows = game.events.filter((event) => event.type === "freethrow");
  assert.ok(freeThrows.length > 0);
  for (const event of freeThrows) {
    const foul = game.events[event.index - 1];
    const anchor = foul.type === "freethrow" ? foul.clock : foul.clock;
    assert.equal(event.clock, anchor);
  }
});

/**
 * Demo Finals: two original all-time sides.
 * Real player names, original crests so fictional clubs can join later.
 * Ratings are 0–99 and drive usage, shot mix, makes, boards, and playmaking.
 * Skin is an sRGB hex chosen for the player, not hashed from the id.
 */

export const LEAGUE = {
  name: "All-Time Finals",
  shortName: "ATF",
  seriesName: "The Crown Series",
  trophy: "Crown Cup",
};

function player(id, name, short, pos, num, height, skin, hair, starter, ratings) {
  return { id, name, short, pos, num, height, skin, hair, starter, ratings };
}

export const TEAMS = {
  crown: {
    id: "crown",
    name: "Midnight Crown",
    short: "CROWN",
    abbr: "MCN",
    jerseyFront: "AFTER DARK",
    era: "1990s",
    city: "All-Time",
    seed: 1,
    colors: {
      primary: "#C8102E",
      secondary: "#0B0B0D",
      accent: "#E4C36A",
      ink: "#F7F1E3",
      floor: "#8B1E2D",
    },
    style: "Half-court royalty. Midrange, post craft, and wing defense.",
    players: [
      player("stockton", "John Stockton", "Stockton", "PG", 12, 1.85, 0xf0c8a6, 0x5a3c28, true, {
        overall: 94, scoring: 74, three: 78, mid: 84, finish: 72,
        playmaking: 99, rebound: 58, defense: 90, athletic: 74, ft: 91, usage: 58,
      }),
      player("jordan", "Michael Jordan", "Jordan", "SG", 23, 1.98, 0x8a5536, 0x1a120e, true, {
        overall: 99, scoring: 99, three: 78, mid: 99, finish: 98,
        playmaking: 86, rebound: 74, defense: 96, athletic: 98, ft: 84, usage: 98,
      }),
      player("pippen", "Scottie Pippen", "Pippen", "SF", 33, 2.03, 0x7a4a30, 0x1c140e, true, {
        overall: 95, scoring: 82, three: 68, mid: 80, finish: 86,
        playmaking: 88, rebound: 78, defense: 98, athletic: 92, ft: 70, usage: 74,
      }),
      player("malone", "Karl Malone", "Malone", "PF", 32, 2.06, 0xd2a57c, 0x3a2a1c, true, {
        overall: 96, scoring: 94, three: 28, mid: 90, finish: 92,
        playmaking: 68, rebound: 90, defense: 84, athletic: 84, ft: 74, usage: 90,
      }),
      player("olajuwon", "Hakeem Olajuwon", "Olajuwon", "C", 34, 2.13, 0x4a2e1c, 0x120e0a, true, {
        overall: 98, scoring: 93, three: 22, mid: 86, finish: 97,
        playmaking: 70, rebound: 94, defense: 98, athletic: 90, ft: 71, usage: 86,
      }),
      // 1990s bench. Every name is an all-time player whose prime belongs to this decade.
      player("thomas", "Isiah Thomas", "Thomas", "PG", 11, 1.85, 0x5c3826, 0x120e0a, false, {
        overall: 92, scoring: 86, three: 62, mid: 88, finish: 82,
        playmaking: 94, rebound: 54, defense: 80, athletic: 84, ft: 76, usage: 78,
      }),
      player("drexler", "Clyde Drexler", "Drexler", "SG", 22, 2.01, 0x6a422c, 0x120e0a, false, {
        overall: 91, scoring: 88, three: 64, mid: 80, finish: 92,
        playmaking: 78, rebound: 72, defense: 82, athletic: 94, ft: 78, usage: 78,
      }),
      // Wilkins wore 21. Pippen already has 33, the number Grant Hill wore.
      player("wilkins", "Dominique Wilkins", "Wilkins", "SF", 21, 2.03, 0x5a3826, 0x120e0a, false, {
        overall: 92, scoring: 93, three: 66, mid: 84, finish: 94,
        playmaking: 68, rebound: 72, defense: 74, athletic: 95, ft: 80, usage: 86,
      }),
      // Barkley wore 4 in Houston after 34. Olajuwon already has 34 on this side.
      player("barkley", "Charles Barkley", "Barkley", "PF", 4, 1.98, 0x4e3222, 0x100c08, false, {
        overall: 95, scoring: 90, three: 52, mid: 80, finish: 92,
        playmaking: 74, rebound: 93, defense: 74, athletic: 86, ft: 72, usage: 84,
      }),
      player("robinson", "David Robinson", "Robinson", "C", 50, 2.16, 0x5a3c2a, 0x120e0a, false, {
        overall: 95, scoring: 89, three: 24, mid: 76, finish: 92,
        playmaking: 64, rebound: 92, defense: 96, athletic: 93, ft: 72, usage: 76,
      }),
    ],
  },
  solstice: {
    id: "solstice",
    name: "Solstice",
    short: "SOLSTICE",
    abbr: "SOL",
    jerseyFront: "HIGH NOON",
    era: "2010s",
    city: "All-Time",
    seed: 2,
    colors: {
      primary: "#1F8A8A",
      secondary: "#071416",
      accent: "#F0B429",
      ink: "#F4FFFC",
      floor: "#146666",
    },
    style: "Pace and space. Pull-up threes, downhill force, and switchable length.",
    players: [
      player("curry", "Stephen Curry", "Curry", "PG", 30, 1.88, 0xc9956c, 0x2c2218, true, {
        overall: 97, scoring: 95, three: 99, mid: 91, finish: 80,
        playmaking: 91, rebound: 60, defense: 72, athletic: 82, ft: 93, usage: 92,
      }),
      // Wade is the 2010s shooting guard. Kobe's prime was the 2000s, before this group.
      player("wade", "Dwyane Wade", "Wade", "SG", 3, 1.93, 0x6a4330, 0x120e0a, true, {
        overall: 95, scoring: 93, three: 58, mid: 84, finish: 96,
        playmaking: 84, rebound: 68, defense: 86, athletic: 95, ft: 76, usage: 88,
      }),
      player("lebron", "LeBron James", "James", "SF", 23, 2.06, 0x6e4630, 0x120e0a, true, {
        overall: 99, scoring: 95, three: 76, mid: 84, finish: 98,
        playmaking: 98, rebound: 84, defense: 90, athletic: 98, ft: 74, usage: 96,
      }),
      player("durant", "Kevin Durant", "Durant", "PF", 35, 2.11, 0xa56b45, 0x1a140e, true, {
        overall: 97, scoring: 97, three: 88, mid: 96, finish: 90,
        playmaking: 74, rebound: 78, defense: 78, athletic: 85, ft: 88, usage: 91,
      }),
      player("jokic", "Nikola Jokic", "Jokic", "C", 15, 2.11, 0xf1d2b8, 0x6a4e34, true, {
        overall: 96, scoring: 90, three: 68, mid: 86, finish: 90,
        playmaking: 96, rebound: 94, defense: 74, athletic: 68, ft: 82, usage: 82,
      }),
      // 2010s bench. Nash peaked in the 2000s and Embiid in the 2020s, so they are not on this side.
      // Paul wore 3, and Wade already has 3, so Paul wears 13.
      player("paul", "Chris Paul", "Paul", "PG", 13, 1.83, 0x6a4330, 0x14100c, false, {
        overall: 94, scoring: 84, three: 82, mid: 90, finish: 78,
        playmaking: 97, rebound: 56, defense: 88, athletic: 80, ft: 87, usage: 74,
      }),
      player("harden", "James Harden", "Harden", "SG", 1, 1.96, 0x7a4c34, 0x1a120c, false, {
        overall: 95, scoring: 95, three: 86, mid: 84, finish: 88,
        playmaking: 93, rebound: 70, defense: 72, athletic: 82, ft: 85, usage: 92,
      }),
      player("leonard", "Kawhi Leonard", "Leonard", "SF", 2, 2.01, 0x5c3a28, 0x120e0a, false, {
        overall: 96, scoring: 90, three: 84, mid: 88, finish: 90,
        playmaking: 72, rebound: 78, defense: 97, athletic: 90, ft: 86, usage: 82,
      }),
      player("giannis", "Giannis Antetokounmpo", "Antetokounmpo", "PF", 34, 2.11, 0x4c3022, 0x100c08, false, {
        overall: 96, scoring: 92, three: 48, mid: 74, finish: 96,
        playmaking: 82, rebound: 91, defense: 92, athletic: 97, ft: 68, usage: 88,
      }),
      player("howard", "Dwight Howard", "Howard", "C", 12, 2.08, 0x4a3020, 0x100c08, false, {
        overall: 93, scoring: 84, three: 18, mid: 62, finish: 94,
        playmaking: 58, rebound: 94, defense: 95, athletic: 92, ft: 58, usage: 76,
      }),
    ],
  },
};

export const DEMO_MATCHUP = {
  higherSeedId: "crown",
  lowerSeedId: "solstice",
  homePattern: ["higher", "higher", "lower", "lower", "higher", "lower", "higher"],
};

export function teamById(id) {
  const team = TEAMS[id];
  if (!team) throw new Error(`Unknown team: ${id}`);
  return team;
}

export function playerById(team, playerId) {
  return team.players.find((p) => p.id === playerId);
}

export function startersOf(team) {
  return team.players.filter((p) => p.starter);
}

export function teamPower(team) {
  return startersOf(team).reduce((sum, p) => sum + p.ratings.overall, 0);
}

export function cloneTeam(team) {
  return JSON.parse(JSON.stringify(team));
}

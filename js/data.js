/**
 * Demo Finals: two original all-time sides.
 * Real player names, original crests so fictional clubs can join later.
 * Ratings are 0–99 and drive usage, shot mix, makes, boards, and playmaking.
 */

export const LEAGUE = {
  name: "All-Time Finals",
  shortName: "ATF",
  seriesName: "The Crown Series",
  trophy: "Crown Cup",
};

export const TEAMS = {
  crown: {
    id: "crown",
    name: "Midnight Crown",
    short: "CROWN",
    abbr: "MCN",
    era: "Jordan Era",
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
      {
        id: "stockton",
        name: "John Stockton",
        short: "Stockton",
        pos: "PG",
        num: 12,
        height: 1.85,
        ratings: {
          overall: 94, scoring: 78, three: 72, mid: 84, finish: 76,
          playmaking: 99, rebound: 62, defense: 90, athletic: 78, ft: 92, usage: 64,
        },
      },
      {
        id: "jordan",
        name: "Michael Jordan",
        short: "Jordan",
        pos: "SG",
        num: 23,
        height: 1.98,
        ratings: {
          overall: 99, scoring: 99, three: 80, mid: 99, finish: 98,
          playmaking: 88, rebound: 78, defense: 96, athletic: 98, ft: 86, usage: 99,
        },
      },
      {
        id: "pippen",
        name: "Scottie Pippen",
        short: "Pippen",
        pos: "SF",
        num: 33,
        height: 2.03,
        ratings: {
          overall: 95, scoring: 86, three: 74, mid: 84, finish: 88,
          playmaking: 90, rebound: 82, defense: 97, athletic: 92, ft: 74, usage: 80,
        },
      },
      {
        id: "malone",
        name: "Karl Malone",
        short: "Malone",
        pos: "PF",
        num: 32,
        height: 2.06,
        ratings: {
          overall: 95, scoring: 94, three: 48, mid: 90, finish: 92,
          playmaking: 72, rebound: 90, defense: 86, athletic: 84, ft: 76, usage: 90,
        },
      },
      {
        id: "olajuwon",
        name: "Hakeem Olajuwon",
        short: "Olajuwon",
        pos: "C",
        num: 34,
        height: 2.13,
        ratings: {
          overall: 97, scoring: 93, three: 40, mid: 86, finish: 96,
          playmaking: 74, rebound: 94, defense: 97, athletic: 90, ft: 72, usage: 88,
        },
      },
    ],
  },
  solstice: {
    id: "solstice",
    name: "Solstice",
    short: "SOLSTICE",
    abbr: "SOL",
    era: "LeBron Era",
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
      {
        id: "curry",
        name: "Stephen Curry",
        short: "Curry",
        pos: "PG",
        num: 30,
        height: 1.88,
        ratings: {
          overall: 96, scoring: 95, three: 99, mid: 90, finish: 84,
          playmaking: 91, rebound: 64, defense: 76, athletic: 84, ft: 93, usage: 92,
        },
      },
      {
        id: "kobe",
        name: "Kobe Bryant",
        short: "Bryant",
        pos: "SG",
        num: 24,
        height: 1.98,
        ratings: {
          overall: 96, scoring: 96, three: 82, mid: 95, finish: 91,
          playmaking: 83, rebound: 74, defense: 88, athletic: 91, ft: 84, usage: 94,
        },
      },
      {
        id: "lebron",
        name: "LeBron James",
        short: "James",
        pos: "SF",
        num: 23,
        height: 2.06,
        ratings: {
          overall: 99, scoring: 96, three: 80, mid: 88, finish: 97,
          playmaking: 97, rebound: 86, defense: 90, athletic: 97, ft: 76, usage: 97,
        },
      },
      {
        id: "durant",
        name: "Kevin Durant",
        short: "Durant",
        pos: "PF",
        num: 35,
        height: 2.11,
        ratings: {
          overall: 96, scoring: 96, three: 88, mid: 95, finish: 92,
          playmaking: 78, rebound: 82, defense: 82, athletic: 87, ft: 88, usage: 91,
        },
      },
      {
        id: "jokic",
        name: "Nikola Jokic",
        short: "Jokic",
        pos: "C",
        num: 15,
        height: 2.11,
        ratings: {
          overall: 97, scoring: 92, three: 78, mid: 88, finish: 91,
          playmaking: 96, rebound: 95, defense: 80, athletic: 72, ft: 84, usage: 86,
        },
      },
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

export function teamPower(team) {
  return team.players.reduce((sum, p) => sum + p.ratings.overall, 0);
}

export function cloneTeam(team) {
  return JSON.parse(JSON.stringify(team));
}

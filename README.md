# All-Time Finals

Broadcast-style best-of-seven presentation for a Jordan-era all-time five against a LeBron-era all-time five.

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 4173
```

## What this review build includes

- Series intro, pregame open, live broadcast, between-games hub, and championship celebration
- Three.js court with stylized players, camera cuts, scoreboard, play-by-play, and highlights
- Four quarters, overtime until a winner, NBA Finals home pattern 2-2-1-1-1
- Before each game, watch the full game or skip the entire game
- Play, pause, 1x / 2x / 4x while watching. There is no mid-game skip ahead
- Courtside cameras: `?cam=a` is low and close at the sideline, `?cam=b` is raised a bit above the players. Both follow the ball

The auction draft, bots, and multiplayer are not in this build.

## Simulation

Each game is a possession model. Player ratings drive usage, shot mix, make chance, rebounds, and assists. Nightly form and a small home-court edge add variance. A game cannot end tied: overtime repeats, and a last-resort sudden-death sequence exists only if a game is still tied after 12 overtimes.

## Tests

```bash
npm test
```

## Rebuild the browser bundle

Three.js is vendored through the local bundle. After changing `js/`:

```bash
npm install
npm run build
```

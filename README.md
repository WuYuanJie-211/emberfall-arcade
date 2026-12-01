[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/WuYuanJie-211/emberfall-arcade/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/WuYuanJie-211/emberfall-arcade/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

# EMBERFALL

An original top-down arcade survival game, built for the [make.fun best arcade game bounty](https://make.fun/c/best-arcade-game-20261201-2000).

You are a small ember sprite in a dark indigo arena. Golden light motes drift across the floor — collect them for score. Shadow wisps spawn at the edges and chase you — one touch costs a life. Waves escalate: more wisps, faster, more motes. Three lives. Motes near a wisp pay **double** (+20 instead of +10), so the score pays for risk.

## How to play

- **Move:** WASD or arrow keys
- **Dash:** Space, or click toward the cursor (brief invulnerability, with a motion trail)
- **Goal:** collect motes, dodge wisps, survive the waves
- **Game over:** press R to play again instantly

## Screenshots

Four real renders of the game's own code, in escalating order:

1. `1-start.png` — Wave 1, the ember collecting its first motes (score 120)
2. `2-chase.png` — Wave 2, wisps closing in while the ember dashes (score 480)
3. `3-peril.png` — Wave 3, the ember cornered, down to two lives (score 920)
4. `4-gameover.png` — Game over, final score 1240, wave 4 reached

## Run it

Serve `game/` with any static server and open `index.html` in desktop Chrome. No build step, no network requests, no images or fonts from outside — all art is drawn on canvas and all sounds are WebAudio synth.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — tuning numbers
- `game/src/random.js` — seeded randomness
- `game/src/audio.js` — WebAudio synth sounds
- `game/src/input.js` — keyboard and mouse input
- `game/src/world.js` — simulation: ember, motes, wisps, waves
- `game/src/render.js` — all canvas drawing and the HUD
- `game/src/shots.js` — deterministic staged states for the screenshots
- `game/src/main.js` — boot and the frame loop
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`

# amberwater-angler

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Auspiciouspeony/amberwater-angler/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Auspiciouspeony/amberwater-angler/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Amberwater Angler** — a cozy one-button fishing day on a living lake. Hold to charge the cast, release to throw, ignore the nibble, strike on the plunge, then feather the tension needle in the green while the fish leaps. Fourteen original species feed by spot × bait × hour × weather across a 06:00–20:00 day with a coin-and-species goal, a counted day log, a fish journal with discovery hints, and a tackle shop whose rod, line and tackle ladders change cast distance, strike window, tension cap and rare-fish pull. Keyboard, mouse and touch; every fish, wave and sound is drawn and synthesized in code — no dependencies, no network, no external assets.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Hand the entry in (copies `game/` + `screenshots/` to `out/` and writes `out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to fish

- **Hold** Space / mouse / touch to charge the cast; **release** to throw. Longer casts reach deeper, rarer water.
- A **nibble** teases the bobber — striking then spooks the fish. When it **plunges** with a `!`, tap fast: a fast strike is a PERFECT HOOK worth bonus coins.
- **Hold to reel, release to ease.** Keep the tension needle in the GREEN: red snaps the line, slack lets the fish run and recover stamina. Leaps spike the pull.
- **Spots** (keys 1·2·3): Old Pier, Reed Shallows, Deep Channel. **Bait** (Q·W·E·R): Worm, Sweet Corn, Live Minnow, Glow Lure. Species live somewhere, at some hour, in some weather — the journal's hints point at the undiscovered ones.
- **S** tackle shop · **J** journal · **H** help · **M** mute · **Esc** closes panels. Progress saves in `localStorage`.

## Source layout

| File | Job |
| --- | --- |
| `game/src/fishing-engine.js` | The whole day as a state machine (no DOM; a bot can play it) |
| `game/src/fish-species.js` | Fourteen species, spots, baits, weather, feeding weights |
| `game/src/tackle-shop.js` | Rod / line / tackle ladders and the stats they move |
| `game/src/lake-scene.js` | Sky by the hour, far shore, pier, angler, water, line, bobber |
| `game/src/fish-art.js` | One painter, fourteen species silhouettes and patterns |
| `game/src/hud-panels.js` | Clock, day log, chips, tension gauge, catch card, shop/journal/help |
| `game/src/input-controls.js` | Keyboard, mouse and touch driving the one button |
| `game/src/sound-synth.js` | Synthesized WebAudio: plops, splashes, reel clicks, chimes |
| `game/src/seeded-random.js` | Deterministic random for replayable mornings |
| `game/src/shot-scenes.js` | Staged screenshot mornings (`?shot=reel\|bite\|catch\|shop`) |
| `game/src/main.js` | Boot, save/restore, frame loop |

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>

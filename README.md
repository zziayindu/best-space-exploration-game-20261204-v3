# DUSTLINE — a rover survey of the terminator

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/zziayindu/best-space-exploration-game-20261204-v3/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/zziayindu/best-space-exploration-game-20261204-v3/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

Entry for the [make.fun best space exploration game competition](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

## The game

Planet MERIDIAN is tidally locked: one side burns, one side freezes, and all the
interesting ground is the twilight band between them — the terminator. You drive
rover MOTE along that band, scanning and sampling eight survey sites before the
line moves on.

**One rule: STAY IN THE LIGHT — dark drains power, light feeds it.**

The terminator marches west, one drift per sol, for 10 sols. The far-east sites
go dark first, so the route is a decision, not a checklist: push east early while
there is light, or pay for the dark in battery. Three named dust storms (sols 3,
6, 9) cut visibility and drain power. The lander recharges you and banks your
samples; anything unbanked is lost if you strand.

## What is in it

- **8 named sites**, each with a discovery, a value, and a tip: an ice lens that
  melts for +20 power, a thermal vent that recharges +30, a storm-proof cave,
  a crystal spire worth 35, a fossil bed, an alloy shard, a buried beacon, and
  a dust-devil track that charts the wind and halves later storm drain.
- **A cargo hold that fits two samples**: every survey is four trips out and
  back to the lander, and every trip is a decision about what to carry.
- **Scans and samples take time**: a scan runs 3 seconds, a sample 2, and the
  rover must hold still in range — drive off and the work is interrupted.
- **A field guide (C)**: an atlas of every site, its discovery, its value and its
  tip, plus the storm forecast — the codex the rover carries.
- **A discovery log**: every find, with the sol it happened on, on screen the
  whole game and read back on the end screen.
- **A minimap**: the band, the sites, the lander and the rover, live.
- **Three legible endings**: survey complete (with a score breakdown), stranded
  (named cause, the numbers, and one FIX for the next run), and out of time.
- **Scoring**: banked samples + 15 per discovery + 20 per sol left at the finish.

## How to play

| Key | Action |
| --- | --- |
| W / S | Drive forward / brake |
| A / D | Steer |
| Click the map | Drive there (the rover steers itself) |
| E | Scan a site in range |
| F | Sample a scanned site |
| C | Field guide (atlas) |
| P | Pause |
| R | Restart |

## Run it

Serve `game/` on any static server and open `index.html` in desktop Chrome —
no build step, no network requests, everything is plain files under `game/`.
`?auto=1` runs a self-driving verification rover; `?speed=2` speeds the clock
for a quick full playthrough.

## Structure

- `game/src/config.js` — world data: the basin, the clock, the sites, the storms
- `game/src/terminator.js` — the moving light/dark line
- `game/src/rover.js` — rover physics and power
- `game/src/sites.js` — scan / sample state
- `game/src/storms.js` — the three named storms
- `game/src/log.js` — the discovery log
- `game/src/codex.js` — the field guide's data
- `game/src/render-terrain.js` — the basin, the band, the lander, the sites
- `game/src/render-rover.js` — the rover, its headlight, the scan ring
- `game/src/render-hud.js` — top bar, log, minimap, banners, the one rule
- `game/src/render-screens.js` — title, atlas, pause, endings
- `game/src/audio.js` — synthesized blips, no audio files
- `game/src/input.js` — keyboard and mouse
- `game/src/autopilot.js` — the self-driving verification rover
- `game/src/main.js` — the loop, the clock, the scoring, the endings
- `main.ts` — hand-in: copies `game/` and `screenshots/` to the output and
  writes `dossier.json` with the vendored make.fun library

## License

MIT — see `LICENSE`.

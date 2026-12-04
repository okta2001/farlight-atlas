# FARLIGHT ATLAS

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/okta2001/farlight-atlas/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/okta2001/farlight-atlas/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

A space exploration game, built for the make.fun
*best-space-exploration-game-20261204-1200* competition. Pilot the survey ship
*Kestrel* through the Veil Reach: chart all seven worlds, log what each one
hides, mind your fuel, dodge the rocks — and wake the Beacon sleeping past the
rim.

Every world is its own place with its own find — ferric dunes on Thrain,
xenocrystal fields on Vess, precursor ruins on Olorun — and every discovery
goes into the survey log. The star at the middle of the map is beautiful and
dangerous: brush its corona and your hull pays for it. The depot refuels you,
drifting canisters top the tank up, and the chart is only complete when all
seven worlds are surveyed.

All art is drawn in code and every sound is a tiny WebAudio synth — no assets,
no network, just `game/index.html`.

## Play

Open `game/index.html` in a desktop browser, or serve the folder with any static
server and visit it (`node serve.ts` serves it on http://localhost:8080).

- **Fly:** WASD or arrow keys, or click anywhere to set a course
- **Survey:** fly into a planet's dashed ring — the scan fills on its own
- **Refuel:** dock at the green DEPOT station or grab a drifting fuel canister
- **Pause:** P or Esc · **Mute:** M · **Restart:** Space or click
- **Win:** chart all 7 worlds and wake the Beacon
- **Lose:** hull 0, or out of fuel and adrift

## Screenshots

Deterministic scenes, staged by the game's own autopilot from seed 1:

- `1-start.jpg` — `?shot=start&seed=1`
- `2-play.jpg` — `?shot=play&seed=1`
- `3-end.jpg` — `?shot=end&seed=1`

## Hand-in

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the kit's vendored library:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

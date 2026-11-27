# turkey-run-game-01 — Gobble Getaway

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/bimasetmuse61/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/bimasetmuse61/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

Giblet the turkey has one thousand metres to run — from the farmyard,
through the barn, across the kitchen — before the farmer catches him and
the oven does the rest. A complete escape game for the
[make.fun](https://make.fun/c/turkey-run-game-01) competition
"Make the best turkey escape game".

## The game

- **Run:** the turkey runs on his own; you steer him left and right,
  jump the fences, hay bales, pumpkins and crates, duck under the
  washing line, and dash past trouble.
- **The farmer chases:** every stumble lets him gain ground — the red
  FARMER meter shows how close he is. If he catches up, dinner is served.
- **The kitchen:** past the barn the dangers turn hot — a glowing oven to
  clear and carving knives falling from above, telegraphed by their shadows.
- **Pickups:** corn for score, a rare feather for an extra life.
- **Three stages, one goal:** Farmyard (0–300 m), Barn (300–650 m),
  Kitchen (650–1000 m). Reach the farm gate at 1000 m and Giblet escapes.
- **Screens:** title, live run with HUD (score, distance, lives, farmer
  meter), and an ESCAPED / CAUGHT end screen with restart.
- **Sound:** a tiny WebAudio synth — gobbles, jumps, thuds, jingles. No
  audio files, no network, no libraries: every file the game loads lives
  under `game/`.

## Controls

- `←` / `→` or `A` / `D` — sidestep
- `Space` / `↑` / `W` or click / tap — jump
- `↓` / `S` — duck
- `Shift` / `X` — gobble dash (short burst, then a cooldown)
- `R` — run again after the end screen

## How it works

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into the output directory and writes `dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`. The game itself is plain
canvas 2D split into one file per job: `config.js` (tuning and stages),
`random.js` (seeded randomness), `input.js` (keyboard, mouse, touch),
`audio.js` (synth effects), `world.js` (physics, spawning, the farmer,
scoring), `render.js` (all drawing), `shots.js` (staged screenshot
scenes), `main.js` (the loop and screens).

Play it locally:

```sh
node serve.ts
# open http://localhost:8080
```

Hand it in locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game's own code, staged by
`shots.js` from a fixed seed (`shots.json` lists the three shots).

## License

MIT — see [LICENSE](LICENSE).

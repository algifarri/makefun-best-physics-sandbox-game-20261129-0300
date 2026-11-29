# TUMBLEWORKS — Build it. Break it. Build it better.

[![make.fun bounty](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/algifarri/makefun-best-physics-sandbox-game-20261129-0300/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/algifarri/makefun-best-physics-sandbox-game-20261129-0300/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)

An original 2D physics sandbox game, built for the
[make.fun "Make the best physics sandbox game" bounty](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300).
It runs in a desktop browser from static files, with no network requests.

## The game

You are the foreman of a small workshop under a big sky. Drag beams, planks
and ropes between two points, drop wheels, balloons, bombs, balls and crates,
pin parts with anchors — then watch gravity, collisions and breaking strain
decide whether your build stands or tumbles.

- **Build toolbar** (bottom of the screen, or keys `1`–`0`): Beam, Plank,
  Wheel, Balloon, Bomb, Rope, Anchor, Ball, Crate, Eraser, Grab.
- **Physics**: a verlet engine written from scratch — particles and distance
  constraints that snap when strained, circle collisions, a quake button,
  gravity and wind sliders.
- **Three challenges**: build a tower to reach the sky star, bridge the gap
  so a wheel rolls across, or launch a ball into the target ring. Stars,
  budget, best height and collapse count are tracked on screen.
- **Feel**: screen shake on breaks, dust puffs, synthesized WebAudio sounds
  (no audio files), pause / reset / demo tower.

## Play it

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```

Or open `game/index.html` from any static server — every file the game loads
lives under `game/`.

## Layout

- `game/index.html` — the page, HUD and toolbar
- `game/src/config.js` — tunables, palette, part costs
- `game/src/random.js` — seeded RNG (the sim never calls `Math.random`)
- `game/src/physics.js` — verlet engine: particles, snapping constraints, collisions
- `game/src/parts.js` — part factories (beam, plank, wheel, balloon, bomb, rope, anchor, ball, crate)
- `game/src/world.js` — challenges, scoring and demo scenes
- `game/src/input.js` — mouse/keyboard: drag to build, grab to throw
- `game/src/render.js` — canvas drawing: workshop, parts, dust, toolbar, score panel
- `game/src/audio.js` — synthesized sound effects (WebAudio, no files)
- `game/src/shots.js` — `?shot=` demo scenes for screenshots
- `game/src/main.js` — boot and main loop
- `main.ts` — the make.fun entry program (Node 22, stdlib only)
- `screenshots/` — real renders of the running game

## License

MIT — see [LICENSE](LICENSE). `SPDX-License-Identifier: MIT`.

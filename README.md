# FRYDAY FRENZY — golden-crisp diner arcade

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/shincanx/fryday-frenzy/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/shincanx/fryday-frenzy/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

A complete arcade game for the [make.fun "Make the best arcade game" bounty](https://make.fun/bounty/best-arcade-game-20261201-2000). It runs in a desktop browser from static files with no network request, played with keyboard and mouse.

## The game

You run the fryer at a greasy-spoon diner on a Friday night. Orders rain down the ticket rail — fries, burgers, nuggets, onion rings, sodas, shakes. Slide the fryer basket along the counter, catch the food, and serve it while its cook meter sits in the **gold zone**: a golden serve pays double and chains a combo up to x8. Serve too early and it's soggy; leave it too long and it burns — a burnt batch costs a life. Grease fires fall too, and catching one costs a life. A dropped order breaks your combo. Waves get faster and hungrier; clear a wave's orders to move up.

- **Score** at the top, **lives** (hearts) in the top-left corner, **wave** number top-right
- **Game over** shows the final score, the wave reached, and the best combo
- Instant restart with R; synthesized Web Audio sizzle, no audio files

## Controls

- Move: ← → / A D, or the mouse
- Serve the basket: SPACE or click
- Start: ENTER · Restart: R · Mute: M

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` + `screenshots/` to `/output` and writes `/output/dossier.json`
- `game/index.html` — the page; `game/src/` — one job per file: `main.js` (loop), `kitchen.js` (rules), `food.js` (falling things), `render.js` (pictures), `audio.js` (synth sound), `input.js` (keys + mouse), `shots.js` (screenshot states)
- `screenshots/` — 4 real renders of the game's own code
- `vendor/makefun-game.ts` — the kit's library, copied unchanged

## License

MIT — see [LICENSE](LICENSE).

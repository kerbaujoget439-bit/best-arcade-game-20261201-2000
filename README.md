# EMBER TIDE

[![make.fun bounty](https://img.shields.io/badge/make.fun-best--arcade--game-0e5561)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![GitHub](https://img.shields.io/badge/github-kerbaujoget439--bit%2Fbest--arcade--game--20261201--2000-181717)](https://github.com/kerbaujoget439-bit/best-arcade-game-20261201-2000)
[![make.fun](https://img.shields.io/badge/built%20for-make.fun-ff7a1a)](https://make.fun)

An original arcade game for the [make.fun best-arcade-game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

You pilot a lone ember-moth skimming a dark reef. Catch drifting
glow-spores, chain them for a risk multiplier, and dodge — or blast — the
ink-squids that arrive in readable, escalating patterns. Three lives,
waves that get faster and denser, instant restart with **R**.

## Play

Serve `game/` with any static server and open `game/index.html` in a
desktop browser — it plays fully offline, no network request:

```sh
cd game && python3 -m http.server 8080
```

- **Steer:** Arrow keys / WASD, or the mouse
- **Blast:** Space or click (ember burst, short cooldown)
- **Restart instantly:** R — from play or from game over
- **Pause:** P

One rule, learned in ten seconds: catch the glow, dodge the ink. A spore
caught close to a squid pays double — the risk is the score.

## Layout

- `game/index.html` — the page (canvas 1280×720)
- `game/src/config.js` — every tuning number and colour
- `game/src/random.js` — seeded randomness
- `game/src/input.js` — keyboard + mouse, same-frame answers
- `game/src/audio.js` — synthesised WebAudio blips, no audio files
- `game/src/world.js` — player, spores, squids, bursts, waves, scoring
- `game/src/render.js` — reef, sprites, HUD, title and game-over screens
- `game/src/shots.js` — deterministic staging for the screenshots
- `game/src/main.js` — frame loop and state machine
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `/output/dossier.json`

## License

MIT — see [LICENSE](LICENSE).

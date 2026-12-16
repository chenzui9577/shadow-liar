# THE SHADOW LIAR — Spot the Difference in Shadows: 48 Scenes, 576 Shadow-Lies, 3 Modes, 36 Achievements

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chenzui9577/shadow-liar/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chenzui9577/shadow-liar/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

**The objects never lie. Their shadows do.**

A spot-the-difference game where the two pictures are identical in every
object — all twelve differences in each scene hide in the shadows. A cat whose
shadow is an owl. A lamp with no shadow at all. A shadow standing upright,
watching you. Find all **576 shadow-lies** across **48 hand-painted scenes**.

## What's inside

- **48 scenes, 3 tiers** — Desert Oasis Dawn to the Zen Sand Garden Finale,
  every backdrop and actor painted in canvas code, no image assets.
- **12 ways a shadow can lie** — wrong creature, wrong way, stretched,
  missing, standing up, shrunk, doubled, detached, horned, holding an
  umbrella nobody owns, waving, mirrored.
- **3 modes** — Campaign (par times, up to 3 stars a scene), Shadow Rush
  (90 seconds, +4s per lie, −3s per miss), Zen (no clock, endless hints).
- **36 achievements**, a journal that names every lie you expose, streaks
  with a decay bar, hint rings, a brass magnifier lens, synthesized sound,
  keyboard play (arrows + Enter), and saved progress.

## Play

Static files, no build step, no network:

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static server. Click a lying shadow in
either picture; `H` hint, `M` magnifier, `J` journal, `Esc` atlas.

## Structure

- `game/src/scenes.js` — the forty-eight scenes and the twelve lie types
- `game/src/paint.js` — backdrops, forty actor painters, the shadow painter
- `game/src/main.js` — atlas, modes, the hunt, HUD, input, screenshot poses
- `game/src/progress.js` — stars, counters, the thirty-six achievements
- `game/src/audio.js` — synthesized chimes, thuds, fanfare, dusk pad
- `main.ts` — hands `game/` and `screenshots/` in with a dossier

Built for the [make.fun](https://make.fun) spot-the-difference bounty.

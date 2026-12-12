# CINDERBOUND

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/wizzy-bounty/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/wizzy-bounty/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder in the browser. You are the Cinderbound, the last
lantern-keeper climbing a frozen cathedral of bells. Draft a deck of ember,
frost and bell across three acts of branching rooms — fights, elites, rests,
shops, events and treasure — and mind your **Heat**:

- **Ember** cards raise your Heat and hit harder the hotter you burn — but end
  a turn at 8+ Heat and the fire burns you back.
- **Frost** cards vent Heat away and turn it into Block.
- **Bell** cards resonate at 4+ Heat: extra energy, extra cards, repeated peals.

Enemies telegraph their intents, elites and bosses guard relics, and every
run is seeded: same seed, same cathedral. Permadeath, of course.

## Play

Open `game/index.html` in a desktop browser, or serve it:

```
node serve.ts        # http://localhost:8080
```

Mouse or keyboard: click cards (or keys 1–9), click a target, `E` ends the
turn, `M` shows the map, `D` your deck.

## Layout

- `game/` — the static game (no build step, no network, all art and sound
  generated in code)
  - `src/cards.js` — the 42-card pool and draft rules
  - `src/enemies.js` — the congregation and their intents
  - `src/combat.js` — turns, Heat, statuses, potions
  - `src/map.js` — branching act maps
  - `src/run.js` — relics, rewards, shop, events
  - `src/render.js`, `src/art.js`, `src/fx.js` — screens, SVG art, particles/sound
  - `src/main.js` — state machine and input
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game (`?shot=1..4` stages each scene)

MIT licensed.

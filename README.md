# THORNVEIL — Cards of the Drowned Orchard

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Limit99/makefun-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Limit99/makefun-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Built for the [Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600) bounty on [make.fun](https://make.fun).

A complete roguelike deckbuilder in the browser. The tide took the orchard,
the moon grew in the black water, and something old is pruning in the dark.
You are the Keeper: climb a branching map of ten flooded floors, fight
turn-based card battles, draft a deck that combos, collect relics, and face
**the Drowned Orchardist** at the crown.

## How to play

- **Fight:** draw 5 cards, spend 3 Energy. Click a card, then its target
  (or press keys 1–5; `E` / Space ends the turn, `Esc` cancels). Every enemy
  shows its **intent** — the exact hit, block, buff or curse coming next —
  so each turn is a planning puzzle: blunt it with Weak, crack it with
  Vulnerable, let Poison tick, hide behind Block.
- **Climb:** pick your path up the map. Elites drop relics, shops sell cards
  and card removal, rests heal or upgrade a card to its `+` version, events
  gamble, treasure is free power. The boss ends the run, one way or the other.
- **Combo:** 33 cards (attacks, skills, powers), 12 relics, 5 potions.
  Stack Poison and cash it in with Harvest Moon, grow Strength and Thorns,
  draw into energy with Tidecall and Second Bloom.
- **Seeded runs:** `?seed=12345` reproduces the exact same orchard — share
  a run, race a friend. Screenshot scenes: `?shot=combat|map|reward|boss`.

## Run it

Static files, no build step, no network, no library:

```sh
node serve.ts        # then open http://localhost:8080
```

or serve `game/` with any static HTTP server and open `game/index.html`.
All art is hand-drawn inline SVG/CSS; all sound is a tiny WebAudio synth.

## Layout

- `game/index.html` + `game/style.css` — page shell and the moonlit theme
- `game/src/cards.js` — the 33 cards as data (effects combat interprets)
- `game/src/enemies.js` — 9 drowned inhabitants, move sets, SVG portraits
- `game/src/combat.js` — turn rules: energy, block, poison/weak/vulnerable,
  intents, thorns, summons
- `game/src/map.js` — branching 9-floor map + boss crown
- `game/src/relics.js` — 12 relics and 5 potions
- `game/src/render.js` — every screen as DOM (title, map, combat fan,
  reward, shop, rest, event, win/lose)
- `game/src/main.js` — run state, screen flow, input, shop/event generation
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/audio.js`, `game/src/random.js` — WebAudio sfx, seeded RNG
- `main.ts` — hands the entry in (copies `game/` + `screenshots/` to
  `/output`, writes `dossier.json` via `vendor/makefun-game.ts`)
- `screenshots/` — 1-combat (cover), 2-map, 3-reward, 4-boss

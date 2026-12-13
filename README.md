# The Gilded Observatory v3 — 54 Cards, 21 Relics, 15 Foes, 3 Acts, 3 Bosses

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/fynix39/gilded-observatory-v3/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/fynix39/gilded-observatory-v3/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

The void moths ate the starlight, and the sky forgot its own names. **Vesper,
the last astronomer**, climbs her cracked observatory through three acts —
the Brass Dome, the Orrery Deep, and the Event Horizon — charting a branching
star-map, drafting a deck from **54 cards**, collecting **21 relics**, and
facing **15 foes** including **3 bosses**: the Moth Sovereign, the Orrery
King, and the Unstarred.

A complete roguelike deckbuilder in the browser: no build step, no network,
no image or audio files — every foe, card and star is drawn in code, and the
music and sound effects are synthesized with WebAudio.

## How a run works

- **Chart the map.** Each act is an 8-row branching star-chart: combat,
  elites, rest sites, the Moth Market shop, strange events, treasure, and a
  boss alone at the top. Every route is a choice — greed, safety, or power.
- **Read the intent.** Every foe telegraphs its next move (attack, block,
  buff, or debuff, with exact numbers) plus the move after it. Plan around
  both: block the 10×2, race the Strength buff, or burn them down first.
- **Draft 1 of 3.** Win a fight, choose a card (or take the relic, or skip to
  keep the deck lean). Rest to heal or forge an upgrade (+3 damage/block).
  Spend gold on cards, relics, tonics, or forgetting a starter card.
- **Build an engine.** Burn ticks every turn and loves Vulnerable; Block plus
  Thorns punishes multi-hits; draw-and-energy cards (Starlight Siphon, New
  Constellation) chain whole hands. Relics bend the rules: +1 Energy, extra
  draw, starting Strength, heal-after-combat, shop discounts.
- **Seeded runs.** `?seed=vesper-418` reproduces the exact map, foes and
  rewards. Death and victory both end with a run summary and a new seed.

## The numbers, honestly

- **54 distinct cards** (Attacks, Skills, Powers; common/uncommon/rare),
  all playable, all upgradeable.
- **21 relics**, each with a real mechanical hook in the engine.
- **15 foes**: 9 regulars, 3 elites, 3 act bosses, each with its own intent
  cycle and hand-drawn SVG silhouette.
- **3 acts**, each with its own map, foe pool, elite and boss.
- 4 events, 2 potions, a shop with card/relic/heal/remove, rest-site
  heal-or-upgrade, and a full deck viewer.

Balance was checked with a greedy autopilot over 40 seeds: it won 16 runs and
died on 24, reaching Act III regularly — winnable with planning, never free.

## Play it

Serve the `game/` folder with any static server and open it in a desktop
browser:

```sh
npx serve game
# then open /?seed=vesper-418   (add ?auto=cover for the staged cover state)
```

Click a glowing map node, click a foe to target it, click cards to play them
(costs come from the energy orb), use potions from the top bar, then End Turn.

## Source layout

One job per file, named for its job:

- `game/src/cards.js` — the 54-card pool and starter deck
- `game/src/relics.js` — the 21 relics and their hooks
- `game/src/enemies.js` — 15 foes, intent cycles, the 3 acts
- `game/src/engine.js` — pure run/combat rules (no DOM; the sim imports it)
- `game/src/mapgen.js` — branching star-chart generation
- `game/src/render.js` — every screen, built from engine state
- `game/src/art.js` — code-drawn SVG hero and foes
- `game/src/audio.js` — WebAudio SFX and arpeggio
- `game/src/rng.js` — seeded RNG (`?seed=`)
- `game/src/main.js` — click routing and `?auto=` screenshot staging
- `main.ts` — copies `game/` + `screenshots/` out and writes the dossier

## Licence

MIT — see `LICENSE`. All art, text and music are original and generated in
code; no third-party assets.

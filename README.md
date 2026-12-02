# Allotment Row — a morning community garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Abkhas/best-gardening-game-20261201-2200-entry-c/rank.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Abkhas/best-gardening-game-20261201-2200-entry-c/reward.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)

Entry for the make.fun bounty **best-gardening-game-20261201-2200** — "Make the best gardening game". A complete 2D gardening game that plays offline in a desktop browser from its own static files, no network requests.

## The game

You tend one plot in a shared allotment row at morning. Three neighbours work their own plots beside you, and each offers a visible trade — the real choice today (Spring Day 19) is which **one of three** trades to take:

- **Mira** (red scarf): 5 Sunflowers → 3 Moonmelon seeds — rare seeds, only from trade.
- **Old Bram** (flat cap): 4 Pumpkins → 96 coins — premium price, today only.
- **Pip's Quest** (notice board): 6 Carrots → Watering Can Mk II — waters 3 plots at once.

Planting still matters: fast carrots (3 days) vs slow tomatoes (6 days) vs festival-priced strawberries, and the **Seed Fair on Day 21 doubles Moonmelon prices** — so a trade taken today pays off at the fair. Water and soil carry between days: moisture drains overnight, dry plots stall growth, and the season ends on Day 28.

## The save state (same in every screenshot)

Spring Day 19/28 · 2,317 coins · Garden Level 7 · 61 harvests · 14 plots (11/14 watered) · 9 trades done. Seeds: Tomato ×5, Carrot ×7, Sunflower ×3, Strawberry ×4, Pumpkin ×2, Moonmelon ×1. Basket: Sunflower ×14, Carrot ×9, Tomato ×6, Strawberry ×4.

## How to play

Serve `game/` with any static server and open `index.html` in desktop Chrome.

- **Click a bed** to use the selected tool; **1–4** select Water / Plant / Harvest / Till.
- **T** accepts the selected trade, **M** cycles the three offers, **N** ends the day.
- Screenshots are fixed renders of the game's own code: `?shot=cover`, `?shot=trade`, `?shot=harvest`, `?shot=proof` (seed 19).

## Structure

- `game/src/config.js` — crops, prices, trades, palette
- `game/src/save.js` — the shared Day-19 save state
- `game/src/soil.js` — moisture carry-over between days
- `game/src/plants.js` — four growth stages, one silhouette per crop
- `game/src/neighbours.js` — Mira, Bram, Pip and their offers
- `game/src/trades.js` — barter rules and the trade ledger
- `game/src/render.js` — morning light, 3/4 allotment view
- `game/src/hud.js` — inventory, calendar and trade-board panels
- `game/src/input.js` — mouse and keyboard play
- `game/src/shots.js` — `?shot=` camera presets, fixed seed
- `game/src/main.js` — loop and day end
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Runs twice, byte-identical. MIT licensed.

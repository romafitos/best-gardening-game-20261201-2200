# LASTLIGHT GARDEN — Harvest before the first frost

[![Make.fun competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/romafitos/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/romafitos/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original autumn gardening game for the [make.fun](https://make.fun) "Make the best gardening game" bounty.

## The game

A golden-hour garden with fourteen days to the Harvest Festival — and the first frost of winter arriving on Day 12. A frost line creeps one row a day down from the north; anything unharvested when it arrives wilts. Plant, water, and harvest as fast as you can, and fill the festival basket (12 harvests, at least 3 gold) before the garden freezes.

**Why it is not another quiet farm:** the calendar is a killing clock, water is a budget, and pests answer what you build. A well-tended crop turns gold and pays triple.

- **Crops on different schedules** — pumpkin (3 days, big money), tomato (2 days, regrows), carrot (1 day, quick cash), marigold (wards aphids).
- **Water is scarce** — the can holds 10 units, one per bed, refilled only at the well. Every watering is a choice between a ripe bed and a young one. Wet soil carries overnight; dry beds do not grow.
- **Pests creep tile to tile** — aphids spread each night; marigold wards them, the scarecrow guards a radius, and you can prune a colony off by hand.
- **Compost and sprinklers** — compost pushes a bed a stage faster; sprinklers water four beds every dawn.
- **A season that matters** — rain on Day 7 wets every bed free; fog rolls in from Day 10; the calendar on screen counts down to the frost.

## Play

- **WASD / arrows** — walk the farmer (watering can in hand)
- **Click a bed** — plant, water, or harvest (the farmer walks over first)
- **1–4** — pick a seed · **B** — market cart · **S** — sell the harvest · **C** — spread compost · **R** — play again

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — `game/index.html` opens in desktop Chrome with no network. Vanilla JavaScript + Canvas 2D, procedural art and WebAudio sound, no libraries and no binary assets.

## Layout

| File | Job |
|---|---|
| `game/main.js` | Boot, loop, state machine, input, night |
| `game/config.js` | Every tuning number |
| `game/rng.js` | Seeded generator |
| `game/garden.js` | Bed grid and soil |
| `game/crops.js` | Crop table and growth |
| `game/water.js` | Tank, well, sprinklers |
| `game/pests.js` | Aphids, wards, pruning |
| `game/frost.js` | Creeping frost line |
| `game/player.js` | Farmer movement and watering |
| `game/shop.js` | Market cart, buying, selling |
| `game/calendar.js` | 14-day season and frost countdown |
| `game/hud.js` | Calendar, inventory, tank, shop panel |
| `game/render.js` | All procedural drawing |
| `game/audio.js` | Procedural WebAudio |
| `game/shots.js` | Deterministic screenshot staging |
| `main.ts` | Hand-in: copies `game/` + `screenshots/`, writes `dossier.json` |

Screenshots are deterministic staged renders of the game's own code (`?shot=play|start|frost|harvest&seed=N`, `window.__shotReady`).

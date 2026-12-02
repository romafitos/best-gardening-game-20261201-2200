# LASTLIGHT GARDEN — Harvest before the first frost

[![Make.fun competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/romafitos/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/romafitos/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original autumn gardening game for the [make.fun](https://make.fun) "Make the best gardening game" bounty — round 2 rebuild. The first version's garden was a wall of tiny plots nobody could read at judge size, so this version rebuilds the garden around twelve big raised beds: every crop's four growth stages are large, bright, and unmistakable, the season calendar fills the top of the screen, and the frost arrives as sparkling ice instead of grey slabs.

## Round 2 changes (vs round 1)

Round 1 finished mid-field (#1,119 of 4,297) because its garden was 72 tiny plots whose growth stages vanished at judge size, two of its four screenshots were not gameplay, and its frost read as grey slabs. Round 2 fixes exactly that:

- **12 big raised beds instead of 72 tiny plots** — every bed is 260×128 px, so bare soil, sprout, young plant and ripe fruit are unmistakable at 300 px.
- **A real season calendar** — four big season chips (Spring → Summer → Autumn → Frost) plus a 14-day progress row and a large frost warning, instead of a mini strip in the corner.
- **Frost as sparkling ice** — translucent blue-white sheets with crystal stars, the frozen crop still visible underneath, instead of grey slabs.
- **A bigger farmer with a bigger can** — about twice the size, can held out in front, with a visible arc of water droplets while watering.
- **Four gameplay screenshots** — cover, active watering, frost arriving, and the big harvest, all with the full HUD; no title screen, no text-only ending screen.

## Round 2 screenshot fix (same round, after the first r2 shots)

The first r2 frost shot froze two rows solid and hid the garden, and the watering can was small and grey against the farmer's blue shirt. This fix:

- **Frost is one row, not two** — the frost shot is now the first frost day (Day 12), so only the top row is ice and its ripe crops still show underneath; the two rows below stay full of ripe plants.
- **A copper watering can** — about 1.4× bigger, bright copper with a thick dark outline and bigger droplets, so it reads in the farmer's hand in every shot at 300 px.
- **A growth-stages shot** — each row runs one species empty → sprout → young → ripe, left to right, so the four stages read side by side.
- **Screenshot order** — 1-hero (watering), 2-frost (first frost), 3-stages, 4-harvest (full basket); all four are gameplay with the full HUD.

## Round 2 screenshot fix v3 (same round, after a close zoom review)

A zoom review found the can still read as a cannon, the frost banner covered the farmer's legs, and two pairs of shots were near-twins. This fix:

- **A proper watering can** — round copper barrel, arched handle gripped by a visible hand and forearm, long thin spout with a round green rose head, so it reads as a watering can at 300 px.
- **A small frost banner** — a compact ribbon at bottom-left that never covers the farmer; the frost farmer moved to the right side, whole and watering the last ripe bed.
- **Four different moments** — hero Day 9 Autumn watering at centre, frost Day 12, stages Day 6 Summer with the farmer at the far side, harvest Day 14 with the garden mostly picked clean, sparkles and a full basket. No two shots are twins any more.
- **Water stays on the beds** — the water arc and droplets land on the soil, never on the caption text; captions carry a dark outline so they read on pale frost grass.
- **Seasons change the world** — summer grass is vivid green, autumn dull olive, frost days pale and wintry; wet soil is dark and glossy, dry soil pale and dusty.

A golden-hour garden with fourteen days to the Harvest Festival — and the first frost of winter arriving on Day 12. A frost line creeps one row a day down from the north; anything unharvested when it arrives wilts. Plant, water, and harvest as fast as you can, and fill the festival basket (12 harvests, at least 3 gold) before the garden freezes.

**Why it is not another quiet farm:** the calendar is a killing clock, water is a budget, and pests answer what you build. A well-tended crop turns gold and pays triple.

- **Four growth stages you can see from across the room** — bare soil with a seed hole, a tiny sprout, a young leafy plant, then a big ripe fruit with a soft golden glow. Twelve big beds, not seventy-two tiny ones.
- **A real season calendar** — Spring, Summer, Autumn, Frost as four big chips, a 14-day progress row, and a frost warning in large type ("FROST IN 1 DAY", then "FROST IS HERE").
- **Crops on different schedules** — pumpkin (3 days, big money), tomato (2 days, regrows), carrot (1 day, quick cash), marigold (wards aphids).
- **Water is scarce** — the can holds 10 units, one per bed, refilled only at the well. Wet soil is dark and glossy, dry soil pale and dusty, so the choice is visible. Every watering is a choice between a ripe bed and a young one.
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
| `game/config.js` | Every tuning number (12 hero beds, seasons, palette) |
| `game/rng.js` | Seeded generator |
| `game/garden.js` | 4×3 bed grid and soil |
| `game/crops.js` | Crop table and growth |
| `game/water.js` | Tank, well, sprinklers |
| `game/pests.js` | Aphids, wards, pruning |
| `game/frost.js` | Creeping frost line (ice, not grey) |
| `game/player.js` | Farmer movement and watering |
| `game/shop.js` | Market cart, buying, selling |
| `game/calendar.js` | 14-day season calendar and frost countdown |
| `game/hud.js` | Season calendar, inventory, tank, shop panel |
| `game/render.js` | All procedural drawing (big crops, ice, farmer) |
| `game/audio.js` | Procedural WebAudio |
| `game/shots.js` | Deterministic screenshot staging (4 gameplay shots) |
| `main.ts` | Hand-in: copies `game/` + `screenshots/`, writes `dossier.json` |

Screenshots are deterministic staged renders of the game's own code (`?shot=cover|water|frost|harvest&seed=N`, `window.__shotReady`) — all four are gameplay with the full HUD.

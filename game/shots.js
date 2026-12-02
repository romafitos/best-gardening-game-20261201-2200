// shots.js — one job: deterministic staging for the four screenshots.
// ?shot=hero|frost|stages|harvest plus &seed=N builds the exact same frame
// every run (seeded RNG only, frozen clock), then sets window.__shotReady.
// r2fix: ALL FOUR shots are gameplay with the full HUD (seed bar + harvest
// basket + season calendar + farmer holding the big copper can) — no title
// screen, no text-only ending screen. Order in screenshots/ is the cover
// order: 1-hero (watering), 2-frost (first frost, 1 row), 3-stages (growth
// stages side by side), 4-harvest (mass harvest, full basket).
import { SETTINGS } from './config.js';
import { makeRng } from './rng.js';
import { bedCenter } from './garden.js';
import { applyFrost } from './frost.js';

export function shotParams() {
  const q = new URLSearchParams(window.location.search);
  return { shot: q.get('shot') || '', seed: parseInt(q.get('seed') || '1', 10) };
}

// Fill the 12 HERO beds: every species at several stages, so each frame shows
// bare soil, sprout, young plant and ripe side by side. Layout is fixed per
// shot (row-major), so the stages never land in the same bed twice in a row.
function fillGarden(state, layout, rng) {
  const beds = state.garden.beds;
  let i = 0;
  for (let row = 0; row < SETTINGS.rows; row++) {
    for (let col = 0; col < SETTINGS.cols; col++) {
      const bed = beds[row][col];
      const [species, stage] = layout[i % layout.length];
      i += 1;
      const gold = stage === 3 && rng() < 0.45;
      bed.crop = { species, stage, wateredDays: stage + 1, composted: gold, infested: false, wilted: false, gold };
      bed.wet = rng() < 0.55;
    }
  }
}

const HERO_LAYOUT = [
  ['pumpkin', 3], ['tomato', 2], ['carrot', 1], ['marigold', 0],
  ['tomato', 3], ['carrot', 3], ['pumpkin', 1], ['tomato', 0],
  ['carrot', 2], ['pumpkin', 2], ['marigold', 3], ['carrot', 0],
];

// r2fix: the FROST row is all ripe (stage 3) so the frozen crop still shows
// big and bright under the thin ice; rows 1-2 stay mostly ripe, so the frost
// threatens without hiding the garden. Row 0 = frozen, rows 1-2 = alive.
const FROST_LAYOUT = [
  ['pumpkin', 3], ['tomato', 3], ['carrot', 3], ['marigold', 3],
  ['pumpkin', 3], ['carrot', 2], ['tomato', 3], ['marigold', 1],
  ['tomato', 2], ['pumpkin', 3], ['carrot', 3], ['marigold', 3],
];

// r2fix: each row is one species running empty -> sprout -> young -> ripe
// left to right, so the four stages read side by side at a glance.
const STAGES_LAYOUT = [
  ['pumpkin', 0], ['pumpkin', 1], ['pumpkin', 2], ['pumpkin', 3],
  ['tomato', 0], ['tomato', 1], ['tomato', 2], ['tomato', 3],
  ['carrot', 0], ['carrot', 1], ['carrot', 2], ['carrot', 3],
];

const HARVEST_LAYOUT = [
  ['pumpkin', 3], ['tomato', 3], ['carrot', 3], ['marigold', 3],
  ['tomato', 3], ['pumpkin', 3], ['carrot', 2], ['tomato', 2],
  ['carrot', 3], ['pumpkin', 2], ['marigold', 3], ['pumpkin', 3],
];

function sparkleBurst(state, rng, n) {
  for (let i = 0; i < n; i++) {
    const col = Math.floor(rng() * SETTINGS.cols);
    const row = Math.floor(rng() * SETTINGS.rows);
    const c = bedCenter(col, row);
    state.particles.push({
      x: c.x + (rng() - 0.5) * 160, y: c.y + (rng() - 0.5) * 60,
      vx: (rng() - 0.5) * 30, vy: -20 - rng() * 40,
      r: 3 + rng() * 4, life: 0.9, color: rng() < 0.5 ? '#ffd166' : '#fff8e7',
    });
  }
}

function waterArc(state, fromX, fromY) {
  for (let i = 0; i < 22; i++) {
    state.particles.push({
      x: fromX + i * 6, y: fromY + i * 7 - Math.sin(i * 0.35) * 14,
      vx: 8, vy: 26, r: 3.5, life: 0.95, color: '#29b6f6',
    });
  }
}

export function stageShot(state, mode, seed) {
  const rng = makeRng(seed * 7919 + 13);
  state.frozen = true;
  state.frozenT = 12.0;
  state.mode = 'play';
  if (mode === 'stages') {
    // Day 10, the growth-stages lesson: each row is one species running
    // empty -> sprout -> young -> ripe left to right; the farmer waters
    // the tomato row so the can, the water arc and all four stages share
    // one frame with the calendar, seed bar and basket.
    state.cal.day = 10;
    state.cal.dayT = 30;
    fillGarden(state, STAGES_LAYOUT, rng);
    const spot = bedCenter(1, 1);
    state.player.x = spot.x - 150;
    state.player.y = spot.y + 60;
    state.player.facing = 1;
    state.player.watering = 99;
    waterArc(state, state.player.x + 70, state.player.y - 10);
    state.water.tank = 8;
    state.seeds = { pumpkin: 5, tomato: 5, carrot: 6, marigold: 2 };
    state.harvest = { pumpkin: 1, tomato: 2, carrot: 2, marigold: 0 };
    state.goldHarvest = 0;
    state.coins = 480;
    state.message = 'One row, one story: empty soil, sprout, young plant, ripe!';
    state.messageT = 99;
  } else if (mode === 'frost') {
    // Day 12, FROST IS HERE — the FIRST frost day, so only the top row is
    // ice and its ripe crops still show under it; the middle and bottom
    // rows are full of ripe plants and the farmer rushes to save them.
    // (Day 13 froze two rows and hid the garden — that was the r2 flaw.)
    state.cal.day = 12;
    state.cal.dayT = 40;
    fillGarden(state, FROST_LAYOUT, rng);
    applyFrost(state.garden, 12);
    const spot = bedCenter(2, 2);
    state.player.x = spot.x - 120;
    state.player.y = spot.y + 30;
    state.player.facing = 1;
    state.water.tank = 4;
    state.seeds = { pumpkin: 2, tomato: 1, carrot: 3, marigold: 1 };
    state.harvest = { pumpkin: 8, tomato: 6, carrot: 5, marigold: 0 };
    state.goldHarvest = 3;
    state.coins = 860;
    state.banner = '❄ FROST IS HERE — HARVEST NOW! ❄';
    state.bannerT = 99;
    state.message = 'The frost took the north beds — save the ripe ones!';
    state.messageT = 99;
    state.pests.colonies = [[3, 2]];
    state.garden.beds[2][3].pest = true;
    const crop = state.garden.beds[2][3].crop;
    if (crop) crop.infested = true;
  } else if (mode === 'harvest') {
    // Day 12, the big harvest: only the top row is ice, the other eight beds
    // are ripe and glowing gold, sparkles popping, the basket full — the
    // payoff frame.
    state.cal.day = 12;
    state.cal.dayT = 30;
    fillGarden(state, HARVEST_LAYOUT, rng);
    applyFrost(state.garden, 12);
    const spot = bedCenter(1, 1);
    state.player.x = spot.x - 130;
    state.player.y = spot.y + 60;
    state.player.facing = 1;
    sparkleBurst(state, rng, 26);
    state.water.tank = 6;
    state.seeds = { pumpkin: 3, tomato: 2, carrot: 5, marigold: 1 };
    state.harvest = { pumpkin: 6, tomato: 4, carrot: 2, marigold: 0 };
    state.goldHarvest = 3;
    state.coins = 1240;
    state.message = '★ GOLD PUMPKIN! +60 coins — the basket is full!';
    state.messageT = 99;
  } else {
    // hero — the fullest garden: day 11, frost tomorrow, the farmer
    // watering a golden ripe pumpkin, every required element in one frame.
    state.cal.day = 11;
    state.cal.dayT = 30;
    fillGarden(state, HERO_LAYOUT, rng);
    const spot = bedCenter(1, 1);
    state.player.x = spot.x - 140;
    state.player.y = spot.y + 60;
    state.player.facing = 1;
    state.player.watering = 99;
    waterArc(state, state.player.x + 70, state.player.y - 10);
    state.water.tank = 7;
    state.seeds = { pumpkin: 6, tomato: 4, carrot: 8, marigold: 3 };
    state.harvest = { pumpkin: 5, tomato: 3, carrot: 4, marigold: 0 };
    state.goldHarvest = 2;
    state.coins = 1240;
    state.message = 'Harvest the ripe pumpkins before the frost takes them!';
    state.messageT = 99;
    state.pests.colonies = [[3, 2]];
    state.garden.beds[2][3].pest = true;
    const crop = state.garden.beds[2][3].crop;
    if (crop) crop.infested = true;
  }
  window.__shotReady = true;
  return state;
}

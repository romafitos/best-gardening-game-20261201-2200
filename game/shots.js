// shots.js — one job: deterministic staging for the four screenshots.
// ?shot=cover|water|frost|harvest plus &seed=N builds the exact same frame
// every run (seeded RNG only, frozen clock), then sets window.__shotReady.
// r2: ALL FOUR shots are gameplay with the full HUD (seed bar + harvest
// basket + season calendar + farmer holding the can) — no title screen, no
// text-only ending screen. Each shot is a different moment of the same garden.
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

const COVER_LAYOUT = [
  ['pumpkin', 3], ['tomato', 2], ['carrot', 1], ['marigold', 0],
  ['tomato', 3], ['carrot', 3], ['pumpkin', 1], ['tomato', 0],
  ['carrot', 2], ['pumpkin', 2], ['marigold', 3], ['carrot', 0],
];

const WATER_LAYOUT = [
  ['pumpkin', 2], ['tomato', 1], ['carrot', 3], ['pumpkin', 0],
  ['carrot', 1], ['tomato', 3], ['marigold', 2], ['carrot', 2],
  ['tomato', 0], ['pumpkin', 3], ['carrot', 1], ['marigold', 1],
];

const FROST_LAYOUT = [
  ['pumpkin', 3], ['tomato', 3], ['carrot', 2], ['marigold', 3],
  ['tomato', 2], ['carrot', 3], ['pumpkin', 1], ['tomato', 1],
  ['carrot', 3], ['pumpkin', 3], ['marigold', 2], ['carrot', 2],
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
  if (mode === 'water') {
    // Day 10, mid-watering: the farmer pours a visible arc of water onto a
    // young pumpkin bed; wet beds dark, dry beds pale — the water choice.
    state.cal.day = 10;
    state.cal.dayT = 30;
    fillGarden(state, WATER_LAYOUT, rng);
    const spot = bedCenter(1, 1);
    state.player.x = spot.x - 150;
    state.player.y = spot.y + 60;
    state.player.facing = 1;
    state.player.watering = 99;
    waterArc(state, state.player.x + 70, state.player.y - 10);
    state.water.tank = 5;
    state.seeds = { pumpkin: 4, tomato: 5, carrot: 6, marigold: 2 };
    state.harvest = { pumpkin: 2, tomato: 2, carrot: 3, marigold: 0 };
    state.goldHarvest = 1;
    state.coins = 640;
    state.message = 'Watering! Wet beds grow tonight — dry beds stay put.';
    state.messageT = 99;
  } else if (mode === 'frost') {
    // Day 13, FROST IS HERE: the top two rows are ice, the line has reached
    // the middle row, and the bottom row is still alive — the farmer rushes
    // to harvest the last ripe pumpkins there. (Day 14 would freeze all
    // three rows and turn the whole frame grey, like r1.)
    state.cal.day = 13;
    state.cal.dayT = 40;
    fillGarden(state, FROST_LAYOUT, rng);
    applyFrost(state.garden, 13);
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
    // cover — the fullest garden: day 11, frost tomorrow, the farmer
    // watering a golden ripe pumpkin, every required element in one frame.
    state.cal.day = 11;
    state.cal.dayT = 30;
    fillGarden(state, COVER_LAYOUT, rng);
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

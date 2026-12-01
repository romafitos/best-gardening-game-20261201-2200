// shots.js — one job: deterministic staging for the four screenshots.
// ?shot=start|play|frost|harvest plus &seed=N builds the exact same frame every
// run (seeded RNG only, frozen clock), then sets window.__shotReady.
import { CONFIG } from './config.js';
import { makeRng } from './rng.js';
import { bedCenter } from './garden.js';
import { CROPS } from './crops.js';
import { frozenRows, applyFrost } from './frost.js';

export function shotParams() {
  const q = new URLSearchParams(window.location.search);
  return { shot: q.get('shot') || '', seed: parseInt(q.get('seed') || '1', 10) };
}

// Scatter a believable mid-season garden: every species at several stages,
// so the cover shows sprout, leaves, bud and ripe in one frame.
function fillGarden(state, rng, day) {
  const beds = state.garden.beds;
  const layout = [
    ['pumpkin', 3], ['tomato', 2], ['carrot', 3], ['marigold', 3],
    ['pumpkin', 1], ['tomato', 3], ['carrot', 0], ['pumpkin', 2],
    ['tomato', 1], ['carrot', 2], ['pumpkin', 3], ['marigold', 2],
  ];
  for (let row = 0; row < CONFIG.rows; row++) {
    for (let col = 0; col < CONFIG.cols; col++) {
      const bed = beds[row][col];
      if (rng() < 0.12) continue;
      // Frozen rows get crops too: applyFrost wilts them under the frost
      // tint, so the frost reads as "garden taken", never as empty beds.
      const [species, stage] = layout[(row * 3 + col) % layout.length];
      const gold = stage === 3 && rng() < 0.4;
      bed.crop = { species, stage, wateredDays: stage + 1, composted: gold, infested: false, wilted: false, gold };
      bed.wet = rng() < 0.6;
    }
  }
}

export function stageShot(state, mode, seed) {
  const rng = makeRng(seed * 7919 + 13);
  state.frozen = true;
  state.frozenT = 12.0;
  if (mode === 'start') {
    state.mode = 'title';
    state.cal.day = 1;
    fillGarden(state, rng, 1);
    state.player.x = 640; state.player.y = 480;
  } else if (mode === 'frost') {
    state.mode = 'play';
    state.cal.day = 14;
    state.cal.dayT = 40;
    fillGarden(state, rng, 14);
    applyFrost(state.garden, 14);
    state.player.x = 700; state.player.y = 520;
    state.water.tank = 4;
    state.seeds = { pumpkin: 2, tomato: 1, carrot: 3, marigold: 1 };
    state.harvest = { pumpkin: 8, tomato: 6, carrot: 5, marigold: 0 };
    state.goldHarvest = 3;
    state.coins = 860;
    state.banner = '❄ FROST IS HERE — HARVEST NOW! ❄';
    state.bannerT = 99;
    state.pests.colonies = [[2, 7], [3, 7], [9, 6]];
    for (const [c, r] of state.pests.colonies) {
      state.garden.beds[r][c].pest = true;
      const crop = state.garden.beds[r][c].crop;
      if (crop) crop.infested = true;
    }
  } else if (mode === 'harvest') {
    state.mode = 'festival';
    state.cal.day = 14;
    state.harvest = { pumpkin: 6, tomato: 5, carrot: 4, marigold: 0 };
    state.goldHarvest = 4;
    state.coins = 1240;
    state.score = 3340;
    state.grade = 'S';
    state.daysPlayed = 14;
    fillGarden(state, rng, 14);
  } else {
    // play — the cover: day 13, frost two rows in, farmer mid-garden
    // watering a golden ripe pumpkin, full inventory below.
    state.mode = 'play';
    state.cal.day = 13;
    state.cal.dayT = 30;
    fillGarden(state, rng, 13);
    applyFrost(state.garden, 13);
    const spot = bedCenter(6, 4);
    state.player.x = spot.x - 40;
    state.player.y = spot.y + 70;
    state.player.watering = 99;
    state.water.tank = 7;
    state.seeds = { pumpkin: 6, tomato: 4, carrot: 8, marigold: 3 };
    state.harvest = { pumpkin: 5, tomato: 3, carrot: 4, marigold: 0 };
    state.goldHarvest = 2;
    state.coins = 1240;
    state.message = 'Harvest the ripe pumpkins before the frost takes them!';
    state.messageT = 99;
    state.pests.colonies = [[1, 7], [10, 7]];
    for (const [c, r] of state.pests.colonies) {
      state.garden.beds[r][c].pest = true;
      const crop = state.garden.beds[r][c].crop;
      if (crop) crop.infested = true;
    }
  }
  window.__shotReady = true;
  return state;
}

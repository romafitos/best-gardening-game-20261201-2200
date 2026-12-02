// shots.js — one job: deterministic staging for the four screenshots.
// ?shot=hero|frost|stages|harvest plus &seed=N builds the exact same frame
// every run (seeded RNG only, frozen clock), then sets window.__shotReady.
// r2fix3: ALL FOUR shots are gameplay with the full HUD (seed bar + harvest
// basket + season calendar + farmer holding the classic watering can) — no
// title screen, no text-only ending screen. Each shot is a DIFFERENT moment
// with a different day/season, garden layout and farmer position, so no two
// shots read as twins: 1-hero Day 9 Autumn watering centre, 2-frost Day 12
// first frost farmer right, 3-stages Day 6 Summer farmer at the well,
// 4-harvest Day 14 mostly-harvested festival garden. Order in screenshots/
// is the cover order: 1-hero, 2-frost, 3-stages, 4-harvest.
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

// r2fix3: Day 14, the garden mostly HARVESTED — five beds are bare picked
// soil, the rest show stages 0-3, and only the two last golden crops still
// sit under thin ice. No applyFrost(14): that would ice all 12 beds and
// wilt the survivors grey. Two beds frozen by hand keeps the frost story
// (calendar FROST, DAY 14/14) without the grey slab the r2 Day-14 frame had.
const HARVEST14_LAYOUT = [
  ['pumpkin', 0], ['tomato', 3], ['carrot', 0], ['marigold', 1],
  ['carrot', 2], ['pumpkin', 0], ['tomato', 0], ['carrot', 3],
  ['pumpkin', 3], ['carrot', 0], ['marigold', 0], ['tomato', 1],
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

// Water arc from the rose tip (x0,y0) down onto the bed soil (x1,y1) —
// a short arc that lands INSIDE the garden, never past the beds into the
// caption strip (v3: the old arc ran to y~520 and the farmer's own drops
// to y~555, on top of the message text).
// Wet vs dry soil reads at a glance (dark glossy vs pale dusty) and is
// part of the story: the hero/frost farmer just watered, the stages/harvest
// beds are dry. Set after fillGarden (which rolls wet at random).
function setWet(state, v) {
  for (let row = 0; row < SETTINGS.rows; row++) {
    for (let col = 0; col < SETTINGS.cols; col++) state.garden.beds[row][col].wet = v;
  }
}

function waterArc(state, x0, y0, x1, y1) {
  for (let i = 0; i < 22; i++) {
    const t = i / 21;
    state.particles.push({
      x: x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * 16,
      y: y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 26,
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
    // Day 6, SUMMER — the growth-stages lesson: each row is one species
    // running empty -> sprout -> young -> ripe left to right. The farmer
    // stands bottom-right (opposite side from the hero), tank just refilled
    // at the well — NOT watering, so no water arc anywhere near the
    // caption. Calendar on SUMMER, "FROST IN 6 DAYS". Caption kept short
    // so it never runs under the farmer's feet.
    state.cal.day = 6;
    state.cal.dayT = 30;
    fillGarden(state, STAGES_LAYOUT, rng);
    setWet(state, false); // sunny Summer day, beds dry — hence the refill trip
    state.player.x = 950;
    state.player.y = 500;
    state.player.facing = 1;
    state.water.tank = 10;
    state.seeds = { pumpkin: 5, tomato: 5, carrot: 6, marigold: 2 };
    state.harvest = { pumpkin: 1, tomato: 2, carrot: 2, marigold: 0 };
    state.goldHarvest = 0;
    state.coins = 480;
    state.message = 'Empty soil → sprout → young → ripe!';
    state.messageT = 99;
  } else if (mode === 'frost') {
    // Day 12, FROST IS HERE — the FIRST frost day, so only the top row is
    // ice and its ripe crops still show under it; the middle and bottom
    // rows are full of ripe plants and the farmer rushes to save them.
    // (Day 13 froze two rows and hid the garden — that was the r2 flaw.)
    // r2fix3: farmer moved RIGHT (x 932), clear of the shrunken banner
    // (now a 500px ribbon at bottom-left), so his legs are whole; the
    // can no longer sits on the row-2 carrot — it waters the marigold
    // bed at the right. Water arc re-aimed: rose -> bed soil, not caption.
    state.cal.day = 12;
    state.cal.dayT = 40;
    fillGarden(state, FROST_LAYOUT, rng);
    applyFrost(state.garden, 12);
    setWet(state, true); // rushing to water the ripe beds before they freeze
    state.player.x = 932;
    state.player.y = 502;
    state.player.facing = 1;
    state.player.watering = 99;
    waterArc(state, state.player.x + 152, state.player.y - 108, 1060, 490);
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
    // Day 14, the HARVEST FESTIVAL payoff — a different frame from frost:
    // the garden is mostly picked clean (bare soil), only the two last
    // golden crops sit under thin ice, sparkles popping everywhere, the
    // basket full 12/12. Farmer stands bottom-left holding the can, no
    // watering, no banner — gameplay HUD, never a black text screen.
    state.cal.day = 14;
    state.cal.dayT = 30;
    fillGarden(state, HARVEST14_LAYOUT, rng);
    setWet(state, false); // picked-clean beds, dry at festival's end
    const g1 = state.garden.beds[0][1].crop;
    if (g1) { g1.gold = true; state.garden.beds[0][1].composted = true; state.garden.beds[0][1].frozen = true; }
    const g2 = state.garden.beds[2][0].crop;
    if (g2) { g2.gold = true; state.garden.beds[2][0].composted = true; state.garden.beds[2][0].frozen = true; }
    state.player.x = 300;
    state.player.y = 470;
    state.player.facing = 1;
    sparkleBurst(state, rng, 36);
    state.water.tank = 10;
    state.seeds = { pumpkin: 1, tomato: 1, carrot: 2, marigold: 0 };
    state.harvest = { pumpkin: 6, tomato: 4, carrot: 2, marigold: 0 };
    state.goldHarvest = 3;
    state.coins = 1860;
    state.message = '★ HARVEST FESTIVAL! The basket is full — 12/12 before the frost!';
    state.messageT = 99;
  } else {
    // hero — Day 9, AUTUMN (no fog yet: fog starts Day 10), the fullest
    // garden: the farmer watering a golden ripe pumpkin at centre, every
    // required element in one frame. Water arc re-aimed: rose -> bed
    // soil, never into the caption strip.
    state.cal.day = 9;
    state.cal.dayT = 30;
    fillGarden(state, HERO_LAYOUT, rng);
    setWet(state, true); // beds just watered, dark glossy soil
    const spot = bedCenter(1, 1);
    state.player.x = spot.x - 140;
    state.player.y = spot.y + 60;
    state.player.facing = 1;
    state.player.watering = 99;
    waterArc(state, state.player.x + 152, state.player.y - 108, 480, 375);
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

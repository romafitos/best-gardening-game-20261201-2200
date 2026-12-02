// water.js — one job: the watering-can tank, the well, and sprinklers.
// Water is a scarce resource: 10 units a day, one per bed, refilled only at
// the well — so every watering is a choice between a ripe bed and a young one.
// Wet soil is drawn dark and glossy, dry soil pale and dusty, so the choice
// is visible in every screenshot.
import { SETTINGS } from './config.js';

export function makeWater() {
  return { tank: SETTINGS.tankMax, wellX: 1200, wellY: 200, sprinklers: [] };
}

export function canWater(water) {
  return water.tank >= SETTINGS.waterPerBed;
}

export function waterBed(water, bed) {
  if (!canWater(water) || bed.wet || bed.frozen) return false;
  water.tank -= SETTINGS.waterPerBed;
  bed.wet = true;
  return true;
}

export function refillAtWell(water, px, py) {
  const dx = px - water.wellX, dy = py - water.wellY;
  if (dx * dx + dy * dy < 70 * 70) {
    water.tank = SETTINGS.tankMax;
    return true;
  }
  return false;
}

export function addSprinkler(water, col, row) {
  water.sprinklers.push({ col, row });
  return true;
}

// At dawn, sprinklers wet their beds for free — the late-game answer to the tank.
export function runSprinklers(water, garden, sprinklerBeds) {
  for (const s of water.sprinklers) {
    for (const [c, r] of sprinklerBeds(s.col, s.row)) garden.beds[r][c].wet = true;
  }
}

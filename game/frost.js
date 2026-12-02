// frost.js — one job: the frost that creeps one row a day from the north
// once the frost days begin, and what it does to the beds it takes.
// r2: frost is beautiful ice, not r1's grey slab — a translucent blue-white
// sheet with crystals, so the frozen crop still shows underneath it.
// How many rows are frozen on a given day: none before the frost starts, then
// one new row a day, so the calendar is a killing clock, not decoration.
import { SETTINGS } from './config.js';

export function frozenRows(day) {
  if (day < SETTINGS.frostStartDay) return 0;
  return Math.min(SETTINGS.rows, day - SETTINGS.frostStartDay + 1);
}

export function applyFrost(garden, day) {
  const n = frozenRows(day);
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < SETTINGS.cols; col++) {
      const bed = garden.beds[row][col];
      bed.frozen = true;
      // A ripe crop survives its first frozen day; anything younger wilts.
      if (bed.crop && bed.crop.stage < 3) bed.crop.wilted = true;
      if (bed.crop && bed.crop.stage >= 3 && day > SETTINGS.frostStartDay) bed.crop.wilted = true;
    }
  }
  return n;
}

export function daysToFrost(day) {
  return Math.max(0, SETTINGS.frostStartDay - day);
}

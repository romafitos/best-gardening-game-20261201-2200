// frost.js — one job: the frost line that creeps one row a day from the north
// once the frost days begin, and what it does to the beds it takes.
import { CONFIG } from './config.js';

// How many rows are frozen on a given day: none before the frost starts, then
// one new row a day, so the calendar is a killing clock, not decoration.
export function frozenRows(day) {
  if (day < CONFIG.frostStartDay) return 0;
  return Math.min(CONFIG.rows, day - CONFIG.frostStartDay + 1);
}

export function applyFrost(garden, day) {
  const n = frozenRows(day);
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < CONFIG.cols; col++) {
      const bed = garden.beds[row][col];
      bed.frozen = true;
      // A ripe crop survives its first frozen day; anything younger wilts.
      if (bed.crop && bed.crop.stage < 3) bed.crop.wilted = true;
      if (bed.crop && bed.crop.stage >= 3 && day > CONFIG.frostStartDay) bed.crop.wilted = true;
    }
  }
  return n;
}

export function daysToFrost(day) {
  return Math.max(0, CONFIG.frostStartDay - day);
}

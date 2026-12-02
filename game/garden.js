// garden.js — one job: the 4x3 HERO bed grid, soil moisture, and what lives
// in each bed. r2 shrinks the grid from r1's 12x8 so every bed is a big
// raised bed whose four growth stages read at a glance from far away.
import { SETTINGS } from './config.js';
import { newCrop } from './crops.js';

export function bedRect(col, row) {
  return {
    x: SETTINGS.gardenX + col * (SETTINGS.bedW + SETTINGS.bedGapX),
    y: SETTINGS.gardenY + row * (SETTINGS.bedH + SETTINGS.bedGapY),
    w: SETTINGS.bedW,
    h: SETTINGS.bedH,
  };
}

export function bedCenter(col, row) {
  const r = bedRect(col, row);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function bedAt(px, py) {
  for (let row = 0; row < SETTINGS.rows; row++) {
    for (let col = 0; col < SETTINGS.cols; col++) {
      const r = bedRect(col, row);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return { col, row };
    }
  }
  return null;
}

export function makeGarden() {
  const beds = [];
  for (let row = 0; row < SETTINGS.rows; row++) {
    const line = [];
    for (let col = 0; col < SETTINGS.cols; col++) {
      line.push({ crop: null, wet: false, composted: false, frozen: false, pest: false });
    }
    beds.push(line);
  }
  return { beds };
}

export function plantBed(garden, col, row, species) {
  const bed = garden.beds[row][col];
  if (bed.crop || bed.frozen) return false;
  bed.crop = newCrop(species);
  return true;
}

// Sprinklers water their own bed plus the three neighbours to the east.
export function sprinklerBeds(col, row) {
  const out = [];
  for (const [c, r] of [[col, row], [col + 1, row], [col, row + 1], [col + 1, row + 1]]) {
    if (c < SETTINGS.cols && r < SETTINGS.rows) out.push([c, r]);
  }
  return out;
}

// pests.js — one job: aphids that creep tile-to-tile each night, and the answers
// to them: marigold wards (radius 2), the scarecrow (radius 3), and pruning by hand.
import { CONFIG } from './config.js';
import { CROPS } from './crops.js';

export function makePests() {
  return { scarecrow: { col: 6, row: 4 }, colonies: [] };
}

function nearMarigold(garden, col, row) {
  for (let r = 0; r < CONFIG.rows; r++) {
    for (let c = 0; c < CONFIG.cols; c++) {
      const crop = garden.beds[r][c].crop;
      if (crop && crop.species === 'marigold' && Math.abs(c - col) + Math.abs(r - row) <= 2) return true;
    }
  }
  return false;
}

function nearScarecrow(pests, col, row) {
  return Math.abs(pests.scarecrow.col - col) + Math.abs(pests.scarecrow.row - row) <= 3;
}

// One night of spread: every colony tries one neighbouring tile; wards block it.
export function spreadPests(garden, pests, rng) {
  const next = new Set(pests.colonies.map(([c, r]) => c + ',' + r));
  for (const [c, r] of pests.colonies) {
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const [dc, dr] = dirs[Math.floor(rng() * dirs.length)];
    const nc = c + dc, nr = r + dr;
    if (nc < 0 || nc >= CONFIG.cols || nr < 0 || nr >= CONFIG.rows) continue;
    if (nearMarigold(garden, nc, nr) || nearScarecrow(pests, nc, nr)) continue;
    next.add(nc + ',' + nr);
  }
  pests.colonies = [...next].map((s) => s.split(',').map(Number));
  for (const [c, r] of pests.colonies) {
    const bed = garden.beds[r][c];
    bed.pest = true;
    if (bed.crop) bed.crop.infested = true;
  }
  return pests.colonies.length;
}

export function spawnPests(garden, pests, rng, count) {
  for (let i = 0; i < count; i++) {
    const edge = Math.floor(rng() * 4);
    let c = 0, r = 0;
    if (edge === 0) { c = Math.floor(rng() * CONFIG.cols); r = 0; }
    if (edge === 1) { c = Math.floor(rng() * CONFIG.cols); r = CONFIG.rows - 1; }
    if (edge === 2) { c = 0; r = Math.floor(rng() * CONFIG.rows); }
    if (edge === 3) { c = CONFIG.cols - 1; r = Math.floor(rng() * CONFIG.rows); }
    if (nearMarigold(garden, c, r) || nearScarecrow(pests, c, r)) continue;
    pests.colonies.push([c, r]);
    garden.beds[r][c].pest = true;
    const crop = garden.beds[r][c].crop;
    if (crop) crop.infested = true;
  }
}

// Click an infested bed to prune the colony off by hand.
export function pruneBed(garden, pests, col, row) {
  const bed = garden.beds[row][col];
  if (!bed.pest) return false;
  bed.pest = false;
  if (bed.crop) bed.crop.infested = false;
  pests.colonies = pests.colonies.filter(([c, r]) => !(c === col && r === row));
  return true;
}

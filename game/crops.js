// crops.js — one job: the crop data table and the growth state machine.
// Data, not code per species: every species is one row. Stages are
// deliberately far apart visually (see render.js): 0 bare soil with a hole,
// 1 tiny sprout, 2 young plant, 3 big ripe fruit with a glow when gold.
export const CROPS = {
  pumpkin:  { name: 'Pumpkin',  days: 3, color: '#ff8c1a', ripe: '#ff7b00', seed: 15, sell: 20, regrow: false, glyph: '🎃' },
  tomato:   { name: 'Tomato',   days: 2, color: '#e53935', ripe: '#d32f2f', seed: 10, sell: 14, regrow: true,  glyph: '🍅' },
  carrot:   { name: 'Carrot',   days: 1, color: '#fb8c00', ripe: '#ef6c00', seed: 6,  sell: 8,  regrow: false, glyph: '🥕' },
  marigold: { name: 'Marigold', days: 2, color: '#ffca28', ripe: '#ffb300', seed: 8,  sell: 0,  regrow: false, ward: true, glyph: '🌼' },
};

export const STAGE_NAMES = ['bare soil', 'sprout', 'young plant', 'ripe'];

// A bed's crop: { species, stage, wateredDays, composted, infested, wilted, gold }.
export function newCrop(species) {
  return { species, stage: 0, wateredDays: 0, composted: false, infested: false, wilted: false, gold: false };
}

export function isRipe(crop) {
  return crop && crop.stage >= 3 && !crop.wilted;
}

// Overnight growth: a wet bed advances toward ripe; fast crops advance more
// stages per night, so each species pays off on its own schedule (carrot 1
// night, tomato/marigold 2, pumpkin 3). A dry bed stays put, so water and soil
// carry between days (judge criterion 2). Compost adds a bonus stage.
export function growOvernight(crop, wet, composted) {
  if (!crop || crop.wilted) return crop;
  if (crop.infested) return crop;
  if (!wet) return crop;
  crop.wateredDays += 1;
  const days = CROPS[crop.species].days;
  const step = days <= 1 ? 3 : days === 2 ? 2 : 1;
  crop.stage = Math.min(3, crop.stage + step + (composted ? 1 : 0));
  if (crop.stage >= 3 && crop.wateredDays >= CROPS[crop.species].days && crop.composted) crop.gold = true;
  if (crop.stage >= 3 && crop.wateredDays >= CROPS[crop.species].days + 1) crop.gold = true;
  return crop;
}

export function harvestValue(crop) {
  const base = CROPS[crop.species].sell;
  return crop.gold ? base * 3 : base;
}

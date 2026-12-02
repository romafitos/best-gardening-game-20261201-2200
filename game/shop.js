// shop.js — one job: the market cart — buy seeds, compost and sprinklers,
// sell the harvest. Coins are the second resource the frost clock squeezes.
import { SETTINGS } from './config.js';
import { CROPS } from './crops.js';

export function makeShop() {
  return { open: false };
}

export function buySeed(state, species) {
  const price = CROPS[species].seed;
  if (state.coins < price) return false;
  state.coins -= price;
  state.seeds[species] = (state.seeds[species] || 0) + 1;
  return true;
}

export function buyCompost(state) {
  if (state.coins < SETTINGS.prices.compost) return false;
  state.coins -= SETTINGS.prices.compost;
  state.compost = (state.compost || 0) + 1;
  return true;
}

export function buySprinkler(state) {
  if (state.coins < SETTINGS.prices.sprinkler) return false;
  state.coins -= SETTINGS.prices.sprinkler;
  state.sprinklersBought = (state.sprinklersBought || 0) + 1;
  return true;
}

// Sell everything in the basket at once; gold crops pay triple.
export function sellHarvest(state) {
  let earned = 0;
  for (const [species, n] of Object.entries(state.harvest)) {
    earned += n * CROPS[species].sell;
  }
  earned += (state.goldHarvest || 0) * CROPS.pumpkin.sell * 2;
  state.coins += earned;
  state.harvest = { pumpkin: 0, tomato: 0, carrot: 0, marigold: 0 };
  state.goldHarvest = 0;
  return earned;
}

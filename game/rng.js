// rng.js — one job: a small seeded generator (xorshift32) so a world built from a
// seed is identical every run. No Date.now, no Math.random anywhere in the game.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function pickRng(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function rangeRng(rng, min, max) {
  return min + rng() * (max - min);
}

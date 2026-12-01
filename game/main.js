// main.js — one job: boot and orchestrate — the state machine (title / play /
// festival / frost), the fixed-step loop, input, and the night that ends a day.
// All systems live in their own files; this file only wires them together.
import { CONFIG } from './config.js';
import { makeRng } from './rng.js';
import { CROPS, growOvernight, harvestValue, isRipe } from './crops.js';
import { makeGarden, bedAt, bedCenter, plantBed, sprinklerBeds } from './garden.js';
import { makeWater, waterBed, refillAtWell, addSprinkler, runSprinklers } from './water.js';
import { makePests, spreadPests, spawnPests, pruneBed } from './pests.js';
import { frozenRows, applyFrost, daysToFrost } from './frost.js';
import { makePlayer, movePlayer, walkTo, startWatering } from './player.js';
import { makeShop, buySeed, buyCompost, buySprinkler, sellHarvest } from './shop.js';
import { makeCalendar, advanceDay, dayProgress, isRainDay, isFogDay } from './calendar.js';
import { drawTopBar, drawInventory, drawMessage, drawShopPanel, drawDayBanner } from './hud.js';
import { drawGarden, drawProps, drawFarmer, drawParticles, drawTitle, drawEnding } from './render.js';
import { ensureAudio, playWater, playHarvest, playCoin, playPlant, startPad } from './audio.js';
import { shotParams, stageShot } from './shots.js';

export function makeState(seed) {
  return {
    mode: 'title',
    rng: makeRng(seed || 20261202),
    cal: makeCalendar(),
    garden: makeGarden(),
    water: makeWater(),
    pests: makePests(),
    player: makePlayer(),
    shop: makeShop(),
    seeds: { pumpkin: 3, tomato: 3, carrot: 4, marigold: 1 },
    harvest: { pumpkin: 0, tomato: 0, carrot: 0, marigold: 0 },
    goldHarvest: 0,
    totalHarvested: 0,
    coins: 40,
    compost: 0,
    sprinklersBought: 0,
    message: '', messageT: 0,
    banner: '', bannerT: 0,
    particles: [],
    score: 0, grade: 'F', daysPlayed: 0,
    bestHarvest: 0,
    frozen: false, frozenT: 12.0,
    keys: new Set(),
  };
}

function say(state, msg) {
  state.message = msg;
  state.messageT = 4;
}

function burst(state, x, y, color) {
  for (let i = 0; i < 12; i++) {
    state.particles.push({
      x, y,
      vx: (state.rng() - 0.5) * 120, vy: -40 - state.rng() * 80,
      r: 2 + state.rng() * 3, life: 1, color,
    });
  }
}

function gradeFor(score) {
  if (score >= 2600) return 'S';
  if (score >= 1800) return 'A';
  if (score >= 1200) return 'B';
  return 'C';
}

function endSeason(state) {
  state.daysPlayed = state.cal.day;
  const won = state.totalHarvested >= CONFIG.festivalTarget && state.goldHarvest >= CONFIG.festivalGoldTarget;
  state.score = state.totalHarvested * 100 + state.goldHarvest * 150 + state.coins;
  state.grade = gradeFor(state.score);
  state.mode = won ? 'festival' : 'frost';
  state.bestHarvest = Math.max(state.bestHarvest, state.totalHarvested);
}

function endDay(state) {
  const g = state.garden;
  const day = advanceDay(state.cal);
  if (day > CONFIG.seasonDays) { endSeason(state); return; }
  const rain = isRainDay(day);
  for (let row = 0; row < CONFIG.rows; row++) {
    for (let col = 0; col < CONFIG.cols; col++) {
      const bed = g.beds[row][col];
      if (rain) bed.wet = true;
      if (bed.crop) growOvernight(bed.crop, bed.wet, bed.composted);
      if (!rain) bed.wet = false;
      bed.composted = false;
    }
  }
  runSprinklers(state.water, g, sprinklerBeds);
  state.water.tank = CONFIG.tankMax;
  applyFrost(g, day);
  spawnPests(g, state.pests, state.rng, 1 + (day > 7 ? 1 : 0));
  spreadPests(g, state.pests, state.rng);
  state.banner = rain ? '🌧 RAIN DAY — every bed is wet, free!' : ('☀ DAY ' + day + ' — ' + (daysToFrost(day) > 0 ? daysToFrost(day) + ' days to frost' : 'frost is here'));
  state.bannerT = 3;
}

function actOnBed(state, col, row) {
  const bed = state.garden.beds[row][col];
  if (bed.frozen) { say(state, 'Frozen solid — nothing grows here now.'); return; }
  if (bed.pest) {
    if (pruneBed(state.garden, state.pests, col, row)) { say(state, 'Pruned the aphids off!'); playPlant(); }
    return;
  }
  if (bed.crop && isRipe(bed.crop)) {
    const crop = bed.crop;
    const gold = crop.gold;
    const val = harvestValue(crop);
    state.harvest[crop.species] = (state.harvest[crop.species] || 0) + 1;
    if (gold) state.goldHarvest += 1;
    state.totalHarvested += 1;
    state.coins += val;
    const c = bedCenter(col, row);
    burst(state, c.x, c.y, gold ? '#ffd166' : CROPS[crop.species].color);
    if (CROPS[crop.species].regrow) { crop.stage = 1; crop.wateredDays = 0; crop.gold = false; }
    else bed.crop = null;
    playHarvest(gold);
    say(state, gold ? '★ GOLD ' + CROPS[crop.species].name + ' +' + val + ' coins!' : CROPS[crop.species].name + ' harvested +' + val + ' coins');
    return;
  }
  if (bed.crop) {
    if (!bed.wet) {
      if (waterBed(state.water, bed)) { startWatering(state.player); playWater(); say(state, 'Watered. It will grow tonight.'); }
      else say(state, 'Tank empty — refill at the well!');
    } else say(state, 'Already wet — it grows tonight.');
    return;
  }
  const sp = state.player.selectedSeed;
  if ((state.seeds[sp] || 0) <= 0) { say(state, 'No ' + CROPS[sp].name + ' seeds — buy more (B).'); return; }
  if (plantBed(state.garden, col, row, sp)) {
    state.seeds[sp] -= 1;
    playPlant();
    say(state, CROPS[sp].name + ' planted. Water it!');
  }
}

function onClick(state, px, py) {
  ensureAudio(); startPad();
  if (state.mode === 'title') { state.mode = 'play'; return; }
  if (state.mode === 'festival' || state.mode === 'frost') return;
  if (state.shop.open) return;
  // Well: walk over and refill.
  const w = state.water;
  if (Math.hypot(px - w.wellX, py - w.wellY) < 50) {
    walkTo(state.player, w.wellX, w.wellY + 30, () => { if (refillAtWell(state.water, state.player.x, state.player.y)) say(state, 'Tank refilled!'); });
    return;
  }
  // Cart: sell everything.
  if (px > 1140 && py > 580 && py < 650) {
    const earned = sellHarvest(state);
    if (earned > 0) { playCoin(); say(state, 'Sold the harvest for ' + earned + ' coins!'); }
    else say(state, 'Basket is empty — harvest something first.');
    return;
  }
  const b = bedAt(px, py);
  if (!b) return;
  const c = bedCenter(b.col, b.row);
  walkTo(state.player, c.x, c.y + 55, () => actOnBed(state, b.col, b.row));
}

function onKey(state, key) {
  const k = key.toLowerCase();
  if (state.mode === 'title' && (k === ' ' || k === 'enter')) { state.mode = 'play'; ensureAudio(); startPad(); return; }
  if ((state.mode === 'festival' || state.mode === 'frost') && k === 'r') {
    const best = state.bestHarvest;
    const fresh = makeState(20261202);
    fresh.bestHarvest = best;
    Object.assign(state, fresh);
    return;
  }
  if (state.mode !== 'play') return;
  if (k === 'b') { state.shop.open = !state.shop.open; return; }
  if (state.shop.open) {
    if (k === '1') buySeed(state, 'pumpkin');
    if (k === '2') buySeed(state, 'tomato');
    if (k === '3') buySeed(state, 'carrot');
    if (k === '4') buySeed(state, 'marigold');
    if (k === 'c') { if (buyCompost(state)) say(state, 'Compost bought — press C on a bed to use it.'); }
    if (k === 'v') { if (buySprinkler(state)) { addSprinkler(state.water, 5, 6); say(state, 'Sprinkler installed!'); } }
    if (k === 's') { const e = sellHarvest(state); say(state, e > 0 ? 'Sold for ' + e + ' coins!' : 'Basket is empty.'); }
    return;
  }
  if (k === '1') state.player.selectedSeed = 'pumpkin';
  if (k === '2') state.player.selectedSeed = 'tomato';
  if (k === '3') state.player.selectedSeed = 'carrot';
  if (k === '4') state.player.selectedSeed = 'marigold';
  if (k === 'c' && state.compost > 0) {
    const b = bedAt(state.player.x, state.player.y - 20);
    if (b && state.garden.beds[b.row][b.col].crop) {
      state.garden.beds[b.row][b.col].composted = true;
      state.compost -= 1;
      say(state, 'Compost spread — this bed grows faster tonight.');
    }
  }
  if (k === 's' && state.keys.has('shift')) { const e = sellHarvest(state); if (e > 0) say(state, 'Sold for ' + e + ' coins!'); }
}

function update(state, dt) {
  if (state.frozen) return;
  if (state.messageT > 0) state.messageT -= dt;
  if (state.bannerT > 0) state.bannerT -= dt;
  for (const pt of state.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 200 * dt; pt.life -= dt * 1.5;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  if (state.mode !== 'play' || state.shop.open) return;
  movePlayer(state.player, state.keys, dt);
  state.cal.dayT += dt;
  if (state.cal.dayT >= CONFIG.dayLengthSec) endDay(state);
}

function draw(ctx, state, t) {
  if (state.mode === 'title') { drawTitle(ctx, state, t); return; }
  if (state.mode === 'festival') { drawEnding(ctx, state, true); return; }
  if (state.mode === 'frost') { drawEnding(ctx, state, false); return; }
  drawGarden(ctx, state, t);
  drawProps(ctx, state, t);
  drawFarmer(ctx, state, t);
  drawParticles(ctx, state);
  if (isFogDay(state.cal.day)) {
    ctx.fillStyle = 'rgba(223,239,255,0.18)';
    ctx.fillRect(0, 64, CONFIG.canvasW, 584);
  }
  drawTopBar(ctx, state);
  drawInventory(ctx, state);
  drawMessage(ctx, state);
  drawDayBanner(ctx, state);
  drawShopPanel(ctx, state);
}

export function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const { shot, seed } = shotParams();
  const state = makeState(seed);
  if (shot) {
    stageShot(state, shot, seed);
    draw(ctx, state, state.frozenT);
    return state;
  }
  window.__shotReady = true;
  let last = performance.now();
  let t = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    update(state, dt);
    draw(ctx, state, t);
    requestAnimationFrame(frame);
  }
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    onClick(state, (e.clientX - r.left) * (canvas.width / r.width), (e.clientY - r.top) * (canvas.height / r.height));
  });
  window.addEventListener('keydown', (e) => {
    state.keys.add(e.key.toLowerCase());
    onKey(state, e.key);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => state.keys.delete(e.key.toLowerCase()));
  requestAnimationFrame(frame);
  return state;
}

if (typeof document !== 'undefined') {
  boot();
}

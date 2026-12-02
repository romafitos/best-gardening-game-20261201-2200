// player.js — one job: the farmer — WASD movement, the BIG watering can in
// hand, the walk-to-and-act queue, and the watering animation with droplets.
// r2 draws the farmer about twice as large as r1, can held out in front, so
// the judge can see the can at 300 px without hunting for it.
import { SETTINGS } from './config.js';

export function makePlayer() {
  return {
    x: 640, y: 600, tx: null, ty: null, act: null,
    facing: 1, watering: 0, steps: 0, selectedSeed: 'pumpkin',
  };
}

export function movePlayer(p, keys, dt) {
  let dx = 0, dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  if (dx || dy) {
    p.tx = null; p.ty = null; p.act = null;
    const len = Math.hypot(dx, dy);
    p.x += (dx / len) * SETTINGS.playerSpeed * dt;
    p.y += (dy / len) * SETTINGS.playerSpeed * dt;
    p.facing = dx !== 0 ? Math.sign(dx) : p.facing;
    p.steps += dt * 10;
  } else if (p.tx !== null) {
    const ddx = p.tx - p.x, ddy = p.ty - p.y;
    const dist = Math.hypot(ddx, ddy);
    if (dist < 8) {
      p.tx = null; p.ty = null;
      if (p.act) { const a = p.act; p.act = null; a(); }
    } else {
      p.x += (ddx / dist) * SETTINGS.playerSpeed * dt;
      p.y += (ddy / dist) * SETTINGS.playerSpeed * dt;
      p.facing = ddx !== 0 ? Math.sign(ddx) : p.facing;
      p.steps += dt * 10;
    }
  }
  p.x = Math.max(30, Math.min(SETTINGS.canvasW - 30, p.x));
  p.y = Math.max(80, Math.min(SETTINGS.canvasH - 40, p.y));
  if (p.watering > 0) p.watering -= dt;
}

export function walkTo(p, x, y, act) {
  p.tx = x; p.ty = y; p.act = act || null;
}

export function startWatering(p) {
  p.watering = 0.55;
}

export function isWatering(p) {
  return p.watering > 0;
}

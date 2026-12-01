// render.js — one job: draw the world — beds, crops at every stage, frost,
// the farmer with the watering can, the well, the cart, the scarecrow, and the
// title and ending screens. All art is procedural: no image files anywhere.
import { CONFIG } from './config.js';
import { CROPS } from './crops.js';
import { bedRect, bedCenter } from './garden.js';
import { frozenRows } from './frost.js';
import { isWatering } from './player.js';

const P = CONFIG.palette;

function text(ctx, s, x, y, size, color, align) {
  ctx.font = 'bold ' + size + 'px sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// One crop plant, drawn differently at each of its four stages so the stages
// read at 300 px: sprout (two leaves), leaves (bush), bud (flower), ripe (fruit).
export function drawCrop(ctx, crop, cx, cy, t) {
  if (!crop) return;
  const sp = CROPS[crop.species];
  const sway = Math.sin(t * 2 + cx) * 2;
  ctx.save();
  ctx.translate(cx + sway, cy);
  if (crop.wilted) {
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(0, -12); ctx.lineTo(8, 0); ctx.stroke();
    text(ctx, '🥀', 0, -16, 18, '#bcaaa4', 'center');
    ctx.restore();
    return;
  }
  if (crop.stage === 0) {
    ctx.strokeStyle = P.leafLight; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -10); ctx.stroke();
    ctx.fillStyle = P.leafLight;
    ctx.beginPath(); ctx.ellipse(-6, -10, 6, 3, -0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, -10, 6, 3, 0.5, 0, 7); ctx.fill();
  } else if (crop.stage === 1) {
    ctx.fillStyle = P.leaf;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.5;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * 9, -8 + Math.sin(a) * 6, 8, 4, a, 0, 7); ctx.fill();
    }
  } else if (crop.stage === 2) {
    ctx.fillStyle = P.leaf;
    ctx.beginPath(); ctx.ellipse(0, -6, 12, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = sp.color;
    ctx.beginPath(); ctx.arc(0, -16, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-2, -18, 2, 0, 7); ctx.fill();
  } else {
    if (crop.gold) {
      ctx.fillStyle = 'rgba(255,209,102,0.55)';
      ctx.beginPath(); ctx.arc(0, -12, 20 + Math.sin(t * 3) * 2, 0, 7); ctx.fill();
    }
    if (crop.species === 'pumpkin') {
      ctx.fillStyle = sp.ripe;
      ctx.beginPath(); ctx.ellipse(0, -10, 16, 12, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c25700'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, -20); ctx.quadraticCurveTo(0, -4, -6, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, -20); ctx.quadraticCurveTo(0, -4, 6, 0); ctx.stroke();
    } else if (crop.species === 'tomato') {
      ctx.fillStyle = sp.ripe;
      for (const [ox, oy] of [[-8, -8], [8, -8], [0, -16]]) { ctx.beginPath(); ctx.arc(ox, oy, 7, 0, 7); ctx.fill(); }
      ctx.fillStyle = P.leaf;
      ctx.beginPath(); ctx.ellipse(0, -22, 10, 3, 0, 0, 7); ctx.fill();
    } else if (crop.species === 'carrot') {
      ctx.fillStyle = P.leaf;
      ctx.beginPath(); ctx.ellipse(-4, -20, 4, 10, -0.3, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4, -20, 4, 10, 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = sp.ripe;
      ctx.beginPath(); ctx.moveTo(-7, -12); ctx.lineTo(7, -12); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = sp.ripe;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 8, -14 + Math.sin(a) * 8, 5, 3, a, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#8d4e00';
      ctx.beginPath(); ctx.arc(0, -14, 4, 0, 7); ctx.fill();
    }
  }
  if (crop.infested) {
    ctx.fillStyle = P.pest;
    for (const [ox, oy] of [[-10, -4], [10, -4], [0, 2]]) { ctx.beginPath(); ctx.arc(ox, oy, 3, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}

export function drawGarden(ctx, state, t) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.canvasH);
  g.addColorStop(0, P.skyTop); g.addColorStop(0.35, '#f7a13b'); g.addColorStop(1, P.grass);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
  ctx.fillStyle = P.grass;
  ctx.fillRect(0, 64, CONFIG.canvasW, CONFIG.canvasH - 64);
  // Dirt paths between bed blocks.
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(40, 90, 1200, 470);
  for (let row = 0; row < CONFIG.rows; row++) {
    for (let col = 0; col < CONFIG.cols; col++) {
      const bed = state.garden.beds[row][col];
      const r = bedRect(col, row);
      ctx.fillStyle = P.bedEdge;
      ctx.fillRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
      ctx.fillStyle = bed.wet ? P.soilWet : P.soil;
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(r.x, r.y + (r.h / 4) * i); ctx.lineTo(r.x + r.w, r.y + (r.h / 4) * i); ctx.stroke();
      }
      if (bed.crop) {
        const c = bedCenter(col, row);
        drawCrop(ctx, bed.crop, c.x, c.y + 14, t);
      }
      if (bed.frozen) {
        ctx.fillStyle = 'rgba(223,239,255,0.75)';
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        for (let i = 0; i < 3; i++) {
          const fx = r.x + 12 + i * 28, fy = r.y + 10 + (i % 2) * 22;
          ctx.beginPath(); ctx.moveTo(fx, fy - 6); ctx.lineTo(fx, fy + 6); ctx.moveTo(fx - 6, fy); ctx.lineTo(fx + 6, fy); ctx.stroke();
        }
      }
    }
  }
  // Frost warning line at the frozen boundary.
  const fr = frozenRows(state.cal.day);
  if (fr > 0 && fr < CONFIG.rows) {
    const y = CONFIG.gardenY + fr * (CONFIG.bedH + CONFIG.bedGapY) - 3;
    ctx.fillStyle = 'rgba(223,239,255,0.9)';
    ctx.fillRect(CONFIG.gardenX, y, CONFIG.cols * (CONFIG.bedW + CONFIG.bedGapX), 5);
    text(ctx, '❄ FROST LINE ❄', 640, y - 14, 18, P.frost, 'center');
  }
}

export function drawProps(ctx, state, t) {
  // Well (bottom-left): the only refill for the tank.
  const w = state.water;
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(w.wellX - 26, w.wellY - 18, 52, 36);
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(w.wellX - 26, w.wellY - 18, 52, 8);
  ctx.fillStyle = '#4fc3f7';
  ctx.beginPath(); ctx.ellipse(w.wellX, w.wellY + 4, 16, 6, 0, 0, 7); ctx.fill();
  text(ctx, 'WELL', w.wellX, w.wellY + 30, 13, P.textLight, 'center');
  // Scarecrow (mid-garden, right side).
  const sc = state.pests.scarecrow;
  const c = bedCenter(sc.col, sc.row);
  const sx = c.x + 60, sy = c.y - 30;
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(sx, sy - 26); ctx.lineTo(sx, sy + 26); ctx.moveTo(sx - 20, sy - 8); ctx.lineTo(sx + 20, sy - 8); ctx.stroke();
  ctx.fillStyle = '#ffca28';
  ctx.beginPath(); ctx.moveTo(sx - 18, sy - 10); ctx.lineTo(sx + 18, sy - 10); ctx.lineTo(sx, sy - 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e53935';
  ctx.beginPath(); ctx.arc(sx, sy - 14, 7, 0, 7); ctx.fill();
  // Market cart (bottom-right): click to sell.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(1150, 600, 90, 26);
  ctx.fillStyle = '#4e2f18';
  ctx.beginPath(); ctx.arc(1165, 632, 8, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(1225, 632, 8, 0, 7); ctx.fill();
  text(ctx, '🛒 SELL', 1195, 590, 16, P.textLight, 'center');
}

export function drawFarmer(ctx, state, t) {
  const p = state.player;
  const bob = Math.sin(p.steps) * 2;
  const x = p.x, y = p.y + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.3, 1.3);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 26, 22, 7, 0, 0, 7); ctx.fill();
  // Body: blue shirt, brown overalls.
  ctx.fillStyle = '#1565c0';
  ctx.fillRect(-13, -6, 26, 22);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-13, 8, 26, 18);
  // Head + straw hat.
  ctx.fillStyle = '#ffcc9e';
  ctx.beginPath(); ctx.arc(0, -16, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffca28';
  ctx.beginPath(); ctx.ellipse(0, -22, 18, 5, 0, 0, 7); ctx.fill();
  ctx.fillRect(-9, -32, 18, 10);
  // Watering can in the right hand, tilted while watering, with droplets.
  const tilt = isWatering(p) ? -0.7 : -0.15;
  ctx.save();
  ctx.translate(16 * p.facing, 2);
  ctx.rotate(tilt * p.facing);
  ctx.fillStyle = '#90a4ae';
  ctx.fillRect(0, -6, 20, 12);
  ctx.fillStyle = '#78909c';
  ctx.fillRect(18, -3, 10, 4);
  ctx.restore();
  if (isWatering(p)) {
    ctx.fillStyle = P.waterBlue;
    for (let i = 0; i < 6; i++) {
      const dx = 26 * p.facing + i * 4 * p.facing;
      const dy = 10 + i * 7;
      ctx.beginPath(); ctx.arc(dx, dy, 3, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawParticles(ctx, state) {
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawTitle(ctx, state, t) {
  drawGarden(ctx, state, t);
  ctx.fillStyle = 'rgba(30,15,5,0.55)';
  ctx.fillRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
  text(ctx, '🌻 LASTLIGHT GARDEN', 640, 190, 64, P.gold, 'center');
  text(ctx, 'Harvest before the first frost.', 640, 250, 30, P.textLight, 'center');
  text(ctx, 'WASD move · click a bed to plant / water / harvest · 1-4 seeds · B shop · S sell', 640, 320, 22, P.textLight, 'center');
  text(ctx, 'Frost comes on Day 12 — fill the festival basket (12 harvests, 3 gold) first.', 640, 360, 22, P.frost, 'center');
  text(ctx, '▶ CLICK TO PLAY', 640, 450, 30, P.gold, 'center');
  const best = state.bestHarvest || 0;
  if (best > 0) text(ctx, 'Best harvest: ' + best + ' crops', 640, 500, 20, P.textLight, 'center');
}

export function drawEnding(ctx, state, won) {
  ctx.fillStyle = won ? 'rgba(20,40,10,0.72)' : 'rgba(20,30,50,0.78)';
  ctx.fillRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
  if (won) {
    text(ctx, '🎉 HARVEST FESTIVAL 🎉', 640, 180, 56, P.gold, 'center');
    text(ctx, 'The basket is full before the frost!', 640, 240, 28, P.textLight, 'center');
  } else {
    text(ctx, '❄ FROST TOOK THE GARDEN ❄', 640, 180, 52, P.frost, 'center');
    text(ctx, 'The last light faded — but the seeds remember.', 640, 240, 28, P.textLight, 'center');
  }
  const h = state.harvest;
  const total = (h.pumpkin || 0) + (h.tomato || 0) + (h.carrot || 0);
  text(ctx, 'FINAL SCORE  ' + state.score, 640, 320, 44, P.gold, 'center');
  text(ctx, 'GRADE  ' + state.grade, 640, 390, 60, P.gold, 'center');
  text(ctx, 'Harvested ' + total + ' crops · ' + (state.goldHarvest || 0) + ' gold · ' + state.coins + ' coins · ' + state.daysPlayed + ' days', 640, 470, 24, P.textLight, 'center');
  text(ctx, 'Press R to play again', 640, 540, 24, P.textLight, 'center');
}

// render.js — morning light and the 3/4 allotment row.
// One job: draw the sky, cottages, fences, beds, gardener and neighbours.

import { CROPS, PALETTE } from './config.js';
import { drawPlant, stageLabel } from './plants.js';
import { drawNeighbour, drawNeighbourWater, drawNameTag, NEIGHBOUR_SPOTS } from './neighbours.js';
import { soilColour, isDry, isWet } from './soil.js';

export const VIEW = { W: 1280, H: 800 };
export const GARDEN = { x: 158, y: 56, w: 964, h: 544 };

// Seven beds per row; back row sits higher and a touch smaller (3/4 view).
export function bedRect(row, col) {
  const gap = 10;
  const bw = (GARDEN.w - gap * 6) / 7;
  const x = GARDEN.x + col * (bw + gap);
  if (row === 0) return { x, y: GARDEN.y + 118, w: bw, h: 118 };
  return { x, y: GARDEN.y + 300, w: bw, h: 138 };
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 320);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.W, 320);
  // Low morning sun.
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(1180, 90, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 215, 106, 0.35)';
  ctx.beginPath(); ctx.arc(1180, 90, 52, 0, Math.PI * 2); ctx.fill();
  // Drifting clouds (fixed seed so shots are identical).
  const rnd = mulberry32(19);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = 80 + rnd() * 1000;
    const cy = 30 + rnd() * 70;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 4, 34, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass base.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 300, VIEW.W, VIEW.H - 300);
  ctx.fillStyle = PALETTE.grassDark;
  const rnd2 = mulberry32(7);
  for (let i = 0; i < 60; i++) {
    const gx = rnd2() * VIEW.W;
    const gy = 310 + rnd2() * 480;
    ctx.fillRect(gx, gy, 5, 2);
  }
}

function drawCottage(ctx, x, y, s, wall, roof) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = wall; ctx.fillRect(-34, -26, 68, 34);
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(-42, -24); ctx.lineTo(0, -52); ctx.lineTo(42, -24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(-8, -10, 16, 18);
  ctx.fillStyle = '#bfe3f2';
  ctx.fillRect(-28, -18, 12, 12); ctx.fillRect(16, -18, 12, 12);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2;
  ctx.strokeRect(-28, -18, 12, 12); ctx.strokeRect(16, -18, 12, 12);
  ctx.fillStyle = '#7a5233'; ctx.fillRect(26, -26, 8, 26);
  ctx.restore();
}

function drawPicketFence(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = PALETTE.fence;
  ctx.strokeStyle = '#d8cdb2'; ctx.lineWidth = 1;
  for (let px = x; px < x + w; px += 16) {
    ctx.beginPath();
    ctx.moveTo(px, y + 22); ctx.lineTo(px, y + 4); ctx.lineTo(px + 6, y); ctx.lineTo(px + 12, y + 4); ctx.lineTo(px + 12, y + 22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillRect(x, y + 10, w, 4);
  ctx.fillRect(x, y + 18, w, 4);
  ctx.restore();
}

function drawBrickPath(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = PALETTE.brick;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.brickDark; ctx.lineWidth = 2;
  for (let bx = x; bx < x + w; bx += 34) {
    ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx, y + h); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  ctx.restore();
}

function drawBed(ctx, save, idx, row, col, t) {
  const p = save.plots[idx];
  const r = bedRect(row, col);
  // Soil with a front face for the 3/4 look.
  ctx.fillStyle = PALETTE.soilEdge;
  ctx.beginPath(); ctx.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 12, 10); ctx.fill();
  ctx.fillStyle = soilColour(p);
  ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill();
  // Wet sheen / dry cracks.
  if (isWet(p)) {
    ctx.fillStyle = 'rgba(180, 210, 240, 0.25)';
    ctx.beginPath(); ctx.ellipse(r.x + r.w * 0.3, r.y + r.h * 0.3, r.w * 0.3, 8, 0, 0, Math.PI * 2); ctx.fill();
  } else if (isDry(p)) {
    ctx.strokeStyle = 'rgba(60, 35, 15, 0.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(r.x + 20, r.y + 20); ctx.lineTo(r.x + 34, r.y + 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.x + r.w - 30, r.y + 40); ctx.lineTo(r.x + r.w - 44, r.y + 56); ctx.stroke();
  }
  // Three plants per bed.
  const crop = p.crop;
  const s = row === 0 ? 0.85 : 1.0;
  for (let k = 0; k < 3; k++) {
    const px = r.x + r.w * (0.22 + k * 0.28);
    const py = r.y + r.h - 18 - (k % 2) * 8;
    drawPlant(ctx, crop, p.stage, px, py, s);
  }
  // READY glow on stage-4 beds.
  if (p.stage >= 4) {
    ctx.strokeStyle = 'rgba(242, 192, 24, 0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8); ctx.stroke();
    ctx.fillStyle = '#f2c018';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('READY', r.x + r.w / 2, r.y + 13);
  }
  // Moisture meter, top-right of the bed.
  const mw = 34;
  const mx = r.x + r.w - mw - 5;
  const my = r.y + r.h - 12;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(mx, my, mw, 6);
  ctx.fillStyle = p.moisture >= 60 ? '#5aa3e8' : p.moisture >= 30 ? '#e8c85a' : '#d96a4a';
  ctx.fillRect(mx, my, mw * (p.moisture / 100), 6);
  // Hovered plot outline.
  if (save.hoveredPlot === idx) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(r.x - 5, r.y - 5, r.w + 10, r.h + 10, 10); ctx.stroke();
    ctx.fillStyle = '#3a2a18';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    const label = `${CROPS[crop].name} · ${stageLabel(p.stage)} · ${p.moisture}% water`;
    ctx.fillText(label, r.x, r.y - 10);
  }
}

// The gardener, watering can in hand, mid-water over the front sunflowers.
// `face` is 'left' or 'right': the can side and the water arc follow it.
function drawGardener(ctx, x, y, t, harvesting, face) {
  ctx.save();
  ctx.translate(x, y);
  if (face === 'left') ctx.scale(-1, 1);
  // Legs.
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-5, -20); ctx.lineTo(-8, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -20); ctx.lineTo(9, 0); ctx.stroke();
  // Apron dress.
  ctx.fillStyle = '#3f7d33';
  ctx.beginPath(); ctx.moveTo(-11, -46); ctx.lineTo(11, -46); ctx.lineTo(14, -18); ctx.lineTo(-14, -18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.fillRect(-8, -44, 16, 20);
  // Arm holding the can out to the right.
  ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(9, -40); ctx.lineTo(26, -30); ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(0, -54, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.arc(0, -58, 10, Math.PI, 0); ctx.fill();
  ctx.fillRect(-15, -59, 30, 4);
  // Watering can.
  ctx.fillStyle = '#7a8a99';
  ctx.beginPath(); ctx.roundRect(22, -34, 20, 12, 4); ctx.fill();
  ctx.fillStyle = '#5a6b7a';
  ctx.beginPath(); ctx.moveTo(40, -32); ctx.lineTo(52, -26); ctx.lineTo(52, -20); ctx.lineTo(40, -24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a9aa9';
  ctx.fillRect(26, -40, 6, 6);
  // Water arc + droplets onto the sunflower bed.
  if (!harvesting) {
    ctx.strokeStyle = 'rgba(120,180,240,0.9)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) {
      const p = ((t * 0.7 + i / 9) % 1);
      const dx = 54 + p * 46;
      const dy = -24 + p * p * 46;
      ctx.beginPath(); ctx.arc(dx, dy, 2.6, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(120,180,240,0.35)';
    ctx.beginPath(); ctx.ellipse(104, 26, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawNoticeBoard(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(x - 4, y, 8, 46); ctx.fillRect(x + 76, y, 8, 46);
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath(); ctx.roundRect(x - 12, y - 34, 104, 52, 6); ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark; ctx.lineWidth = 2;
  ctx.strokeRect(x - 12, y - 34, 104, 52);
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('NOTICE BOARD', x + 40, y - 18);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('Seed Fair · Day 21', x + 40, y + 2);
  ctx.restore();
}

export function drawGarden(ctx, save, scene) {
  const t = scene.t;
  drawSky(ctx, t);
  // Cottages at the back.
  drawCottage(ctx, 300, 150, 1.0, '#f2d8a8', '#b85a3a');
  drawCottage(ctx, 640, 146, 0.9, '#e8c8a8', '#7a5a3a');
  drawCottage(ctx, 960, 150, 1.0, '#d8e8c8', '#5a7a4a');
  // Trees.
  ctx.fillStyle = '#4a7a2e';
  for (const [tx, ty] of [[180, 130], [1120, 128], [480, 120]]) {
    ctx.beginPath(); ctx.arc(tx, ty, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b4a2c'; ctx.fillRect(tx - 4, ty + 10, 8, 26);
    ctx.fillStyle = '#4a7a2e';
  }
  // White picket fence along the back of the row.
  drawPicketFence(ctx, GARDEN.x, GARDEN.y + 96, GARDEN.w);
  // Notice board (Pip's spot) above the fence, right end.
  drawNoticeBoard(ctx, GARDEN.x + GARDEN.w - 210, GARDEN.y + 84);
  // Beds: back row 0–6, front row 7–13.
  for (let i = 0; i < 7; i++) drawBed(ctx, save, i, 0, i, t);
  drawBrickPath(ctx, GARDEN.x, GARDEN.y + 246, GARDEN.w, 34);
  for (let i = 0; i < 7; i++) drawBed(ctx, save, 7 + i, 1, i, t);
  drawBrickPath(ctx, GARDEN.x, GARDEN.y + 452, GARDEN.w, 34);
  // Wildflowers along the front strip so the grass is not bare.
  const rndF = mulberry32(11);
  for (let i = 0; i < 14; i++) {
    const fx = GARDEN.x + 260 + rndF() * (GARDEN.w - 300);
    const fy = GARDEN.y + 500 + rndF() * 36;
    ctx.fillStyle = ['#e23b52', '#f2c018', '#ffffff', '#c86ae8'][i % 4];
    ctx.beginPath(); ctx.arc(fx, fy, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3f7d33';
    ctx.fillRect(fx - 1, fy + 3, 2, 6);
  }
  // Neighbours at their plots.
  const gx = GARDEN.x, gy = GARDEN.y, gw = GARDEN.w;
  drawNeighbour(ctx, 'mira', gx + gw * NEIGHBOUR_SPOTS.mira.x, gy + 250, 1.15, 'water', t);
  drawNeighbourWater(ctx, gx + gw * NEIGHBOUR_SPOTS.mira.x + 8, gy + 250, t);
  drawNameTag(ctx, 'Mira', gx + gw * NEIGHBOUR_SPOTS.mira.x, gy + 258);
  drawNeighbour(ctx, 'bram', gx + gw * NEIGHBOUR_SPOTS.bram.x, gy + 520, 1.15, 'dig', t);
  drawNameTag(ctx, 'Old Bram', gx + gw * NEIGHBOUR_SPOTS.bram.x, gy + 528);
  drawNeighbour(ctx, 'pip', gx + gw * 0.92, gy + 60, 1.0, 'point', t);
  drawNameTag(ctx, 'Pip', gx + gw * 0.92, gy + 68);
  // Gardener mid-water on the front path, can toward the front sunflower bed.
  const sun = bedRect(1, 0);
  drawGardener(ctx, sun.x + sun.w + 62, sun.y + sun.h + 46, t, scene.harvesting, 'left');
  // Harvest float text.
  if (scene.floatText) {
    ctx.save();
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c22418';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
    const fx = sun.x + sun.w / 2 + 60;
    const fy = sun.y - 44;
    ctx.strokeText(scene.floatText, fx, fy);
    ctx.fillText(scene.floatText, fx, fy);
    ctx.restore();
  }
}

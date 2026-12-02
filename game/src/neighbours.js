// neighbours.js — Mira, Old Bram and Pip, working their own plots.
// One job: the three neighbours' sprites, positions and what they offer.

import { TRADE_OFFERS } from './config.js';

// Where each neighbour stands in the garden (fractions of the garden rect).
export const NEIGHBOUR_SPOTS = {
  mira: { x: 0.86, y: 0.30, name: 'Mira', role: 'next plot · red scarf' },
  bram: { x: 0.06, y: 0.78, name: 'Old Bram', role: 'end plot · flat cap' },
  pip:  { x: 0.50, y: 0.06, name: 'Pip', role: 'notice board' },
};

export function tradeFor(id) {
  return TRADE_OFFERS.find((t) => t.id === id);
}

// A small person: dress, head, hat/scarf, arms. `pose` is 'water', 'dig' or 'point'.
export function drawNeighbour(ctx, who, x, y, s, pose, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const bob = pose === 'dig' ? Math.sin(t * 4) * 2 : Math.sin(t * 2) * 1;
  // Legs.
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-4, -16); ctx.lineTo(-5, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -16); ctx.lineTo(5, 0); ctx.stroke();
  // Dress / coat.
  ctx.fillStyle = who === 'mira' ? '#c0392b' : who === 'bram' ? '#5a6b4a' : '#2e6b8a';
  ctx.beginPath(); ctx.moveTo(-9, -34 + bob); ctx.lineTo(9, -34 + bob); ctx.lineTo(12, -14); ctx.lineTo(-12, -14); ctx.closePath(); ctx.fill();
  // Arms.
  ctx.strokeStyle = who === 'mira' ? '#c0392b' : who === 'bram' ? '#5a6b4a' : '#2e6b8a';
  ctx.lineWidth = 4;
  if (pose === 'water') {
    ctx.beginPath(); ctx.moveTo(8, -30); ctx.lineTo(20, -22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(-16, -20); ctx.stroke();
  } else if (pose === 'dig') {
    ctx.beginPath(); ctx.moveTo(8, -30); ctx.lineTo(18, -12 + bob); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(-14, -14 + bob); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(8, -30); ctx.lineTo(22, -36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(-14, -18); ctx.stroke();
  }
  // Head.
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(0, -42, 8, 0, Math.PI * 2); ctx.fill();
  if (who === 'mira') {
    // Red scarf + hair bun.
    ctx.fillStyle = '#e23b2e'; ctx.beginPath(); ctx.arc(0, -48, 8.5, Math.PI, 0); ctx.fill();
    ctx.fillRect(-8, -40, 16, 4);
    ctx.fillStyle = '#e23b2e'; ctx.beginPath(); ctx.moveTo(6, -38); ctx.lineTo(12, -28); ctx.lineTo(8, -28); ctx.closePath(); ctx.fill();
  } else if (who === 'bram') {
    // Flat cap + grey beard.
    ctx.fillStyle = '#5a4632'; ctx.beginPath(); ctx.arc(0, -47, 8.5, Math.PI, 0); ctx.fill();
    ctx.fillRect(-10, -48, 20, 3);
    ctx.fillStyle = '#d8d8d8'; ctx.beginPath(); ctx.arc(0, -35, 5, 0, Math.PI); ctx.fill();
  } else {
    // Pip: straw hat.
    ctx.fillStyle = '#e8c85a'; ctx.beginPath(); ctx.arc(0, -47, 8, Math.PI, 0); ctx.fill();
    ctx.fillRect(-11, -48, 22, 3);
  }
  ctx.restore();
}

// Mira's watering arc over her own plot (small, beside the gardener's big one).
export function drawNeighbourWater(ctx, x, y, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(120,180,240,0.85)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const p = ((t * 0.9 + i / 5) % 1);
    const dx = 22 + p * 26;
    const dy = -24 + p * p * 34;
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.2, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

// Name tag under a neighbour.
export function drawNameTag(ctx, name, x, y) {
  ctx.save();
  ctx.font = 'bold 13px Georgia, serif';
  const w = ctx.measureText(name).width + 14;
  ctx.fillStyle = 'rgba(247,234,208,0.95)';
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, 20, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(name, x, y + 11);
  ctx.restore();
}

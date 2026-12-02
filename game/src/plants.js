// plants.js — four growth stages, one recognisable silhouette per crop.
// One job: draw a crop at a stage, so every stage reads at a glance.

import { CROPS } from './config.js';

// Draw a plant of `crop` at `stage` (1–4), rooted at (x, y), scaled by s.
// Stage 1 sprout, 2 leafy bush, 3 flowering / budding, 4 fruiting / ready.
export function drawPlant(ctx, crop, stage, x, y, s) {
  const c = CROPS[crop];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  if (stage === 1) {
    // Two fresh sprout leaves.
    ctx.strokeStyle = c.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-7, -10, -13, -13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(7, -10, 13, -13); ctx.stroke();
    ctx.fillStyle = '#7fbf4a';
    ctx.beginPath(); ctx.ellipse(-13, -14, 6, 3, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(13, -14, 6, 3, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    // Leafy bush, crop-coloured leaf tips.
    ctx.fillStyle = c.leaf;
    for (const [dx, dy, r] of [[-12, -8, 9], [0, -16, 11], [12, -8, 9], [-6, -4, 8], [6, -4, 8]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#2f5d24'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -14); ctx.stroke();
  } else if (stage === 3) {
    // Flowering / budding: bush plus buds in the crop's colour.
    ctx.fillStyle = c.leaf;
    for (const [dx, dy, r] of [[-13, -9, 9], [0, -18, 11], [13, -9, 9], [0, -6, 9]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = c.colour;
    for (const [dx, dy] of [[-10, -20], [8, -22], [0, -12]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    if (crop === 'sunflower') {
      ctx.fillStyle = '#f2c018';
      ctx.beginPath(); ctx.arc(0, -24, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4a1a';
      ctx.beginPath(); ctx.arc(0, -24, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    drawRipe(ctx, crop, c);
  }
  ctx.restore();
}

// Stage 4: the payoff, each crop with its own unmistakable fruit or flower.
function drawRipe(ctx, crop, c) {
  ctx.strokeStyle = '#2f5d24'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke();
  ctx.fillStyle = c.leaf;
  ctx.beginPath(); ctx.ellipse(-11, -12, 9, 4, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(11, -14, 9, 4, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.colour;
  if (crop === 'tomato') {
    for (const [dx, dy] of [[-9, -24], [7, -28], [0, -18]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff7a5c'; ctx.beginPath(); ctx.arc(dx - 2, dy - 2, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c.colour;
    }
  } else if (crop === 'carrot') {
    ctx.fillStyle = '#3f7d33';
    ctx.beginPath(); ctx.moveTo(-6, -30); ctx.lineTo(0, -44); ctx.lineTo(6, -30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.colour;
    ctx.beginPath(); ctx.moveTo(-7, -28); ctx.lineTo(0, -8); ctx.lineTo(7, -28); ctx.closePath(); ctx.fill();
  } else if (crop === 'sunflower') {
    // Tall yellow face on a long stem.
    ctx.strokeStyle = '#2f5d24'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -52); ctx.stroke();
    ctx.fillStyle = '#f2c018';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * 13, -56 + Math.sin(a) * 13, 6, 3.5, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#6b4a1a'; ctx.beginPath(); ctx.arc(0, -56, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.arc(-3, -58, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(3, -55, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -60, 1.6, 0, Math.PI * 2); ctx.fill();
  } else if (crop === 'strawberry') {
    for (const [dx, dy] of [[-9, -22], [8, -26], [0, -16]]) {
      ctx.beginPath(); ctx.moveTo(dx, dy - 7); ctx.quadraticCurveTo(dx + 7, dy - 2, dx, dy + 7); ctx.quadraticCurveTo(dx - 7, dy - 2, dx, dy - 7); ctx.fill();
    }
  } else if (crop === 'pumpkin') {
    ctx.beginPath(); ctx.ellipse(0, -16, 14, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b85a12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -27); ctx.quadraticCurveTo(-4, -16, 0, -5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -27); ctx.quadraticCurveTo(4, -16, 0, -5); ctx.stroke();
  } else if (crop === 'moonmelon') {
    ctx.beginPath(); ctx.arc(0, -20, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8efe4';
    ctx.beginPath(); ctx.arc(-3, -23, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5e8a7a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -20, 11, 0.4, Math.PI - 0.4); ctx.stroke();
  } else if (crop === 'emberpepper') {
    for (const [dx, dy, r] of [[-8, -24, 0.5], [6, -28, -0.4], [0, -18, 0.1]]) {
      ctx.save(); ctx.translate(dx, dy); ctx.rotate(r);
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(6, 0, 0, 9); ctx.quadraticCurveTo(-6, 0, 0, -8); ctx.fill();
      ctx.restore();
    }
  }
}

export function stageLabel(stage) {
  return ['Sprout', 'Bush', 'Flowering', 'READY'][stage - 1];
}

// input.js — mouse and keyboard play.
// One job: turn clicks and keys into water / plant / harvest / trade / end-day.

import { CROPS } from './config.js';
import { bedRect } from './render.js';
import { waterPlot } from './soil.js';
import { applyTrade } from './trades.js';
import { endDaySoil } from './soil.js';

// Which plot (if any) sits under canvas point (x, y), in the 1280×800 view.
export function plotAt(x, y) {
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 7; col++) {
      const r = bedRect(row, col);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return row * 7 + col;
      }
    }
  }
  return -1;
}

export function attachInput(canvas, save, onEvent) {
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (1280 / r.width);
    const y = (e.clientY - r.top) * (800 / r.height);
    const idx = plotAt(x, y);
    if (idx >= 0) save.hoveredPlot = idx;
  });

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (1280 / r.width);
    const y = (e.clientY - r.top) * (800 / r.height);
    const idx = plotAt(x, y);
    if (idx < 0) return;
    const p = save.plots[idx];
    if (save.selectedTool === 'water') {
      const n = save.hasCanMk2 ? 3 : 1;
      for (let k = 0; k < n && idx + k < save.plots.length; k++) waterPlot(save.plots[idx + k]);
      onEvent(`Watered plot ${idx + 1}${n > 1 ? ` (+${n - 1} more)` : ''}`);
    } else if (save.selectedTool === 'plant') {
      const seed = save.selectedSeed;
      if ((save.seeds[seed] ?? 0) > 0 && p.stage === 0) {
        save.seeds[seed] -= 1;
        p.crop = seed; p.stage = 1; p.moisture = 40; p.watered = false;
        onEvent(`Planted ${CROPS[seed].name} in plot ${idx + 1}`);
      }
    } else if (save.selectedTool === 'harvest') {
      if (p.stage >= 4) {
        const c = CROPS[p.crop];
        save.basket[p.crop] = (save.basket[p.crop] ?? 0) + c.yield;
        save.harvestsTotal += c.yield;
        const coins = c.yield * c.price;
        save.coins += coins;
        save.coinsFloat = { text: `+${coins} coins`, plot: idx };
        p.stage = 0; p.crop = 'tomato'; p.moisture = 30;
        onEvent(`Harvested ${c.yield} ${c.plural} (+${coins} coins)`);
      }
    } else if (save.selectedTool === 'till') {
      p.stage = 0; p.moisture = 30; p.watered = false;
      onEvent(`Tilled plot ${idx + 1}`);
    }
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === '1') save.selectedTool = 'water';
    else if (k === '2') save.selectedTool = 'plant';
    else if (k === '3') save.selectedTool = 'harvest';
    else if (k === '4') save.selectedTool = 'till';
    else if (k === 't') {
      if (applyTrade(save, save.selectedTrade)) onEvent('Trade accepted');
    } else if (k === 'n') {
      const res = endDaySoil(save.plots);
      save.day = Math.min(28, save.day + 1);
      save.daySummary = res;
      onEvent(`Day ended: ${res.advanced} plots grew, ${res.stalled} stalled dry`);
    } else if (k === 'm') {
      const order = ['mira', 'bram', 'pip'];
      save.selectedTrade = order[(order.indexOf(save.selectedTrade) + 1) % 3];
    }
  });
}

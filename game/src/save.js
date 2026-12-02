// save.js — the shared Day-19 save state every screenshot and the game read.
// One job: hold the one consistent allotment state (day, coins, plots, inventories).

import { CROPS, SEASON, SAVE_NUMBERS } from './config.js';

// Plot layout: two rows of seven beds down the allotment row.
// stage: 1 sprout, 2 bush, 3 flowering, 4 ready. watered: watered today or not.
function plot(crop, stage, watered, moisture) {
  return { crop, stage, watered, moisture, daysLeft: Math.max(0, CROPS[crop].days - stage) };
}

export function freshSave() {
  return {
    season: SEASON.name,
    day: SEASON.day,
    daysInSeason: SEASON.daysInSeason,
    seedFairDay: SEASON.seedFairDay,
    seasonEndDay: SEASON.seasonEndDay,
    coins: SAVE_NUMBERS.coins,
    level: SAVE_NUMBERS.level,
    harvestsTotal: SAVE_NUMBERS.harvestsTotal,
    tradesDone: SAVE_NUMBERS.tradesDone,
    weather: 'Sunny',
    timeOfDay: 'Morning',
    plots: [
      // Back row (7): tomato, tomato, tomato, carrot, carrot, carrot, sunflower
      plot('tomato', 3, true, 82), plot('tomato', 3, true, 78), plot('tomato', 3, true, 85),
      plot('carrot', 2, true, 74), plot('carrot', 2, false, 18), plot('carrot', 2, true, 71),
      plot('sunflower', 4, true, 88),
      // Front row (7): sunflower, strawberry, strawberry, pumpkin, pumpkin, moonmelon, ember pepper
      plot('sunflower', 4, true, 90), plot('strawberry', 1, true, 66), plot('strawberry', 1, false, 22),
      plot('pumpkin', 2, true, 70), plot('pumpkin', 2, false, 15),
      plot('moonmelon', 3, true, 80), plot('emberpepper', 2, true, 68),
    ],
    seeds: { tomato: 5, carrot: 7, sunflower: 3, strawberry: 4, pumpkin: 2, moonmelon: 1 },
    basket: { sunflower: 14, carrot: 9, tomato: 6, strawberry: 4 },
    selectedTool: 'water',
    selectedSeed: 'tomato',
    selectedTrade: 'mira',
    hoveredPlot: 7,
    coinsFloat: null, // { text, x, y } set by a harvest moment
    daySummary: null, // set when the day ends
  };
}

export const SAVE = freshSave();

export function plotsWatered(save) {
  return save.plots.filter((p) => p.watered).length;
}

export function plotsReady(save) {
  return save.plots.filter((p) => p.stage >= 4).length;
}

export function seedCount(save) {
  return Object.values(save.seeds).reduce((a, b) => a + b, 0);
}

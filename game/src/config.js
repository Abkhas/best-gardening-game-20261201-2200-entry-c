// config.js — Allotment Row: crop table, prices, trade offers, palette.
// One job: the numbers and colours every other file reads. Nothing here draws.

export const CROPS = {
  tomato:     { name: 'Tomato',      plural: 'Tomatoes',   days: 6, price: 18, seedPrice: 6,  yield: 3, colour: '#d9392b', leaf: '#3f7d33' },
  carrot:     { name: 'Carrot',      plural: 'Carrots',    days: 3, price: 9,  seedPrice: 3,  yield: 4, colour: '#e8801e', leaf: '#4c8a3a' },
  sunflower:  { name: 'Sunflower',   plural: 'Sunflowers', days: 5, price: 14, seedPrice: 5,  yield: 2, colour: '#f2c018', leaf: '#4a7a2e' },
  strawberry: { name: 'Strawberry',  plural: 'Strawberries', days: 7, price: 22, seedPrice: 8, yield: 3, colour: '#e23b52', leaf: '#3d7a30' },
  pumpkin:    { name: 'Pumpkin',     plural: 'Pumpkins',   days: 8, price: 24, seedPrice: 9,  yield: 1, colour: '#e07a1f', leaf: '#3f7d33' },
  moonmelon:  { name: 'Moonmelon',   plural: 'Moonmelons', days: 9, price: 38, seedPrice: 0,  yield: 1, colour: '#a8d8c8', leaf: '#2e6b5e' },
  emberpepper:{ name: 'Ember Pepper', plural: 'Ember Peppers', days: 4, price: 16, seedPrice: 7, yield: 3, colour: '#c22418', leaf: '#4a7a2e' },
};

export const SEASON = { name: 'Spring', day: 19, daysInSeason: 28, seedFairDay: 21, seasonEndDay: 28 };
export const SAVE_NUMBERS = { coins: 2317, level: 7, harvestsTotal: 61, tradesDone: 9, plotsPlanted: 14, plotsTotal: 14, plotsWatered: 11 };

// The three live barter offers. One per day, picked by the player; the others wait.
export const TRADE_OFFERS = [
  { id: 'mira', giver: 'Mira', give: '5 Sunflowers', get: '3 Moonmelon seeds', note: 'Rare seeds — only from trade', selected: true },
  { id: 'bram', giver: 'Old Bram', give: '4 Pumpkins', get: '96 coins', note: 'Premium price — today only', selected: false },
  { id: 'pip', giver: "Pip's Quest", give: '6 Carrots', get: 'Watering Can Mk II', note: 'Waters 3 plots at once', selected: false },
];

export const PALETTE = {
  skyTop: '#f7e3a1', skyBottom: '#fdeec8',
  grass: '#8fbf5a', grassDark: '#79a84a',
  soilWet: '#4a3220', soilDry: '#b08a5e', soilEdge: '#6b4a2c',
  fence: '#fbf6ea', wood: '#8a5a2b', woodDark: '#6e4520',
  paper: '#f7ead0', paperEdge: '#c9a86a',
  brick: '#c07a52', brickDark: '#a35f3d',
  ink: '#3a2a18', inkSoft: '#6b4a2c', accent: '#c22418',
};

export const TOOLS = [
  { id: 'water', name: 'Watering Can', key: '1' },
  { id: 'plant', name: 'Plant Seed', key: '2' },
  { id: 'harvest', name: 'Harvest', key: '3' },
  { id: 'till', name: 'Till Plot', key: '4' },
];

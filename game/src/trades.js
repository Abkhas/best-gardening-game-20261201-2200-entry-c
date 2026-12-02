// trades.js — barter rules and the trade ledger.
// One job: what a trade costs, what it pays, and whether the player can take it.

import { CROPS, TRADE_OFFERS } from './config.js';

// Parse "5 Sunflowers" into { crop: 'sunflower', count: 5 }.
export function parseGive(give) {
  const m = give.match(/^(\d+)\s+(.+)$/);
  if (!m) return null;
  const count = Number(m[1]);
  const word = m[2].toLowerCase();
  const crop = Object.keys(CROPS).find((k) => CROPS[k].name.toLowerCase() === word.replace(/s$/, '') || CROPS[k].plural.toLowerCase() === word);
  return crop ? { crop, count } : null;
}

export function canAffordTrade(save, offer) {
  const need = parseGive(offer.give);
  if (!need) return false;
  return (save.basket[need.crop] ?? 0) >= need.count;
}

// Apply a trade to the save: spend the harvest, gain the reward, log the ledger.
export function applyTrade(save, offerId) {
  const offer = TRADE_OFFERS.find((t) => t.id === offerId);
  if (!offer || !canAffordTrade(save, offer)) return false;
  const need = parseGive(offer.give);
  save.basket[need.crop] -= need.count;
  if (offer.id === 'mira') save.seeds.moonmelon += 3;
  if (offer.id === 'bram') save.coins += 96;
  if (offer.id === 'pip') save.hasCanMk2 = true;
  save.tradesDone += 1;
  save.ledger = save.ledger || [];
  save.ledger.push({ day: save.day, giver: offer.giver, give: offer.give, get: offer.get });
  return true;
}

// Moonmelon doubles at the Seed Fair (Day 21) — the payoff for trading today.
export function marketPrice(crop, day) {
  const base = CROPS[crop].price;
  if (crop === 'moonmelon' && day >= 21) return base * 2;
  return base;
}

// Selling the whole basket at today's prices.
export function basketValue(save) {
  return Object.entries(save.basket).reduce(
    (sum, [crop, n]) => sum + n * marketPrice(crop, save.day), 0);
}

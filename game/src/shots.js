// shots.js — ?shot= camera presets with a fixed seed.
// One job: pick what each screenshot shows, from the same Day-19 save.

import { SAVE } from './save.js';

// Every shot reads the same save, so day, coins and inventories never disagree.
export function sceneForShot(shot) {
  const base = { t: 0, harvesting: false, floatText: null, proof: false, tradeZoom: false };
  if (shot === 'cover') {
    return { ...base, t: 0.6 };
  }
  if (shot === 'trade') {
    return { ...base, t: 0.6, tradeZoom: true };
  }
  if (shot === 'harvest') {
    // Sunflowers being picked: basket full, coins floating, can parked.
    return { ...base, t: 0.9, harvesting: true, floatText: '+148 coins' };
  }
  if (shot === 'proof') {
    return { ...base, t: 0.6, proof: true };
  }
  return { ...base, t: 0.6 };
}

export function shotFromUrl() {
  const q = new URLSearchParams(window.location.search);
  return { shot: q.get('shot') || 'cover', seed: Number(q.get('seed') || '19') };
}

export { SAVE };

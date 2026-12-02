// soil.js — moisture that carries between days.
// One job: water drains overnight, dry plots stall growth, wet soil reads dark.

export const MOISTURE = { WET_MIN: 60, DRY_MAX: 30, DRAIN_PER_NIGHT: 45, WATER_ADD: 55 };

// Water one plot (or three at once with the Mk II can).
export function waterPlot(plot, amount = MOISTURE.WATER_ADD) {
  plot.moisture = Math.min(100, plot.moisture + amount);
  plot.watered = true;
}

export function isWet(plot) {
  return plot.moisture >= MOISTURE.WET_MIN;
}

export function isDry(plot) {
  return plot.moisture <= MOISTURE.DRY_MAX;
}

// Overnight: moisture drains, dry plots stall a day of growth, wet plots advance.
export function endDaySoil(plots) {
  let stalled = 0;
  let advanced = 0;
  for (const p of plots) {
    const wasDry = isDry(p);
    p.moisture = Math.max(0, p.moisture - MOISTURE.DRAIN_PER_NIGHT);
    p.watered = false;
    if (wasDry) {
      stalled++;
    } else if (p.stage < 4) {
      p.stage++;
      advanced++;
    }
  }
  return { stalled, advanced };
}

// Soil colour for a plot: wet dark and reflective, dry pale and cracked.
export function soilColour(plot) {
  if (isWet(plot)) return '#4a3220';
  if (isDry(plot)) return '#b08a5e';
  return '#7a5233';
}

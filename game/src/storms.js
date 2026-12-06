// Dust storms: three named storms, one per listed sol, lasting the whole sol. A
// storm cuts visibility and drains power; the hollow shelters you, the wind map
// halves the drain.
import { STORM_SOLS, STORM_NAMES } from './config.js';

export function stormOnSol(sol) {
  return STORM_SOLS.includes(sol);
}

export function stormName(sol) {
  return STORM_NAMES[sol] || null;
}

// The next storm sol after the current sol number (1-based), or null.
export function nextStormSol(currentSol) {
  for (const s of STORM_SOLS) {
    if (s > currentSol) return s;
  }
  return null;
}

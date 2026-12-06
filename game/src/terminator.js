// The terminator: the moving line between day and night. West of it is lit, east of
// it is dark. It starts at the far east and marches west, one drift per sol, so the
// lit ground shrinks and the far sites go dark first.
import { TERM_START_X, TERM_DRIFT_PER_SOL } from './config.js';

// x position of the light/dark line after `elapsedSols` sols have passed.
export function terminatorX(elapsedSols) {
  return TERM_START_X - TERM_DRIFT_PER_SOL * elapsedSols;
}

// True when world x is in darkness at this point in the game.
export function isNight(x, elapsedSols) {
  return x > terminatorX(elapsedSols);
}

// How many sols remain before the line swallows world x (negative = already dark).
export function solsUntilDark(x, elapsedSols) {
  return (terminatorX(elapsedSols) - x) / TERM_DRIFT_PER_SOL;
}

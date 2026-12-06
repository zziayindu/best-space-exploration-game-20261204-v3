// The autopilot: a self-driving rover for verification runs (enabled with ?auto=1).
// It plays the real game through the real inputs — steer, scan, sample, dock — so a
// full playthrough can be watched and screenshotted without a human hand. It never
// touches game state directly; it only sets the rover's drive-to target and calls
// the same scan/sample actions a player would. It reads the game through a getter
// because the game object is replaced on every restart.
import { SCAN_RADIUS, LANDER, SOL_SECONDS, ROVER_MAX_SPEED, CARGO_MAX } from './config.js';
import { siteInRange } from './sites.js';
import { solsUntilDark } from './terminator.js';
import { stormOnSol } from './storms.js';

export function createAutopilot(getGame) {
  return {
    enabled: false,
    status: 'idle',
    update() {
      const g = getGame();
      if (g.phase !== 'playing') return;
      const rover = g.rover;
      const sites = g.sites;

      // In range of a site: scan it, then sample it, before moving on.
      const near = siteInRange(sites, rover.x, rover.y);
      if (near && !near.scanned) {
        g.doScan();
        this.status = `scanning ${near.name}`;
        return;
      }
      if (near && near.scanned && !near.sampled) {
        g.doSample();
        this.status = `sampling ${near.name}`;
        return;
      }

      const distTo = (x, y) => Math.hypot(x - rover.x, y - rover.y);
      const docked = distTo(LANDER.x, LANDER.y) < 95;

      // Cargo full: the hold fits two samples, so bank before going on.
      if (g.carried.count >= CARGO_MAX && !docked) {
        rover.target = { x: LANDER.x, y: LANDER.y };
        this.status = 'cargo full — banking at the lander';
        return;
      }

      // Low power: get to a recharge. The vent and the ice are one-time power;
      // the lander refills without limit.
      if (rover.power < 35 && !docked) {
        const vent = sites.find((s) => s.id === 3 && !s.scanned);
        const ice = sites.find((s) => s.id === 1 && !s.scanned);
        const rescue = [vent, ice].find((s) => s && distTo(s.x, s.y) < 750);
        if (rescue) {
          rover.target = { x: rescue.x, y: rescue.y };
          this.status = `low power — ${rescue.name} for a recharge`;
          return;
        }
        rover.target = { x: LANDER.x, y: LANDER.y };
        this.status = 'low power — returning to the lander';
        return;
      }

      // Docked and charging: wait until nearly full, then go back out.
      if (docked && rover.power < 92) {
        rover.target = null;
        this.status = 'docked — recharging';
        return;
      }

      // Storm running and exposed: shelter in the hollow if it is nearer than the
      // lander, otherwise ride it out at the lander.
      const sol = Math.floor(g.sol) + 1;
      if (stormOnSol(sol) && rover.power < 55) {
        const hollow = sites.find((s) => s.id === 7);
        const dHollow = distTo(hollow.x, hollow.y);
        const dLander = distTo(LANDER.x, LANDER.y);
        if (dHollow < 90 || dLander < 90) {
          rover.target = null;
          this.status = 'storm — sheltering';
          return;
        }
        const dest = dHollow < dLander ? hollow : LANDER;
        rover.target = { x: dest.x, y: dest.y };
        this.status = 'storm — heading for shelter';
        return;
      }

      // All sampled: go home and dock to finish.
      const remaining = sites.filter((s) => !s.sampled);
      if (remaining.length === 0) {
        rover.target = { x: LANDER.x, y: LANDER.y };
        this.status = 'survey done — returning to the lander';
        return;
      }

      // Next site: the one going dark soonest wins over the nearest, because a
      // dark site costs power to work in. Estimate the drive in sols.
      let best = null;
      let bestKey = Infinity;
      for (const s of remaining) {
        const etaSols = distTo(s.x, s.y) / (ROVER_MAX_SPEED * 0.8) / SOL_SECONDS;
        const darkIn = solsUntilDark(s.x, g.sol);
        const urgent = darkIn < etaSols + 0.6 ? -1000 : 0;
        const key = urgent + distTo(s.x, s.y);
        if (key < bestKey) { bestKey = key; best = s; }
      }
      if (best) {
        rover.target = { x: best.x, y: best.y };
        this.status = `en route — ${best.name}`;
      }
    },
  };
}

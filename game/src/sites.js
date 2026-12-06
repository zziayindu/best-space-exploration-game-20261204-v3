// The eight survey sites: scan to learn what they are, sample to bank their value.
// A site is scanned once and sampled once; the scan reveals the discovery and its
// one-time effect, the sample is what scores. Scans and samples run as channels in
// main.js — the rover must hold still in range until they complete.
import { SITES, SCAN_RADIUS } from './config.js';

export function createSites() {
  return SITES.map((s) => ({ ...s, scanned: false, sampled: false }));
}

// The nearest site within scan range of (x, y), or null.
export function siteInRange(sites, x, y) {
  let best = null;
  let bestD = SCAN_RADIUS;
  for (const s of sites) {
    const d = Math.hypot(s.x - x, s.y - y);
    if (d <= bestD) { best = s; bestD = d; }
  }
  return best;
}

export function allSampled(sites) {
  return sites.every((s) => s.sampled);
}

export function sampledCount(sites) {
  return sites.filter((s) => s.sampled).length;
}

export function scannedCount(sites) {
  return sites.filter((s) => s.scanned).length;
}

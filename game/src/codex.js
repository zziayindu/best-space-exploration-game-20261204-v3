// The field guide: the codex the rover carries. One entry per site — what it is,
// what it is worth, and the tip that keeps you alive. The atlas screen (C) reads
// straight from this, so the guide and the world can never disagree.
import { SITES, STORM_SOLS, STORM_NAMES } from './config.js';

export function codexEntries(sites) {
  return SITES.map((def) => {
    const s = sites.find((x) => x.id === def.id);
    return {
      id: def.id,
      name: def.name,
      kind: def.kind,
      value: def.value,
      tip: def.tip,
      scanned: s ? s.scanned : false,
      sampled: s ? s.sampled : false,
      discovery: s && s.scanned ? s.discovery : 'Not yet scanned — drive close and press E.',
    };
  });
}

export function stormForecast(stormHalf) {
  const list = STORM_SOLS.map((sol) => ({ sol, name: STORM_NAMES[sol] }));
  if (!stormHalf) {
    return {
      known: false,
      note: 'FORECAST UNKNOWN — sample ECHO PLAIN to chart the wind and halve storm drain.',
      storms: list,
    };
  }
  return {
    known: true,
    note: 'WIND MAP CHARTED — storms drain half power from here on.',
    storms: list,
  };
}

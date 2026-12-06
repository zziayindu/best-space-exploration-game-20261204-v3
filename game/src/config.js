// DUSTLINE world data: the basin, the clock, the sites, the storms. Everything the
// game balances on lives here so a balance tweak is one number, not a hunt.
export const WORLD_W = 2400;
export const WORLD_H = 1600;
export const VIEW_W = 1280;
export const VIEW_H = 800;

export const SEED = 7;
export const SOLS = 10;
export const SOL_SECONDS = 45;
export const TERM_START_X = 2350;
export const TERM_DRIFT_PER_SOL = 120;

export const POWER_MAX = 100;
export const DRIVE_DRAIN = 0.5; // per second while thrusting
export const IDLE_DRAIN = 0.05; // per second, always
export const NIGHT_DRAIN = 1.4; // per second extra, standing in the dark
export const STORM_DRAIN = 0.6; // per second extra, inside a dust storm
export const LIGHT_CHARGE = 0.9; // per second, standing still in daylight
export const LANDER_CHARGE = 8; // per second, docked at the lander
export const SCAN_COST = 1;
export const SAMPLE_COST = 2;
export const SCAN_RADIUS = 120;
export const LANDER_RADIUS = 95;
export const DISCOVERY_BONUS = 15;
export const TIME_BONUS_PER_SOL = 20;
export const CARGO_MAX = 2; // samples the rover can carry before it must bank
export const SCAN_TIME = 3; // seconds a scan takes, rover must stay in range
export const SAMPLE_TIME = 2; // seconds a sample takes, rover must stay in range

export const ROVER_MAX_SPEED = 130;
export const ROVER_ACCEL = 240;
export const ROVER_TURN = 2.6;
export const ROVER_RADIUS = 14;

export const LANDER = { x: 180, y: 800, name: 'LANDER KEPLER' };
export const STORM_SOLS = [3, 6, 9];
export const STORM_NAMES = {
  3: 'STORM HARROW',
  6: 'STORM VESPER',
  9: 'STORM LONGNIGHT',
};

// The eight survey sites. x/y are hand-placed: the far east goes dark first, so the
// route is a real decision, not a checklist. value = banked points when sampled.
export const SITES = [
  {
    id: 1, name: 'KETTLE CRATER', kind: 'ICE LENS', x: 420, y: 380, value: 20,
    discovery: 'ICE LENS: buried meltwater, drinkable once refined.',
    effect: 'power+20',
    tip: 'Scan it, then sample: the ice pays for the trip out.',
  },
  {
    id: 2, name: 'HALCYON RIDGE', kind: 'FOSSIL BED', x: 760, y: 1150, value: 30,
    discovery: 'FOSSIL BED: stromatolite traces, life once lived here.',
    effect: 'none',
    tip: 'Worth 30 banked. The ridge is slow ground, drive around the rocks.',
  },
  {
    id: 3, name: 'SABLE VENTS', kind: 'THERMAL VENT', x: 1050, y: 520, value: 25,
    discovery: 'THERMAL VENT: hot breath from below, free heat.',
    effect: 'power+30',
    tip: 'The vent recharges 30 power when sampled. Plan a stop here.',
  },
  {
    id: 4, name: 'THRENODY BASIN', kind: 'ALLOY SHARD', x: 1300, y: 1250, value: 25,
    discovery: 'ALLOY SHARD: a pre-fab plate, older than the lander.',
    effect: 'none',
    tip: 'Mid-map, mid-value. A good second stop on the way east.',
  },
  {
    id: 5, name: 'VESPER DUNES', kind: 'BURIED BEACON', x: 1620, y: 700, value: 20,
    discovery: 'BURIED BEACON: an old probe, still pinging.',
    effect: 'none',
    tip: 'The beacon marks the last easy light before the deep east.',
  },
  {
    id: 6, name: 'ANTALYA SPIRE', kind: 'CRYSTAL SPIRE', x: 1890, y: 1080, value: 35,
    discovery: 'CRYSTAL SPIRE: piezoelectric, it hums when touched.',
    effect: 'none',
    tip: 'Highest single value. It goes dark after Sol 6 — go early.',
  },
  {
    id: 7, name: 'MERIDIAN HOLLOW', kind: 'CAVE MOUTH', x: 2050, y: 420, value: 30,
    discovery: 'CAVE MOUTH: a shelter cut in the rock, storm-proof.',
    effect: 'shelter',
    tip: 'Inside the hollow, storms cannot drain you. Wait one out here.',
  },
  {
    id: 8, name: 'ECHO PLAIN', kind: 'DUST DEVIL TRACKS', x: 2200, y: 900, value: 15,
    discovery: 'DUST DEVIL TRACKS: a wind map, storms half-read.',
    effect: 'stormhalf',
    tip: 'Chart the wind and every later storm drains half as much.',
  },
];

export const RULE_LINE = 'STAY IN THE LIGHT — dark drains power, light feeds it.';

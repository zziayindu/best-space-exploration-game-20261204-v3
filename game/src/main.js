// DUSTLINE main loop: the state machine (title / playing / codex / paused / over),
// the clock, the scoring, the endings, and the debug hook the verification driver
// reads. The game itself is the modules; this file only wires them together.
import {
  VIEW_W, VIEW_H, WORLD_W, WORLD_H, SOLS, SOL_SECONDS, LANDER, LANDER_RADIUS,
  SCAN_COST, SAMPLE_COST, SCAN_RADIUS, SCAN_TIME, SAMPLE_TIME,
  DISCOVERY_BONUS, TIME_BONUS_PER_SOL, POWER_MAX, CARGO_MAX,
} from './config.js';
import { createRover, stepRover } from './rover.js';
import {
  createSites, siteInRange, allSampled, sampledCount, scannedCount,
} from './sites.js';
import { createLog, addLog } from './log.js';
import { isNight } from './terminator.js';
import { stormOnSol, stormName, nextStormSol } from './storms.js';
import { buildTerrain, drawTerrain, rockSlowAt } from './render-terrain.js';
import { drawRover } from './render-rover.js';
import { drawHud } from './render-hud.js';
import { drawTitle, drawCodex, drawPause, drawEnd } from './render-screens.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createAutopilot } from './autopilot.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const AUTO = params.get('auto') === '1';
const TIME_SCALE = Math.max(1, Math.min(4, Number(params.get('speed') || '1') || 1));

const terrain = buildTerrain();
const audio = createAudio();

function newGame() {
  const rover = createRover(LANDER.x + 120, LANDER.y);
  rover.angle = 0;
  return {
    phase: 'title',
    time: 0,
    sol: 0,
    rover,
    sites: createSites(),
    log: createLog(),
    score: 0,
    banked: 0,
    carried: { count: 0, value: 0 },
    stormHalf: false,
    channel: null, // {kind: 'scan'|'sample', site, t, dur} while a scan/sample runs
    banners: [],
    prompt: '',
    scanAnim: 0,
    end: null,
    cam: { x: 0, y: 0 },
    errors: 0,
    lastSol: 1,
    warnedStorm: false,
  };
}

let game = newGame();
const autopilot = createAutopilot(() => game);
autopilot.enabled = AUTO;

const input = createInput(canvas, (sx, sy) => ({ x: game.cam.x + sx, y: game.cam.y + sy }));

window.addEventListener('error', () => { game.errors += 1; });

function banner(text, color, life) {
  game.banners.push({ text, color: color || '#ffffff', life: life || 4 });
  if (game.banners.length > 3) game.banners.shift();
}

function startGame() {
  game = newGame();
  game.doScan = doScan;
  game.doSample = doSample;
  autopilot.enabled = AUTO;
  game.phase = 'playing';
  audio.resume();
  banner('SOL 1 — survey the terminator. Stay in the light.', '#e8b34b', 5);
}

function doScan() {
  // A scan is a channel, not an instant: hold still in range for SCAN_TIME.
  if (game.channel) return false;
  const s = siteInRange(game.sites, game.rover.x, game.rover.y);
  if (!s || s.scanned || game.rover.power < SCAN_COST) return false;
  game.rover.target = null; // plant the brakes and work
  game.channel = { kind: 'scan', site: s, t: 0, dur: SCAN_TIME };
  return true;
}

function completeScan(s) {
  s.scanned = true;
  game.rover.power -= SCAN_COST;
  game.score += DISCOVERY_BONUS;
  game.scanAnim = 1;
  addLog(game.log, Math.floor(game.sol) + 1, s.discovery);
  banner(`DISCOVERY: ${s.kind} — ${s.name} (+${DISCOVERY_BONUS})`, '#7fd4ff', 4);
  if (s.effect === 'power+20') {
    game.rover.power = Math.min(POWER_MAX, game.rover.power + 20);
    banner('ICE MELTED — +20 POWER', '#7fd4ff', 4);
  }
  if (s.effect === 'power+30') {
    game.rover.power = Math.min(POWER_MAX, game.rover.power + 30);
    banner('VENT HEAT — +30 POWER', '#ff9a5c', 4);
  }
  if (s.effect === 'stormhalf') {
    game.stormHalf = true;
    banner('WIND MAP CHARTED — storms drain half', '#e0b48a', 4);
  }
  audio.scan();
}

function doSample() {
  // A sample is a channel too, and the cargo hold only fits CARGO_MAX.
  if (game.channel) return false;
  if (game.carried.count >= CARGO_MAX) {
    banner('CARGO FULL — bank at LANDER KEPLER first', '#ff9a5c', 3);
    return false;
  }
  const s = siteInRange(game.sites, game.rover.x, game.rover.y);
  if (!s || !s.scanned || s.sampled || game.rover.power < SAMPLE_COST) return false;
  game.rover.target = null; // plant the brakes and work
  game.channel = { kind: 'sample', site: s, t: 0, dur: SAMPLE_TIME };
  return true;
}

function completeSample(s) {
  s.sampled = true;
  game.rover.power -= SAMPLE_COST;
  game.carried.count += 1;
  game.carried.value += s.value;
  addLog(game.log, Math.floor(game.sol) + 1, `SAMPLED ${s.name} — worth ${s.value}, bank it at the lander.`);
  banner(`SAMPLED: ${s.name} — ${s.value} pts (bank at the lander)`, '#9dff8a', 4);
  audio.sample();
}

function endGame(kind, title, cause, numbers, fix, breakdown) {
  game.phase = 'over';
  game.banners = [];
  game.prompt = '';
  game.end = { kind, title, cause, numbers, fix, breakdown };
  if (kind === 'win') audio.win();
  else audio.lose();
}

function finishWin() {
  const solsLeft = SOLS - (Math.floor(game.sol) + 1);
  const timeBonus = Math.max(0, solsLeft) * TIME_BONUS_PER_SOL;
  game.score += timeBonus;
  endGame(
    'win',
    'SURVEY COMPLETE',
    'All 8 sites sampled and banked at LANDER KEPLER.',
    `Finished Sol ${Math.floor(game.sol) + 1} · Power left ${Math.round(game.rover.power)} · 0 samples lost`,
    'Clean survey. Next run: finish a sol earlier — every sol left is +20.',
    [
      `Banked samples: ${game.banked}`,
      `Discoveries: ${scannedCount(game.sites)} × ${DISCOVERY_BONUS} = ${scannedCount(game.sites) * DISCOVERY_BONUS}`,
      `Time bonus: ${timeBonus} (${Math.max(0, solsLeft)} sols left × ${TIME_BONUS_PER_SOL})`,
    ],
  );
}

function finishStranded(context) {
  const near = siteInRange(game.sites, game.rover.x, game.rover.y);
  const place = near ? `near ${near.name}` : `at ${Math.round(game.rover.x)}, ${Math.round(game.rover.y)}`;
  let cause;
  let fix;
  if (context === 'night') {
    cause = `NIGHTFALL DRAIN — power hit 0 in the dark ${place}, Sol ${Math.floor(game.sol) + 1}.`;
    fix = 'The dark drains 1.4 power a second. Next run: visit the far east sites in sols 1–3, before the line swallows them, and bank at the lander before Sol 6.';
  } else if (context === 'storm') {
    cause = `STORM DRAIN — ${stormName(Math.floor(game.sol) + 1) || 'a dust storm'} bled the battery dry ${place}, Sol ${Math.floor(game.sol) + 1}.`;
    fix = 'A storm drains extra power for a whole sol. Next run: wait it out in MERIDIAN HOLLOW, or chart ECHO PLAIN first so storms drain half.';
  } else {
    cause = `OUT OF POWER — the battery hit 0 ${place}, Sol ${Math.floor(game.sol) + 1}.`;
    fix = 'Driving costs power too. Next run: sample SABLE VENTS for +30 power and dock at the lander to refill before pushing east.';
  }
  endGame(
    'lose',
    'STRANDED',
    cause,
    `Power 0 · Banked ${game.banked} · Lost unbanked ${game.carried.value} (${game.carried.count} samples)`,
    fix,
    [
      `Banked samples: ${game.banked}`,
      `Discoveries: ${scannedCount(game.sites)} × ${DISCOVERY_BONUS} = ${scannedCount(game.sites) * DISCOVERY_BONUS}`,
      `Lost unbanked: ${game.carried.value}`,
      'Time bonus: 0 (did not finish)',
    ],
  );
}

function finishTimeout() {
  const missed = game.sites.filter((s) => !s.sampled).map((s) => s.name);
  endGame(
    'lose',
    'THE LINE MOVED ON',
    `Sol ${SOLS} ended with ${sampledCount(game.sites)} of 8 sites sampled.`,
    `Banked ${game.banked} · Discoveries ${scannedCount(game.sites)} · Missed: ${missed.join(', ') || 'none'}`,
    'The line moved on after Sol 10. Next run: follow the far-east sites first — ANTALYA SPIRE goes dark after Sol 6.',
    [
      `Banked samples: ${game.banked}`,
      `Discoveries: ${scannedCount(game.sites)} × ${DISCOVERY_BONUS} = ${scannedCount(game.sites) * DISCOVERY_BONUS}`,
      'Time bonus: 0 (ran out of time)',
    ],
  );
}

function update(dt) {
  game.time += dt;

  if (game.phase === 'title') {
    if (input.wasPressed('Enter') || input.wasPressed('click')) startGame();
    return;
  }
  if (game.phase === 'over') {
    if (input.wasPressed('r') || input.wasPressed('R')) startGame();
    return;
  }
  if (game.phase === 'paused') {
    if (input.wasPressed('p') || input.wasPressed('P')) game.phase = 'playing';
    if (input.wasPressed('r') || input.wasPressed('R')) startGame();
    return;
  }
  if (game.phase === 'codex') {
    if (input.wasPressed('c') || input.wasPressed('C') || input.wasPressed('click') || input.wasPressed('Escape')) {
      game.phase = 'playing';
    }
    return;
  }

  // Playing.
  game.sol = game.time / SOL_SECONDS;
  const solNo = Math.floor(game.sol) + 1;
  const stormActive = stormOnSol(solNo);

  if (solNo !== game.lastSol) {
    game.lastSol = solNo;
    game.warnedStorm = false;
    if (stormActive) {
      banner(`${stormName(solNo)} — VISIBILITY DOWN, DRAIN UP`, '#ff9a5c', 5);
      audio.warn();
    } else {
      banner(`SOL ${solNo} — the line moves west.`, '#d8deff', 3);
    }
  }
  if (!game.warnedStorm && nextStormSol(solNo) === solNo + 1) {
    game.warnedStorm = true;
    banner(`STORM ${stormName(solNo + 1)} ARRIVES NEXT SOL`, '#ff9a5c', 4);
  }

  if (input.wasPressed('c') || input.wasPressed('C')) { game.phase = 'codex'; return; }
  if (input.wasPressed('p') || input.wasPressed('P')) { game.phase = 'paused'; return; }
  if (input.wasPressed('r') || input.wasPressed('R')) { startGame(); return; }

  const click = input.consumeClick();
  if (click) {
    game.rover.target = click;
    audio.resume();
  }

  if (input.wasPressed('e') || input.wasPressed('E')) doScan();
  if (input.wasPressed('f') || input.wasPressed('F')) doSample();

  if (autopilot.enabled) autopilot.update();

  const hollow = game.sites.find((s) => s.id === 7);
  game.rover.sheltered = Math.hypot(game.rover.x - hollow.x, game.rover.y - hollow.y) < 120;
  const docked = Math.hypot(game.rover.x - LANDER.x, game.rover.y - LANDER.y) < LANDER_RADIUS;
  const env = {
    elapsedSols: game.sol,
    stormActive,
    stormHalf: game.stormHalf,
    rockSlow: rockSlowAt(terrain, game.rover.x, game.rover.y),
    docked,
    braking: !!game.channel,
  };
  const { night } = stepRover(game.rover, input.move(), dt, env);

  // A scan or sample in progress: hold still in range or it is interrupted.
  if (game.channel) {
    const ch = game.channel;
    const d = Math.hypot(game.rover.x - ch.site.x, game.rover.y - ch.site.y);
    if (d > SCAN_RADIUS) {
      banner(`${ch.kind === 'scan' ? 'SCAN' : 'SAMPLE'} INTERRUPTED — left the site`, '#ff9a5c', 3);
      game.channel = null;
      game.scanAnim = 0;
    } else {
      ch.t += dt;
      game.scanAnim = Math.max(0, 1 - ch.t / ch.dur);
      if (ch.t >= ch.dur) {
        game.channel = null;
        game.scanAnim = 0;
        if (ch.kind === 'scan') completeScan(ch.site);
        else completeSample(ch.site);
      }
    }
  }

  if (docked && game.carried.count > 0) {
    game.banked += game.carried.value;
    game.score += game.carried.value;
    banner(`BANKED ${game.carried.value} pts at the lander`, '#9dff8a', 3);
    game.carried = { count: 0, value: 0 };
  }
  if (docked && allSampled(game.sites)) {
    finishWin();
    return;
  }

  // Prompt: what the rover can do right here, right now.
  const near = siteInRange(game.sites, game.rover.x, game.rover.y);
  if (game.channel) {
    const ch = game.channel;
    const left = Math.max(0, ch.dur - ch.t).toFixed(1);
    game.prompt = `${ch.kind === 'scan' ? 'SCANNING' : 'SAMPLING'} ${ch.site.name}… ${left}s — stay in range`;
  } else if (near && !near.scanned) game.prompt = `E  SCAN — ${near.name} (${near.kind}, ${SCAN_TIME}s)`;
  else if (near && near.scanned && !near.sampled) game.prompt = `F  SAMPLE — ${near.name} (worth ${near.value}, ${SAMPLE_TIME}s, cargo ${game.carried.count}/${CARGO_MAX})`;
  else if (docked) game.prompt = 'DOCKED — samples banking, power recharging';
  else if (night) game.prompt = 'YOU ARE IN THE DARK — head west, into the light';
  else game.prompt = '';

  for (const b of game.banners) b.life -= dt;
  game.banners = game.banners.filter((b) => b.life > 0);
  if (!game.channel && game.scanAnim > 0) game.scanAnim = Math.max(0, game.scanAnim - dt * 1.4);

  // Camera follows the rover, clamped to the basin.
  game.cam.x = Math.max(0, Math.min(WORLD_W - VIEW_W, game.rover.x - VIEW_W / 2));
  game.cam.y = Math.max(0, Math.min(WORLD_H - VIEW_H, game.rover.y - VIEW_H / 2));

  if (game.rover.power <= 0) {
    finishStranded(stormActive ? 'storm' : night ? 'night' : 'power');
    return;
  }
  if (game.sol >= SOLS) {
    finishTimeout();
  }
}

function render() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (game.phase === 'title') {
    ctx.save();
    ctx.translate(-game.cam.x, -game.cam.y);
    drawTerrain(ctx, game.cam, terrain, game.sites, 0, game.time, false);
    ctx.restore();
    drawTitle(ctx, game);
    return;
  }

  ctx.save();
  ctx.translate(-game.cam.x, -game.cam.y);
  const solNo = Math.floor(game.sol) + 1;
  drawTerrain(ctx, game.cam, terrain, game.sites, game.sol, game.time, stormOnSol(solNo));
  drawRover(ctx, game.rover, isNight(game.rover.x, game.sol), game.scanAnim, game.time);
  ctx.restore();

  // Storm vignette: the world closes in around the rover.
  if (stormOnSol(solNo) && game.phase === 'playing') {
    const rx = game.rover.x - game.cam.x;
    const ry = game.rover.y - game.cam.y;
    const vg = ctx.createRadialGradient(rx, ry, 140, rx, ry, 560);
    vg.addColorStop(0, 'rgba(20,16,10,0)');
    vg.addColorStop(1, 'rgba(20,16,10,0.55)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  drawHud(ctx, game);
  if (game.phase === 'codex') drawCodex(ctx, game);
  if (game.phase === 'paused') drawPause(ctx);
  if (game.phase === 'over') drawEnd(ctx, game);
}

let last = performance.now();
function frame(now) {
  const rawDt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  try {
    update(rawDt * TIME_SCALE);
    render();
  } catch (err) {
    // A frame must never kill the loop outright: log it and keep going so the
    // game stays alive and the error is visible in the console.
    console.error('frame error:', err && err.message ? err.message : err);
    game.errors += 1;
    game.lastError = err && err.message ? err.message : String(err);
  }
  input.endFrame();
  requestAnimationFrame(frame);
}

// The debug hook the verification driver reads: a snapshot, no setters.
window.DUSTLINE = {
  version: 3,
  state() {
    return {
      phase: game.phase,
      sol: game.sol,
      solNo: Math.floor(game.sol) + 1,
      time: game.time,
      power: game.rover.power,
      score: game.score,
      banked: game.banked,
      carried: { ...game.carried },
      scanned: scannedCount(game.sites),
      sampled: sampledCount(game.sites),
      sites: game.sites.map((s) => ({ id: s.id, name: s.name, scanned: s.scanned, sampled: s.sampled })),
      rover: { x: game.rover.x, y: game.rover.y, angle: game.rover.angle },
      stormHalf: game.stormHalf,
      autopilot: autopilot.status,
      end: game.end,
      log: game.log.entries.map((e) => ({ sol: e.sol, text: e.text })),
      errors: game.errors,
      lastError: game.lastError || null,
    };
  },
};

if (AUTO) {
  setTimeout(() => { if (game.phase === 'title') startGame(); }, 400);
}
requestAnimationFrame(frame);

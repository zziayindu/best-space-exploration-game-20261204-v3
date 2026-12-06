// The rover: heading, thrust, drift and power. It steers like a rover, not a
// spaceship: turn with A/D, thrust with W, brake with S. Clicking the map sets a
// drive-to target and it steers itself there until you take the wheel back.
import {
  ROVER_MAX_SPEED, ROVER_ACCEL, ROVER_TURN, ROVER_RADIUS, POWER_MAX,
  DRIVE_DRAIN, IDLE_DRAIN, NIGHT_DRAIN, STORM_DRAIN, LIGHT_CHARGE,
  LANDER_CHARGE, WORLD_W, WORLD_H,
} from './config.js';
import { isNight } from './terminator.js';

export function createRover(x, y) {
  return {
    x, y, vx: 0, vy: 0, angle: 0, power: POWER_MAX,
    target: null, // {x, y} drive-to target from a mouse click, or null
    thrusting: false, inStorm: false, sheltered: false,
  };
}

// One physics step. `input` is {up, down, left, right} booleans. `env` carries the
// world facts the rover needs: elapsedSols, stormActive, stormHalf (ECHO PLAIN
// charted), rockSlow, docked, braking (planted brakes while a scan/sample runs).
// The caller sets rover.sheltered before each step.
export function stepRover(rover, input, dt, env) {
  const speed = Math.hypot(rover.vx, rover.vy);
  let steer = 0;
  let thrust = 0;

  if (rover.target) {
    // Drive-to: steer toward the click, thrust until close.
    const dx = rover.target.x - rover.x;
    const dy = rover.target.y - rover.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 26) {
      rover.target = null;
    } else {
      const want = Math.atan2(dy, dx);
      let diff = want - rover.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      steer = Math.max(-1, Math.min(1, diff * 2.2));
      // Ease off the throttle as the target gets close, so the rover arrives
      // instead of overshooting through it.
      thrust = Math.abs(diff) < 1.1 ? Math.min(1, dist / 180) : 0;
    }
  }
  if (input.left) { steer = -1; rover.target = null; }
  if (input.right) { steer = 1; rover.target = null; }
  if (input.up) { thrust = 1; rover.target = null; }
  if (input.down) { thrust = -0.6; rover.target = null; }

  rover.angle += steer * ROVER_TURN * dt;
  const ax = Math.cos(rover.angle) * ROVER_ACCEL * thrust;
  const ay = Math.sin(rover.angle) * ROVER_ACCEL * thrust;
  rover.vx += ax * dt;
  rover.vy += ay * dt;

  // Rolling drag always; extra drag in rock fields; hard brakes while working.
  const drag = Math.exp(-(env.braking ? 4.0 : env.rockSlow ? 1.9 : 0.55) * dt);
  rover.vx *= drag;
  rover.vy *= drag;
  const sp = Math.hypot(rover.vx, rover.vy);
  const cap = ROVER_MAX_SPEED * (env.rockSlow ? 0.55 : 1);
  if (sp > cap) {
    rover.vx = (rover.vx / sp) * cap;
    rover.vy = (rover.vy / sp) * cap;
  }
  rover.x += rover.vx * dt;
  rover.y += rover.vy * dt;
  rover.x = Math.max(ROVER_RADIUS, Math.min(WORLD_W - ROVER_RADIUS, rover.x));
  rover.y = Math.max(ROVER_RADIUS, Math.min(WORLD_H - ROVER_RADIUS, rover.y));
  rover.thrusting = thrust > 0;

  // Power: driving costs, darkness costs more, storms cost more, standing still in
  // daylight trickles power back, docking at the lander refills fast.
  let drain = IDLE_DRAIN;
  if (thrust > 0) drain += DRIVE_DRAIN;
  const night = isNight(rover.x, env.elapsedSols);
  if (night) drain += NIGHT_DRAIN;
  if (env.stormActive && !rover.sheltered) drain += env.stormHalf ? STORM_DRAIN / 2 : STORM_DRAIN;
  rover.power -= drain * dt;
  if (!night && !rover.thrusting && !env.stormActive) rover.power += LIGHT_CHARGE * dt;
  if (env.docked) rover.power += LANDER_CHARGE * dt;
  rover.power = Math.max(0, Math.min(POWER_MAX, rover.power));
  return { speed: Math.hypot(rover.vx, rover.vy), night };
}

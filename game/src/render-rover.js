// The rover on screen: body, wheels, mast, headlight cone in the dark, thrust
// flame while accelerating, and the expanding scan ring when a scan goes out.
import { ROVER_RADIUS } from './config.js';

export function drawRover(ctx, rover, night, scanAnim, time) {
  ctx.save();
  ctx.translate(rover.x, rover.y);

  // Headlight cone: only in the dark, it is how you see what is ahead.
  if (night) {
    const cone = ctx.createRadialGradient(0, 0, 10, 0, 0, 240);
    cone.addColorStop(0, 'rgba(255,240,190,0.30)');
    cone.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 240, rover.angle - 0.45, rover.angle + 0.45);
    ctx.closePath();
    ctx.fill();
  }

  ctx.rotate(rover.angle);

  // Thrust flame (flicker follows the clock, so a render is reproducible).
  if (rover.thrusting) {
    const flick = 14 + 6 * Math.sin(time * 37);
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(-ROVER_RADIUS - 2, -6);
    ctx.lineTo(-ROVER_RADIUS - 2 - flick, 0);
    ctx.lineTo(-ROVER_RADIUS - 2, 6);
    ctx.closePath();
    ctx.fill();
  }

  // Wheels.
  ctx.fillStyle = '#1c2030';
  ctx.fillRect(-10, -ROVER_RADIUS - 3, 20, 6);
  ctx.fillRect(-10, ROVER_RADIUS - 3, 20, 6);
  // Body.
  ctx.fillStyle = '#e8b34b';
  ctx.fillRect(-ROVER_RADIUS, -9, ROVER_RADIUS * 2, 18);
  ctx.fillStyle = '#2a2f45';
  ctx.fillRect(2, -6, 12, 12);
  // Mast + camera eye.
  ctx.strokeStyle = '#c9d4e0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.lineTo(-2, -16);
  ctx.stroke();
  ctx.fillStyle = '#7fd4ff';
  ctx.beginPath();
  ctx.arc(-2, -17, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Scan ring: an expanding circle that fades as it goes.
  if (scanAnim > 0) {
    const p = 1 - scanAnim; // 1 -> 0 over the animation
    ctx.strokeStyle = `rgba(127,212,255,${0.9 * scanAnim})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rover.x, rover.y, 20 + p * 130, 0, Math.PI * 2);
    ctx.stroke();
  }
}

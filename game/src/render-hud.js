// The in-game HUD: top bar with the numbers that matter, the discovery log on the
// right, the minimap on the left, the one rule at the bottom, and the transient
// banners in the middle. Everything is drawn big enough to read at a glance.
import {
  VIEW_W, VIEW_H, WORLD_W, WORLD_H, POWER_MAX, RULE_LINE, LANDER,
} from './config.js';
import { terminatorX } from './terminator.js';
import { lastEntries } from './log.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,14,28,0.72)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(232,179,75,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

export function drawHud(ctx, game) {
  const { rover, sites, log, sol, score, carried, banked, stormActive, stormName } = game;

  // Top bar.
  panel(ctx, 0, 0, VIEW_W, 52);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8b34b';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(`SOL ${Math.min(10, Math.floor(sol) + 1)}/10`, 16, 35);
  ctx.fillStyle = '#d8deff';
  ctx.font = 'bold 18px monospace';
  const clock = `T-${Math.ceil(45 - ((sol % 1) * 45))}s`;
  ctx.fillText(clock, 150, 34);

  // Power bar.
  const px = 260;
  ctx.fillStyle = '#d8deff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('POWER', px, 22);
  ctx.fillStyle = '#222a44';
  ctx.fillRect(px, 28, 220, 14);
  const pw = (rover.power / POWER_MAX) * 220;
  ctx.fillStyle = rover.power < 25 ? '#ff5c5c' : '#7fd4ff';
  ctx.fillRect(px, 28, pw, 14);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`${Math.round(rover.power)}`, px + 228, 41);

  // Samples and score.
  ctx.fillStyle = '#d8deff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`CARGO ${carried.count}/2  (banked ${banked})`, 560, 22);
  ctx.fillText(`SCORE ${score}`, 560, 42);
  ctx.fillStyle = '#e8b34b';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('DUSTLINE', VIEW_W - 130, 34);

  // Storm banner under the top bar.
  if (stormActive) {
    panel(ctx, VIEW_W / 2 - 210, 60, 420, 30);
    ctx.fillStyle = '#ff9a5c';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${stormName} — VISIBILITY DOWN, DRAIN UP`, VIEW_W / 2, 81);
  }

  // Discovery log, right side.
  const lx = VIEW_W - 300;
  const ly = 100;
  panel(ctx, lx, ly, 288, 190);
  ctx.fillStyle = '#e8b34b';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('DISCOVERY LOG', lx + 12, ly + 22);
  ctx.font = '13px monospace';
  const entries = lastEntries(log, 6);
  if (entries.length === 0) {
    ctx.fillStyle = '#8a90b0';
    ctx.fillText('No discoveries yet.', lx + 12, ly + 48);
    ctx.fillText('Drive to a numbered site,', lx + 12, ly + 68);
    ctx.fillText('press E to scan it.', lx + 12, ly + 88);
  } else {
    entries.forEach((e, i) => {
      ctx.fillStyle = '#d8deff';
      const line = `S${e.sol} ${e.text.slice(0, 29)}${e.text.length > 29 ? '…' : ''}`;
      ctx.fillText(line, lx + 12, ly + 48 + i * 22);
    });
  }

  // Minimap, bottom left: the band, the sites, the lander, the rover. Drawn on a
  // dark slate so it reads as a UI element, not as more ground.
  const mw = 220;
  const mh = 146;
  const mx = 12;
  const my = VIEW_H - mh - 46;
  ctx.fillStyle = '#10152a';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 2;
  ctx.strokeRect(mx + 1, my + 1, mw - 2, mh - 2);
  const sx = mw / WORLD_W;
  const sy = mh / WORLD_H;
  const tx = Math.max(0, Math.min(mw, terminatorX(game.sol) * sx));
  ctx.fillStyle = '#6e5230';
  ctx.fillRect(mx + 2, my + 2, tx, mh - 4);
  ctx.fillStyle = '#0a0e20';
  ctx.fillRect(mx + 2 + tx, my + 2, mw - 4 - tx, mh - 4);
  for (const s of sites) {
    ctx.fillStyle = s.sampled ? '#9dff8a' : s.scanned ? '#d8deff' : '#e8b34b';
    ctx.beginPath();
    ctx.arc(mx + s.x * sx, my + s.y * sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ff5c5c';
  ctx.beginPath();
  ctx.arc(mx + LANDER.x * sx, my + LANDER.y * sy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(mx + rover.x * sx, my + rover.y * sy, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8deff';
  ctx.font = '12px monospace';
  ctx.fillText('MAP: gold sites, white rover', mx + 4, my + mh - 6);

  // Context prompt, bottom centre.
  ctx.textAlign = 'center';
  if (game.prompt) {
    panel(ctx, VIEW_W / 2 - 260, VIEW_H - 74, 520, 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(game.prompt, VIEW_W / 2, VIEW_H - 53);
  }

  // The one rule, always at the bottom.
  ctx.fillStyle = '#e8b34b';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(RULE_LINE, VIEW_W / 2, VIEW_H - 12);

  // Transient banners, centre.
  let by = 130;
  for (const b of game.banners) {
    ctx.globalAlpha = Math.min(1, b.life * 2);
    panel(ctx, VIEW_W / 2 - 300, by, 600, 30);
    ctx.fillStyle = b.color || '#ffffff';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(b.text, VIEW_W / 2, by + 21);
    ctx.globalAlpha = 1;
    by += 36;
  }

  // Low power warning.
  if (rover.power < 25 && game.phase === 'playing') {
    ctx.fillStyle = Math.floor(game.time * 3) % 2 === 0 ? '#ff5c5c' : '#ff9a5c';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('LOW POWER — GET TO LIGHT OR THE LANDER', VIEW_W / 2, 120);
  }
}

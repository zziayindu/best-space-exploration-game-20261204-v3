// The full screens: title, the field-guide atlas, pause, and the three endings.
// An ending always says what happened, the numbers behind it, and one FIX for the
// next run — a loss you can read is a loss you can learn from.
import { VIEW_W, VIEW_H, SOLS, RULE_LINE } from './config.js';
import { codexEntries, stormForecast } from './codex.js';

function dim(ctx) {
  ctx.fillStyle = 'rgba(6,9,20,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function bigTitle(ctx, text, y, color) {
  ctx.fillStyle = color || '#e8b34b';
  ctx.font = 'bold 56px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW_W / 2, y);
}

export function drawTitle(ctx, game) {
  dim(ctx);
  bigTitle(ctx, 'DUSTLINE', 170);
  ctx.fillStyle = '#d8deff';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('A rover survey of the terminator on planet MERIDIAN', VIEW_W / 2, 215);
  ctx.fillStyle = '#e8b34b';
  ctx.font = 'bold 19px monospace';
  ctx.fillText(RULE_LINE, VIEW_W / 2, 265);
  ctx.fillStyle = '#d8deff';
  ctx.font = '18px monospace';
  ctx.fillText('8 sites to scan and sample. 10 sols before the line moves on.', VIEW_W / 2, 310);
  ctx.fillText('Cargo holds 2 samples — bank at LANDER KEPLER to carry more.', VIEW_W / 2, 340);
  ctx.fillText('Unbanked samples are lost if you strand. Scans take 3s, samples 2s.', VIEW_W / 2, 368);
  ctx.fillStyle = '#8a90b0';
  ctx.font = '17px monospace';
  ctx.fillText('W/S drive · A/D steer · CLICK map to drive there · E scan · F sample', VIEW_W / 2, 400);
  ctx.fillText('C field guide · P pause · R restart', VIEW_W / 2, 428);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px monospace';
  const blink = Math.floor(game.time * 1.6) % 2 === 0;
  if (blink) ctx.fillText('PRESS ENTER OR CLICK TO START', VIEW_W / 2, 500);
  ctx.fillStyle = '#8a90b0';
  ctx.font = '15px monospace';
  ctx.fillText('Storms on sols 3, 6 and 9. The hollow shelters you. The vent recharges you.', VIEW_W / 2, 560);
}

export function drawCodex(ctx, game) {
  dim(ctx);
  ctx.fillStyle = '#e8b34b';
  ctx.font = 'bold 30px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('FIELD GUIDE — ATLAS OF MERIDIAN', VIEW_W / 2, 70);
  const entries = codexEntries(game.sites);
  const x0 = 90;
  const colW = 550;
  entries.forEach((e, i) => {
    const x = x0 + (i % 2) * colW;
    const y = 110 + Math.floor(i / 2) * 128;
    ctx.fillStyle = 'rgba(10,14,28,0.85)';
    ctx.fillRect(x, y, colW - 20, 116);
    ctx.strokeStyle = e.sampled ? '#9dff8a' : e.scanned ? '#d8deff' : 'rgba(232,179,75,0.5)';
    ctx.strokeRect(x + 0.5, y + 0.5, colW - 21, 115);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e8b34b';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(`${e.id}. ${e.name} — ${e.kind}`, x + 14, y + 26);
    ctx.fillStyle = '#d8deff';
    ctx.font = '15px monospace';
    ctx.fillText(e.discovery.length > 54 ? e.discovery.slice(0, 54) + '…' : e.discovery, x + 14, y + 52);
    ctx.fillStyle = '#8a90b0';
    ctx.fillText(e.tip.length > 54 ? e.tip.slice(0, 54) + '…' : e.tip, x + 14, y + 76);
    ctx.fillStyle = e.sampled ? '#9dff8a' : '#ffffff';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(e.sampled ? `SAMPLED — ${e.value} banked value` : `VALUE ${e.value} · ${e.scanned ? 'SCANNED' : 'UNSCANNED'}`, x + 14, y + 100);
  });
  const fc = stormForecast(game.stormHalf);
  ctx.fillStyle = '#ff9a5c';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(fc.note, VIEW_W / 2, 640);
  ctx.fillStyle = '#d8deff';
  ctx.font = '16px monospace';
  ctx.fillText(`Storms: ${fc.storms.map((s) => `Sol ${s.sol} ${s.name}`).join('  ·  ')}`, VIEW_W / 2, 668);
  ctx.fillStyle = '#8a90b0';
  ctx.fillText('Press C or click to close the guide', VIEW_W / 2, 720);
}

export function drawPause(ctx) {
  dim(ctx);
  bigTitle(ctx, 'PAUSED', 300, '#d8deff');
  ctx.fillStyle = '#8a90b0';
  ctx.font = '18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Press P to resume · R to restart', VIEW_W / 2, 350);
}

export function drawEnd(ctx, game) {
  dim(ctx);
  const end = game.end;
  const color = end.kind === 'win' ? '#9dff8a' : '#ff5c5c';
  bigTitle(ctx, end.title, 130, color);
  ctx.fillStyle = '#d8deff';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(end.cause, VIEW_W / 2, 180);
  ctx.font = '18px monospace';
  ctx.fillText(end.numbers, VIEW_W / 2, 214);

  // Score breakdown, line by line.
  ctx.textAlign = 'left';
  const bx = VIEW_W / 2 - 300;
  let y = 270;
  ctx.fillStyle = '#e8b34b';
  ctx.font = 'bold 19px monospace';
  ctx.fillText('SCORE BREAKDOWN', bx, y);
  y += 34;
  ctx.fillStyle = '#d8deff';
  ctx.font = '18px monospace';
  for (const line of end.breakdown) {
    ctx.fillText(line, bx, y);
    y += 30;
  }
  y += 8;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(`FINAL SCORE  ${game.score}`, bx, y);

  // The FIX: what to change next run.
  y += 56;
  ctx.fillStyle = '#e8b34b';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('FIX — NEXT RUN:', bx, y);
  y += 28;
  ctx.fillStyle = '#ffffff';
  ctx.font = '17px monospace';
  const words = end.fix.split(' ');
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > 66) {
      ctx.fillText(line.trim(), bx, y);
      y += 26;
      line = w;
    } else {
      line += ' ' + w;
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), bx, y);

  // The log, as the survey's memory — one line, cut to fit the screen.
  y += 48;
  ctx.fillStyle = '#8a90b0';
  ctx.font = '15px monospace';
  const found = game.log.entries.map((e) => `S${e.sol} ${e.text}`);
  const joined = `DISCOVERIES (${found.length}/8): ${found.join('  ·  ') || 'none'}`;
  ctx.fillText(joined.length > 88 ? joined.slice(0, 88) + '…' : joined, bx, y);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  const blink = Math.floor(game.time * 1.6) % 2 === 0;
  if (blink) ctx.fillText('PRESS R TO SURVEY AGAIN', VIEW_W / 2, VIEW_H - 60);
}

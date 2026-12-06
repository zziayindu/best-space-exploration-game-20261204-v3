// The basin: what the rover drives over. Dunes, rock fields, craters, the lander
// and the eight site markers, all laid down once from the seed. Rock fields slow
// the rover; everything else is ground to read.
import { WORLD_W, WORLD_H, SEED, LANDER, LANDER_RADIUS, SCAN_RADIUS } from './config.js';
import { mulberry32 } from './rng.js';
import { terminatorX } from './terminator.js';

export function buildTerrain() {
  const rng = mulberry32(SEED);
  const rocks = [];
  for (let i = 0; i < 16; i++) {
    rocks.push({
      x: 260 + rng() * (WORLD_W - 520),
      y: 120 + rng() * (WORLD_H - 240),
      r: 42 + rng() * 48,
    });
  }
  const craters = [];
  for (let i = 0; i < 22; i++) {
    craters.push({
      x: 120 + rng() * (WORLD_W - 240),
      y: 100 + rng() * (WORLD_H - 200),
      r: 18 + rng() * 42,
    });
  }
  const dunes = [];
  for (let i = 0; i < 260; i++) {
    dunes.push({
      x: rng() * WORLD_W,
      y: rng() * WORLD_H,
      len: 26 + rng() * 60,
      ang: (rng() - 0.5) * 0.9,
    });
  }
  const stars = [];
  for (let i = 0; i < 220; i++) {
    stars.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, r: 0.6 + rng() * 1.4 });
  }
  return { rocks, craters, dunes, stars };
}

// True when (x, y) sits inside a rock field (slow ground).
export function rockSlowAt(terrain, x, y) {
  for (const r of terrain.rocks) {
    const d = Math.hypot(r.x - x, r.y - y);
    if (d < r.r) return true;
  }
  return false;
}

const KIND_COLORS = {
  'ICE LENS': '#7fd4ff',
  'FOSSIL BED': '#e8c97a',
  'THERMAL VENT': '#ff9a5c',
  'ALLOY SHARD': '#c9d4e0',
  'BURIED BEACON': '#9dff8a',
  'CRYSTAL SPIRE': '#d98cff',
  'CAVE MOUTH': '#8a7a5c',
  'DUST DEVIL TRACKS': '#e0b48a',
};

export function drawTerrain(ctx, cam, terrain, sites, elapsedSols, time, stormActive) {
  const termX = terminatorX(elapsedSols);
  const x0 = Math.max(0, cam.x - 40);
  const x1 = Math.min(WORLD_W, cam.x + 1320);
  const y0 = Math.max(0, cam.y - 40);
  const y1 = Math.min(WORLD_H, cam.y + 840);

  // Ground: night blue-grey east of the line, dusty amber west of it.
  ctx.fillStyle = '#161d38';
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.fillStyle = '#b98a4e';
  ctx.fillRect(x0, y0, Math.min(termX, x1) - x0, y1 - y0);

  // Soft blend across the terminator band.
  const band = ctx.createLinearGradient(termX - 110, 0, termX + 110, 0);
  band.addColorStop(0, 'rgba(185,138,78,0)');
  band.addColorStop(0.5, 'rgba(232,179,75,0.45)');
  band.addColorStop(1, 'rgba(22,29,56,0)');
  ctx.fillStyle = band;
  ctx.fillRect(termX - 110, y0, 220, y1 - y0);

  // Stars only show in the dark half.
  ctx.fillStyle = '#e8ecff';
  for (const s of terrain.stars) {
    if (s.x > termX && s.x >= x0 && s.x <= x1 && s.y >= y0 && s.y <= y1) {
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.7 + s.x));
      ctx.fillRect(s.x - s.r / 2, s.y - s.r / 2, s.r, s.r);
    }
  }
  ctx.globalAlpha = 1;

  // Dune ripples.
  ctx.lineWidth = 2;
  for (const d of terrain.dunes) {
    if (d.x < x0 || d.x > x1 || d.y < y0 || d.y > y1) continue;
    ctx.strokeStyle = d.x < termX ? 'rgba(90,55,20,0.35)' : 'rgba(160,180,255,0.16)';
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x + Math.cos(d.ang) * d.len, d.y + Math.sin(d.ang) * d.len);
    ctx.stroke();
  }

  // Craters: dark ring, lighter rim.
  for (const c of terrain.craters) {
    if (c.x < x0 - 60 || c.x > x1 + 60 || c.y < y0 - 60 || c.y > y1 + 60) continue;
    ctx.strokeStyle = c.x < termX ? 'rgba(70,40,15,0.5)' : 'rgba(120,140,220,0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Rock fields: grey clusters, drawn as a few overlapping stones.
  for (const r of terrain.rocks) {
    if (r.x < x0 - r.r || r.x > x1 + r.r || r.y < y0 - r.r || r.y > y1 + r.r) continue;
    ctx.fillStyle = r.x < termX ? '#6e5a44' : '#3a4266';
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + r.x * 0.01;
      const rr = r.r * (0.35 + ((k * 37) % 10) / 22);
      ctx.beginPath();
      ctx.arc(r.x + Math.cos(a) * r.r * 0.45, r.y + Math.sin(a) * r.r * 0.45, rr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // The lander: pad, legs, dish, blinking beacon, dock ring.
  ctx.save();
  ctx.translate(LANDER.x, LANDER.y);
  ctx.strokeStyle = '#e8b34b';
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, LANDER_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#2a2f45';
  ctx.fillRect(-34, -22, 68, 44);
  ctx.strokeStyle = '#c9d4e0';
  ctx.lineWidth = 3;
  ctx.strokeRect(-34, -22, 68, 44);
  ctx.beginPath();
  ctx.moveTo(-34, 22);
  ctx.lineTo(-46, 40);
  ctx.moveTo(34, 22);
  ctx.lineTo(46, 40);
  ctx.moveTo(-34, -22);
  ctx.lineTo(-46, -40);
  ctx.moveTo(34, -22);
  ctx.lineTo(46, -40);
  ctx.stroke();
  ctx.fillStyle = Math.floor(time * 2) % 2 === 0 ? '#ff5c5c' : '#7a1a1a';
  ctx.beginPath();
  ctx.arc(0, -34, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#e8ecff';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LANDER KEPLER', LANDER.x, LANDER.y + LANDER_RADIUS + 18);

  // Site markers: icon + number, pulsing ring while unscanned.
  ctx.textAlign = 'center';
  for (const s of sites) {
    const color = KIND_COLORS[s.kind] || '#ffffff';
    const pulse = s.scanned ? 0 : 0.5 + 0.5 * Math.sin(time * 2.4 + s.id);
    if (!s.scanned) {
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.35 + 0.35 * pulse;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, SCAN_RADIUS, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.sampled ? 10 : 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10131f';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(String(s.id), s.x, s.y + 4.5);
    if (s.sampled) {
      ctx.strokeStyle = '#9dff8a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s.x - 16, s.y - 16);
      ctx.lineTo(s.x + 16, s.y + 16);
      ctx.moveTo(s.x + 16, s.y - 16);
      ctx.lineTo(s.x - 16, s.y + 16);
      ctx.stroke();
    }
    const near = Math.hypot(s.x - (cam.x + 640), s.y - (cam.y + 400)) < 520;
    if (near) {
      ctx.fillStyle = s.scanned ? '#d8deff' : color;
      ctx.font = 'bold 13px monospace';
      ctx.fillText(s.name, s.x, s.y - 26);
      if (!s.scanned) {
        ctx.fillStyle = '#e8b34b';
        ctx.fillText(s.kind, s.x, s.y + 34);
      }
    }
  }

  // Storm haze: a grey wash over the whole view while a storm runs.
  if (stormActive) {
    ctx.fillStyle = 'rgba(160,140,110,0.16)';
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
}

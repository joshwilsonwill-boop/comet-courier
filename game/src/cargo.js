// Cargo pods: glowing crates that drift across the field. Collect them to
// score; each pickup inside the combo window raises the multiplier, and a
// wave ends once its pod quota is collected.
import { CONFIG } from './config.js';

export function createCargo() {
  return { list: [], spawnTimer: 1.2 };
}

export function spawnPod(cargo, rng, x, y) {
  const px = x !== undefined ? x : 90 + rng() * (CONFIG.width - 180);
  const py = y !== undefined ? y : 110 + rng() * (CONFIG.height - 220);
  cargo.list.push({
    x: px,
    y: py,
    vx: (rng() - 0.5) * 24,
    vy: (rng() - 0.5) * 24,
    radius: CONFIG.podRadius,
    born: performance.now() / 1000,
    life: CONFIG.podLifetime,
    phase: rng() * Math.PI * 2,
    kind: rng() < 0.18 ? 'gold' : 'standard',
  });
}

export function updateCargo(cargo, dt, rng, now) {
  cargo.spawnTimer -= dt;
  if (cargo.spawnTimer <= 0) {
    spawnPod(cargo, rng);
    cargo.spawnTimer = CONFIG.podSpawnInterval * (0.8 + rng() * 0.4);
  }
  cargo.list = cargo.list.filter((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.x < 40) { p.x = 40; p.vx = Math.abs(p.vx); }
    if (p.x > CONFIG.width - 40) { p.x = CONFIG.width - 40; p.vx = -Math.abs(p.vx); }
    if (p.y < 90) { p.y = 90; p.vy = Math.abs(p.vy); }
    if (p.y > CONFIG.height - 40) { p.y = CONFIG.height - 40; p.vy = -Math.abs(p.vy); }
    return now - p.born < p.life;
  });
}

export function drawCargo(ctx, cargo, now) {
  for (const p of cargo.list) {
    const age = now - p.born;
    const blink = age > p.life - 2 ? (Math.floor(now * 8) % 2 === 0 ? 0.35 : 1) : 1;
    const pulse = 1 + Math.sin(now * 4 + p.phase) * 0.12;
    const r = p.radius * pulse;
    const gold = p.kind === 'gold';
    ctx.save();
    ctx.globalAlpha = blink;
    ctx.translate(p.x, p.y);
    // Glow ring.
    ctx.beginPath();
    ctx.arc(0, 0, r + 10, 0, Math.PI * 2);
    ctx.strokeStyle = gold ? 'rgba(255, 200, 80, 0.5)' : 'rgba(255, 194, 61, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Hex crate.
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = gold ? '#ffd94d' : '#ffc23d';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = gold ? '#fff3c4' : '#a86f00';
    ctx.stroke();
    // Crate mark.
    ctx.fillStyle = '#3a2a00';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(gold ? 'G' : 'C', 0, 1);
    ctx.restore();
  }
}

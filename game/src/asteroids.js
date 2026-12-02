// Asteroids: irregular tumbling rocks that drift in from the edges. Each
// one carries its own polygon, spin, and a graze flag so a close pass pays
// once. Density and speed grow with the wave number.
import { CONFIG } from './config.js';

function makePolygon(rng, radius) {
  const points = [];
  const n = 9 + Math.floor(rng() * 4);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = radius * (0.72 + rng() * 0.45);
    points.push({ a, r });
  }
  return points;
}

export function createAsteroids() {
  return { list: [], spawnTimer: 0.6 };
}

export function asteroidIntervalFor(wave) {
  return Math.max(
    CONFIG.asteroidIntervalFloor,
    CONFIG.asteroidBaseInterval - (wave - 1) * 0.14,
  );
}

export function asteroidSpeedFor(wave, rng) {
  const base = CONFIG.asteroidBaseSpeed + (wave - 1) * CONFIG.asteroidSpeedPerWave;
  return Math.min(CONFIG.asteroidMaxSpeed, base * (0.8 + rng() * 0.5));
}

export function spawnAsteroid(field, wave, rng, edge) {
  const radius = CONFIG.asteroidMinRadius + rng() * (CONFIG.asteroidMaxRadius - CONFIG.asteroidMinRadius);
  const side = edge !== undefined ? edge : Math.floor(rng() * 4);
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  const speed = asteroidSpeedFor(wave, rng);
  if (side === 0) { x = -radius; y = 70 + rng() * (CONFIG.height - 140); vx = speed; vy = (rng() - 0.5) * speed; }
  if (side === 1) { x = CONFIG.width + radius; y = 70 + rng() * (CONFIG.height - 140); vx = -speed; vy = (rng() - 0.5) * speed; }
  if (side === 2) { x = rng() * CONFIG.width; y = 60 - radius; vx = (rng() - 0.5) * speed; vy = speed; }
  if (side === 3) { x = rng() * CONFIG.width; y = CONFIG.height + radius; vx = (rng() - 0.5) * speed; vy = -speed; }
  const craters = [];
  const craterCount = 2 + Math.floor(rng() * 3);
  for (let i = 0; i < craterCount; i++) {
    craters.push({
      a: rng() * Math.PI * 2,
      d: radius * (0.2 + rng() * 0.45),
      r: radius * (0.12 + rng() * 0.14),
    });
  }
  field.list.push({
    x, y, vx, vy, radius,
    angle: rng() * Math.PI * 2,
    spin: (rng() - 0.5) * 1.6,
    poly: makePolygon(rng, radius),
    craters,
    grazed: false,
  });
}

export function updateAsteroids(field, wave, dt, rng) {
  field.spawnTimer -= dt;
  if (field.spawnTimer <= 0) {
    spawnAsteroid(field, wave, rng);
    field.spawnTimer = asteroidIntervalFor(wave) * (0.75 + rng() * 0.5);
  }
  const margin = 90;
  field.list = field.list.filter((a) => {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.angle += a.spin * dt;
    return (
      a.x > -margin && a.x < CONFIG.width + margin &&
      a.y > -margin && a.y < CONFIG.height + margin
    );
  });
}

export function clearAsteroidsNear(field, x, y, radius) {
  field.list = field.list.filter((a) => Math.hypot(a.x - x, a.y - y) > radius + a.radius);
}

export function drawAsteroids(ctx, field) {
  for (const a of field.list) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle);
    ctx.beginPath();
    a.poly.forEach((p, i) => {
      const px = Math.cos(p.a) * p.r;
      const py = Math.sin(p.a) * p.r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = '#8a7f72';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#5c5348';
    ctx.stroke();
    // Rim light on the upper-left edge.
    ctx.beginPath();
    ctx.arc(0, 0, a.radius * 0.92, Math.PI * 0.9, Math.PI * 1.6);
    ctx.strokeStyle = 'rgba(255, 236, 200, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(60, 50, 42, 0.55)';
    for (const c of a.craters) {
      ctx.beginPath();
      ctx.arc(Math.cos(c.a) * c.d, Math.sin(c.a) * c.d, c.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// Rendering: starfield, HUD, title and game over screens, particles and
// floating score text. All art is drawn here in code; no image assets.
import { CONFIG, COLORS } from './config.js';
import { formatScore, podsNeededForWave } from './scoring.js';
import { drawShip } from './ship.js';
import { drawAsteroids } from './asteroids.js';
import { drawCargo } from './cargo.js';

export function createBackground(rng) {
  const stars = [];
  for (let i = 0; i < 170; i++) {
    stars.push({
      x: rng() * CONFIG.width,
      y: rng() * CONFIG.height,
      r: 0.6 + rng() * 1.7,
      layer: 1 + Math.floor(rng() * 3),
      tw: rng() * Math.PI * 2,
    });
  }
  const nebulae = [];
  const nebColors = ['rgba(55, 120, 220, 0.10)', 'rgba(150, 60, 180, 0.09)', 'rgba(255, 120, 60, 0.07)'];
  for (let i = 0; i < 5; i++) {
    nebulae.push({
      x: rng() * CONFIG.width,
      y: 80 + rng() * (CONFIG.height - 160),
      r: 120 + rng() * 160,
      color: nebColors[i % nebColors.length],
    });
  }
  return { stars, nebulae };
}

export function drawBackground(ctx, bg, now, shakeX, shakeY) {
  ctx.save();
  ctx.translate(shakeX, shakeY);
  ctx.fillStyle = COLORS.space;
  ctx.fillRect(-20, -20, CONFIG.width + 40, CONFIG.height + 40);
  for (const n of bg.nebulae) {
    const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    grad.addColorStop(0, n.color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
  }
  for (const s of bg.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(now * 1.5 + s.tw);
    ctx.globalAlpha = twinkle * (0.35 + s.layer * 0.2);
    ctx.fillStyle = COLORS.star;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawHud(ctx, score, now) {
  // Score, top center.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('SCORE', CONFIG.width / 2, 10);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(formatScore(score.points), CONFIG.width / 2, 26);
  // Combo meter under the score.
  if (score.combo > 1) {
    ctx.fillStyle = COLORS.accent;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('COMBO x' + score.combo, CONFIG.width / 2, 60);
    const frac = Math.max(0, 1 - (now - score.lastPickupAt) / 4);
    ctx.fillStyle = 'rgba(255, 179, 71, 0.25)';
    ctx.fillRect(CONFIG.width / 2 - 50, 82, 100, 5);
    ctx.fillStyle = COLORS.accent;
    ctx.fillRect(CONFIG.width / 2 - 50, 82, 100 * frac, 5);
  }
  // Lives, top left, as small ships.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('LIVES', 20, 10);
  for (let i = 0; i < score.lives; i++) {
    const x = 30 + i * 30;
    const y = 40;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-6, -7);
    ctx.lineTo(-9, 0);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fillStyle = COLORS.shipHull;
    ctx.fill();
    ctx.restore();
  }
  // Wave, top right.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('WAVE', CONFIG.width - 20, 10);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(String(score.wave), CONFIG.width - 20, 26);
  // Pods to next wave, under the wave number.
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(
    'PODS ' + score.podsThisWave + '/' + podsNeededForWave(score.wave),
    CONFIG.width - 20,
    62,
  );
  // Wave banner.
  if (now < score.waveBannerUntil) {
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.accent;
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(score.bannerText, CONFIG.width / 2, 150);
  }
}

function drawTitle(ctx, now) {
  ctx.fillStyle = 'rgba(7, 11, 26, 0.55)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.accent;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('MAKE.FUN ARCADE', CONFIG.width / 2, 100);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText('COMET COURIER', CONFIG.width / 2, 215);
  ctx.fillStyle = COLORS.cyan;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Outrun the rocks. Grab the cargo. Chain the combo.', CONFIG.width / 2, 310);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Arrows or WASD to fly - hold mouse to thrust toward the cursor', CONFIG.width / 2, 380);
  ctx.fillText('Collect cargo pods to fill the wave quota - gold pods pay triple', CONFIG.width / 2, 410);
  ctx.fillText('Skim an asteroid for a graze bonus - one hit costs a life', CONFIG.width / 2, 440);
  ctx.fillText('3 lives - M mutes - R restarts instantly', CONFIG.width / 2, 470);
  const blink = Math.floor(now * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = COLORS.lime;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO LAUNCH', CONFIG.width / 2, 560);
  }
}

function drawGameOver(ctx, score, now) {
  ctx.fillStyle = 'rgba(7, 11, 26, 0.72)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.danger;
  ctx.font = 'bold 68px system-ui, sans-serif';
  ctx.fillText('GAME OVER', CONFIG.width / 2, 150);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', CONFIG.width / 2, 250);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(formatScore(score.points), CONFIG.width / 2, 272);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Waves cleared: ' + (score.wave - 1) + '   -   Cargo delivered: ' + score.podsCollected, CONFIG.width / 2, 370);
  ctx.fillText('Best combo: x' + score.bestCombo + '   -   Grazes: ' + score.grazes, CONFIG.width / 2, 404);
  const blink = Math.floor(now * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = COLORS.lime;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('PRESS R OR CLICK TO FLY AGAIN', CONFIG.width / 2, 500);
  }
}

export function createParticles() {
  return [];
}

export function burst(particles, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.7);
    particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: 0.5 + Math.random() * 0.5,
      age: 0,
      color,
      size: 2 + Math.random() * 3,
    });
  }
}

export function updateParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.98;
    p.vy *= 0.98;
    if (p.age >= p.life) particles.splice(i, 1);
  }
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

export function createFloaters() {
  return [];
}

export function addFloater(floaters, x, y, text, color) {
  floaters.push({ x, y, text, color, age: 0, life: 1.1 });
}

export function updateFloaters(floaters, dt) {
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.age += dt;
    f.y -= 42 * dt;
    if (f.age >= f.life) floaters.splice(i, 1);
  }
}

export function drawFloaters(ctx, floaters) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px system-ui, sans-serif';
  for (const f of floaters) {
    ctx.globalAlpha = 1 - f.age / f.life;
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

export function render(ctx, game, now) {
  const shake = game.shake;
  const sx = shake > 0 ? (Math.random() - 0.5) * shake * 2 : 0;
  const sy = shake > 0 ? (Math.random() - 0.5) * shake * 2 : 0;
  drawBackground(ctx, game.background, now, sx, sy);
  if (game.state === 'title') {
    drawCargo(ctx, game.cargo, now);
    drawAsteroids(ctx, game.asteroids);
    drawTitle(ctx, now);
    return;
  }
  drawCargo(ctx, game.cargo, now);
  drawAsteroids(ctx, game.asteroids);
  drawParticles(ctx, game.particles);
  if (game.state === 'playing') {
    drawShip(ctx, game.ship, now);
  }
  drawFloaters(ctx, game.floaters);
  drawHud(ctx, game.score, now);
  if (game.state === 'gameover') {
    drawGameOver(ctx, game.score, now);
  }
}

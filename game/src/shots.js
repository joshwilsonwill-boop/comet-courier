// Screenshot staging: ?shot=start|play|combo|end puts the game into a
// fixed, attractive state and paints it once, synchronously, so a capture
// takes the exact frame. Real play never uses this path.
import { CONFIG } from './config.js';
import { spawnAsteroid } from './asteroids.js';
import { spawnPod } from './cargo.js';
import { addFloater, burst } from './render.js';

function stageField(game, rng, asteroidCount, podCount) {
  game.asteroids.list = [];
  game.cargo.list = [];
  for (let i = 0; i < asteroidCount; i++) {
    spawnAsteroid(game.asteroids, game.score.wave, rng);
    const a = game.asteroids.list[game.asteroids.list.length - 1];
    // Pull the rock inside the frame instead of at an edge.
    a.x = 80 + rng() * (CONFIG.width - 160);
    a.y = 120 + rng() * (CONFIG.height - 220);
  }
  for (let i = 0; i < podCount; i++) spawnPod(game.cargo, rng);
  for (const p of game.cargo.list) p.born = game.now;
}

export function stageShot(game, name, rng) {
  const now = game.now;
  if (name === 'start') {
    game.state = 'title';
    stageField(game, rng, 7, 4);
    return;
  }
  if (name === 'play') {
    game.state = 'playing';
    game.score.points = 2450;
    game.score.lives = 2;
    game.score.wave = 3;
    game.score.combo = 3;
    game.score.bestCombo = 3;
    game.score.podsThisWave = 2;
    game.score.lastPickupAt = now - 1.2;
    game.ship.x = 460;
    game.ship.y = 430;
    game.ship.vx = 120;
    game.ship.vy = -40;
    game.ship.angle = -0.4;
    game.ship.thrusting = true;
    game.ship.flame = 0.9;
    stageField(game, rng, 9, 4);
    addFloater(game.floaters, 560, 380, '+300', '#9dff57');
    return;
  }
  if (name === 'combo') {
    game.state = 'playing';
    game.score.points = 5120;
    game.score.lives = 3;
    game.score.wave = 4;
    game.score.combo = 6;
    game.score.bestCombo = 6;
    game.score.podsThisWave = 5;
    game.score.lastPickupAt = now - 0.6;
    game.ship.x = 640;
    game.ship.y = 360;
    game.ship.vx = 0;
    game.ship.vy = 0;
    game.ship.angle = -Math.PI / 2;
    game.ship.thrusting = false;
    stageField(game, rng, 8, 5);
    burst(game.particles, 700, 330, '#ffc23d', 26, 260);
    burst(game.particles, 700, 330, '#9dff57', 14, 180);
    addFloater(game.floaters, 700, 300, '+600', '#ffc23d');
    addFloater(game.floaters, 620, 420, '+25 GRAZE', '#37e0ff');
    return;
  }
  if (name === 'end') {
    game.state = 'gameover';
    game.score.points = 12850;
    game.score.lives = 0;
    game.score.wave = 6;
    game.score.combo = 1;
    game.score.bestCombo = 5;
    game.score.podsCollected = 34;
    game.score.grazes = 12;
    game.score.podsThisWave = 3;
    stageField(game, rng, 6, 2);
    return;
  }
  game.state = 'title';
  stageField(game, rng, 7, 4);
}

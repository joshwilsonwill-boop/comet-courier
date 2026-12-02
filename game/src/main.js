// Comet Courier: the game loop, state machine, and collisions. Wires the
// small modules together and nothing else.
import { CONFIG } from './config.js';
import { mulberry32, pickSeed } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createShip, resetShip, steerShip, shipIsInvulnerable, drawShip } from './ship.js';
import {
  createAsteroids, updateAsteroids, clearAsteroidsNear, spawnAsteroid,
} from './asteroids.js';
import { createCargo, updateCargo, spawnPod } from './cargo.js';
import {
  createScore, addPodPickup, addGraze, maybeAdvanceWave, loseLife,
} from './scoring.js';
import {
  createBackground, render, createParticles, burst, updateParticles,
  createFloaters, addFloater, updateFloaters,
} from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const query = new URLSearchParams(window.location.search);
const rng = mulberry32(pickSeed(query));

function createGame() {
  return {
    state: 'title',
    now: 0,
    shake: 0,
    background: createBackground(rng),
    ship: createShip(),
    asteroids: createAsteroids(),
    cargo: createCargo(),
    score: createScore(),
    particles: createParticles(),
    floaters: createFloaters(),
  };
}

const game = createGame();
const input = createInput(canvas);
const audio = createAudio();
window.__game = game;

function setStatus(text) {
  statusEl.textContent = text;
}

function startGame() {
  game.score = createScore();
  game.asteroids = createAsteroids();
  game.cargo = createCargo();
  game.particles = createParticles();
  game.floaters = createFloaters();
  resetShip(game.ship);
  game.ship.invulnerableUntil = game.now + CONFIG.invulnerableSeconds;
  game.state = 'playing';
  game.shake = 0;
  audio.unlock();
  audio.start();
  spawnPod(game.cargo, rng);
  spawnPod(game.cargo, rng);
  for (let i = 0; i < 3; i++) spawnAsteroid(game.asteroids, 1, rng);
  setStatus('Playing. Score 0, 3 lives, wave 1.');
}

function endGame() {
  game.state = 'gameover';
  audio.gameOver();
  setStatus('Game over. Final score ' + Math.floor(game.score.points) + '.');
}

function onHit() {
  const ship = game.ship;
  const livesLeft = loseLife(game.score);
  audio.hit();
  burst(game.particles, ship.x, ship.y, '#ff4d5e', 30, 320);
  burst(game.particles, ship.x, ship.y, '#ffb347', 16, 200);
  game.shake = 16;
  clearAsteroidsNear(game.asteroids, ship.x, ship.y, 170);
  if (livesLeft <= 0) {
    endGame();
    return;
  }
  resetShip(ship);
  ship.invulnerableUntil = game.now + CONFIG.invulnerableSeconds;
  setStatus('Hit. ' + livesLeft + ' lives left.');
}

function updatePlaying(dt) {
  const now = game.now;
  steerShip(game.ship, input, dt, now);
  updateAsteroids(game.asteroids, game.score.wave, dt, rng);
  updateCargo(game.cargo, dt, rng, now);
  updateParticles(game.particles, dt);
  updateFloaters(game.floaters, dt);
  game.shake = Math.max(0, game.shake - dt * 26);

  const ship = game.ship;
  // Asteroid collisions and grazes.
  for (const a of game.asteroids.list) {
    const d = Math.hypot(a.x - ship.x, a.y - ship.y);
    const hitDist = a.radius + ship.radius - 4;
    if (d < hitDist) {
      if (!shipIsInvulnerable(ship, now)) {
        onHit();
        return;
      }
    } else if (d < hitDist + CONFIG.grazeDistance && !a.grazed) {
      a.grazed = true;
      addGraze(game.score);
      addFloater(game.floaters, ship.x, ship.y - 30, '+25 GRAZE', '#37e0ff');
      audio.graze();
    }
  }
  // Cargo pickups.
  for (let i = game.cargo.list.length - 1; i >= 0; i--) {
    const p = game.cargo.list[i];
    const d = Math.hypot(p.x - ship.x, p.y - ship.y);
    if (d < p.radius + ship.radius + 6) {
      game.cargo.list.splice(i, 1);
      const gained = addPodPickup(game.score, now, p.kind === 'gold');
      burst(game.particles, p.x, p.y, '#ffc23d', 18, 220);
      addFloater(game.floaters, p.x, p.y - 20, '+' + gained, '#9dff57');
      audio.pickup(game.score.combo);
      if (maybeAdvanceWave(game.score, now)) {
        audio.waveClear();
        game.score.bannerText = 'WAVE ' + game.score.wave;
        game.score.waveBannerUntil = now + 1.6;
      }
    }
  }
}

function updateTitle(dt) {
  updateAsteroids(game.asteroids, 1, dt, rng);
  updateCargo(game.cargo, dt, rng, game.now);
  updateParticles(game.particles, dt);
  updateFloaters(game.floaters, dt);
}

function handlePressed(codes) {
  for (const code of codes) {
    if (code === 'KeyM') {
      const muted = audio.toggleMute();
      setStatus(muted ? 'Sound muted.' : 'Sound on.');
    }
    if (game.state === 'title') {
      if (code === 'Space' || code === 'Enter') startGame();
    } else if (game.state === 'playing') {
      // Nothing: steering is held-key driven.
    } else if (game.state === 'gameover') {
      if (code === 'KeyR' || code === 'Space' || code === 'Enter') startGame();
    }
  }
  if (input.takeClick()) {
    audio.unlock();
    if (game.state === 'title') startGame();
    else if (game.state === 'gameover') startGame();
  }
}

let last = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  game.now = t / 1000;
  handlePressed(input.drainPressed());
  if (game.state === 'playing') updatePlaying(dt);
  else if (game.state === 'title') updateTitle(dt);
  else updateParticles(game.particles, dt);
  render(ctx, game, game.now);
  requestAnimationFrame(frame);
}

// Screenshot staging: one synchronous paint, then signal readiness.
const shotName = query.get('shot');
if (shotName) {
  game.now = performance.now() / 1000;
  // Seed the title backdrop so the start shot is lively too.
  for (let i = 0; i < 3; i++) spawnAsteroid(game.asteroids, 1, rng);
  for (let i = 0; i < 2; i++) spawnPod(game.cargo, rng);
  stageShot(game, shotName, rng);
  render(ctx, game, game.now);
  window.__shotReady = true;
} else {
  setStatus('Comet Courier. Press Space or click to launch.');
  requestAnimationFrame(frame);
}

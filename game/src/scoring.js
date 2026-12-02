// Scoring: points, combo multiplier, lives, waves, and the numbers the
// game over screen reports. Pure state, no drawing.
import { CONFIG } from './config.js';

export function createScore() {
  return {
    points: 0,
    lives: CONFIG.startLives,
    wave: 1,
    podsCollected: 0,
    podsThisWave: 0,
    combo: 1,
    bestCombo: 1,
    lastPickupAt: -999,
    grazes: 0,
    waveBannerUntil: 0,
    bannerText: '',
  };
}

export function podsNeededForWave(wave) {
  return CONFIG.podsPerWaveBase + wave;
}

export function addPodPickup(score, now, isGold) {
  if (now - score.lastPickupAt <= CONFIG.comboWindow) {
    score.combo = Math.min(CONFIG.comboMax, score.combo + 1);
  } else {
    score.combo = 1;
  }
  score.bestCombo = Math.max(score.bestCombo, score.combo);
  score.lastPickupAt = now;
  const base = CONFIG.podBasePoints * (isGold ? 3 : 1);
  const gained = base * score.combo;
  score.points += gained;
  score.podsCollected += 1;
  score.podsThisWave += 1;
  return gained;
}

export function addGraze(score) {
  score.points += CONFIG.grazePoints;
  score.grazes += 1;
  return CONFIG.grazePoints;
}

// Returns true when the wave quota is met and the wave advances.
export function maybeAdvanceWave(score, now) {
  if (score.podsThisWave < podsNeededForWave(score.wave)) return false;
  score.wave += 1;
  score.podsThisWave = 0;
  score.points += CONFIG.waveClearBonus * (score.wave - 1);
  score.bannerText = 'WAVE ' + score.wave;
  score.waveBannerUntil = now + 1.6;
  return true;
}

export function loseLife(score) {
  score.lives -= 1;
  score.combo = 1;
  return score.lives;
}

export function formatScore(points) {
  return String(Math.floor(points)).padStart(6, '0');
}

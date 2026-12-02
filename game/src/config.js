// Comet Courier: tuning constants. One place for every number the game
// balances on, so a balance change never means hunting through logic.
export const CONFIG = {
  width: 1280,
  height: 720,
  // Ship
  shipRadius: 16,
  shipThrust: 900,
  shipMaxSpeed: 420,
  shipDamping: 1.6,
  shipTurnRate: 0,
  startLives: 3,
  invulnerableSeconds: 2.5,
  // Asteroids
  asteroidMinRadius: 18,
  asteroidMaxRadius: 54,
  asteroidBaseInterval: 1.5,
  asteroidIntervalFloor: 0.45,
  asteroidBaseSpeed: 70,
  asteroidSpeedPerWave: 16,
  asteroidMaxSpeed: 260,
  grazeDistance: 30,
  grazePoints: 25,
  // Cargo
  podRadius: 15,
  podBasePoints: 100,
  podSpawnInterval: 2.2,
  podLifetime: 9,
  comboWindow: 4,
  comboMax: 8,
  // Waves
  podsPerWaveBase: 4,
  waveClearBonus: 250,
  // Scoring
  startScore: 0,
};

export const COLORS = {
  space: '#070b1a',
  star: '#dfe8ff',
  hud: '#eaf6ff',
  hudDim: '#8fa8c8',
  accent: '#ffb347',
  accentHot: '#ff7847',
  cyan: '#37e0ff',
  lime: '#9dff57',
  danger: '#ff4d5e',
  shipHull: '#37e0ff',
  shipTrim: '#ffb347',
  pod: '#ffc23d',
  asteroid: '#8a7f72',
  asteroidDark: '#5c5348',
};

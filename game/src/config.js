// EMBERFALL tuning: every number that shapes how the game feels lives here.
export const ARENA = { width: 1280, height: 720, wall: 14 };

export const PLAYER = {
  radius: 16,
  accel: 2400,
  maxSpeed: 340,
  friction: 6.5,
  dashSpeed: 780,
  dashTime: 0.16,
  dashCooldown: 1.1,
  invulnTime: 2.0,
};

export const MOTE = {
  radius: 9,
  count: 14,
  baseScore: 10,
  riskScore: 20,
  // A mote counts as "risky" (double score) when a wisp is within this many pixels.
  riskRadius: 150,
};

export const WISP = {
  radius: 20,
  baseSpeed: 92,
  speedPerWave: 13,
  maxSpeed: 235,
  baseCount: 2,
  spawnMargin: 40,
};

export const WAVE = {
  secondsPerWave: 22,
  startLives: 3,
};

export const COLORS = {
  backgroundTop: '#141a4d',
  backgroundBottom: '#070818',
  arenaEdge: '#3b46a8',
  moteGold: '#ffd34d',
  moteCore: '#fff3b0',
  wispBody: '#241b3a',
  wispEye: '#7df9ff',
  emberCore: '#fff1a8',
  emberMid: '#ffb347',
  emberOuter: '#ff6a00',
  hudBar: 'rgba(4, 7, 26, 0.78)',
  hudText: '#ffe9a8',
  dangerText: '#ff5d5d',
};

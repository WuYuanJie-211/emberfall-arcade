// Deterministic staged states for the screenshots (?shot=1..4). Each one
// builds a real world through the game's own state, then fixes the exact
// score, lives and wave the shot must show, so every frame is a render of
// the game's own code with a fixed, repeatable composition.
import { MOTE, WISP } from './config.js';
import { createWorld, MODE_OVER, MODE_PLAY, startGame } from './world.js';

function placeMote(world, x, y, phase) {
  world.motes.push({ x, y, radius: MOTE.radius, phase, drift: 10 });
}

function placeWisp(world, x, y, vx, vy, wobble, speed) {
  world.wisps.push({ x, y, vx, vy, radius: WISP.radius, speed, wobble });
}

function placeFloat(world, x, y, text, risky) {
  world.floats.push({ x, y, text, life: 0.9, maxLife: 0.9, risky });
}

function placeTrail(world, points) {
  world.player.trail = points.map(([x, y]) => ({ x, y, life: 0.28 }));
}

/** Wave 1: the ember collecting its first motes, score 120, three lives. */
function shotStart() {
  const world = createWorld(11);
  startGame(world);
  world.wave = 1;
  world.score = 120;
  world.lives = 3;
  world.player.x = 560;
  world.player.y = 380;
  world.player.vx = 180;
  world.player.vy = 0;
  world.motes = [];
  placeMote(world, 620, 372, 0.4);
  placeMote(world, 700, 330, 1.2);
  placeMote(world, 760, 430, 2.1);
  placeMote(world, 470, 300, 0.8);
  placeMote(world, 380, 460, 1.7);
  placeMote(world, 880, 300, 2.6);
  placeMote(world, 980, 520, 0.2);
  world.wisps = [];
  placeWisp(world, 180, 180, 40, 30, 0.5, 92);
  placeWisp(world, 1120, 620, -30, -20, 2.0, 92);
  placeFloat(world, 600, 330, '+10', false);
  return world;
}

/** Wave 2: wisps closing in, the ember dashing with a motion trail. */
function shotChase() {
  const world = createWorld(22);
  startGame(world);
  world.wave = 2;
  world.score = 480;
  world.lives = 3;
  world.player.x = 640;
  world.player.y = 400;
  world.player.vx = 780;
  world.player.vy = -60;
  world.player.dashTime = 0.1;
  world.player.dashCooldown = 0.9;
  placeTrail(world, [[470, 418], [505, 414], [540, 410], [575, 406], [610, 403]]);
  world.motes = [];
  placeMote(world, 760, 340, 0.4);
  placeMote(world, 830, 460, 1.2);
  placeMote(world, 420, 250, 2.1);
  placeMote(world, 980, 250, 0.8);
  placeMote(world, 300, 560, 1.7);
  world.wisps = [];
  placeWisp(world, 500, 300, 90, 60, 0.5, 105);
  placeWisp(world, 760, 520, -70, -60, 2.0, 105);
  placeWisp(world, 880, 330, -90, 30, 3.1, 105);
  placeWisp(world, 430, 520, 80, -70, 1.2, 105);
  placeFloat(world, 700, 350, '+20', true);
  return world;
}

/** Wave 3: the ember cornered by wisps, down to two lives. */
function shotPeril() {
  const world = createWorld(33);
  startGame(world);
  world.wave = 3;
  world.score = 920;
  world.lives = 2;
  world.player.x = 1040;
  world.player.y = 560;
  world.player.vx = -120;
  world.player.vy = -40;
  world.player.invulnTime = 0;
  world.motes = [];
  placeMote(world, 960, 470, 0.4);
  placeMote(world, 700, 300, 1.2);
  placeMote(world, 420, 520, 2.1);
  placeMote(world, 1150, 300, 0.8);
  world.wisps = [];
  placeWisp(world, 940, 470, 70, 60, 0.5, 118);
  placeWisp(world, 1150, 480, -80, 50, 2.0, 118);
  placeWisp(world, 1080, 640, -40, -80, 3.1, 118);
  placeWisp(world, 880, 600, 90, -30, 1.2, 118);
  placeWisp(world, 1180, 620, -70, -60, 4.0, 118);
  placeWisp(world, 990, 380, 60, 80, 5.2, 118);
  placeFloat(world, 1000, 510, '+20', true);
  return world;
}

/** Game over: final score 1240, wave 4 reached, no lives left. */
function shotGameOver() {
  const world = createWorld(44);
  startGame(world);
  world.mode = MODE_OVER;
  world.wave = 4;
  world.score = 1240;
  world.lives = 0;
  world.player.x = 640;
  world.player.y = 480;
  world.motes = [];
  placeMote(world, 300, 250, 0.4);
  placeMote(world, 980, 300, 1.2);
  placeMote(world, 420, 560, 2.1);
  world.wisps = [];
  placeWisp(world, 560, 430, 20, 10, 0.5, 131);
  placeWisp(world, 730, 460, -20, -10, 2.0, 131);
  placeWisp(world, 200, 600, 30, -20, 3.1, 131);
  placeWisp(world, 1080, 580, -30, 20, 1.2, 131);
  return world;
}

/** Build the staged world for ?shot=1..4, or null for a normal game. */
export function buildShotState(shotNumber) {
  if (shotNumber === 1) return shotStart();
  if (shotNumber === 2) return shotChase();
  if (shotNumber === 3) return shotPeril();
  if (shotNumber === 4) return shotGameOver();
  return null;
}

export { MODE_PLAY };

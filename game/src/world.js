// The world: the ember, the motes, the wisps, the waves, and what happens
// when they meet. Pure simulation — no drawing, no sound calls from here
// except through the events it returns.
import { ARENA, MOTE, PLAYER, WAVE, WISP } from './config.js';
import { mulberry32, randomInRange } from './random.js';

export const MODE_TITLE = 'title';
export const MODE_PLAY = 'play';
export const MODE_OVER = 'over';

export const EVENT_COLLECT = 'collect';
export const EVENT_RISK_COLLECT = 'risk-collect';
export const EVENT_DASH = 'dash';
export const EVENT_HIT = 'hit';
export const EVENT_WAVE = 'wave';
export const EVENT_OVER = 'over';

/** A fresh world, ready for the title screen. */
export function createWorld(seed) {
  const random = mulberry32(seed);
  const world = {
    mode: MODE_TITLE,
    random,
    seed,
    time: 0,
    score: 0,
    lives: WAVE.startLives,
    wave: 1,
    waveTimer: 0,
    shake: 0,
    motesCollected: 0,
    player: {
      x: ARENA.width / 2,
      y: ARENA.height / 2,
      vx: 0,
      vy: 0,
      radius: PLAYER.radius,
      dashTime: 0,
      dashCooldown: 0,
      invulnTime: 0,
      trail: [],
    },
    motes: [],
    wisps: [],
    floats: [],
    particles: [],
    stars: [],
  };
  for (let i = 0; i < 90; i += 1) {
    world.stars.push({
      x: random() * ARENA.width,
      y: random() * ARENA.height,
      r: randomInRange(random, 0.6, 2.0),
      twinkle: random() * Math.PI * 2,
    });
  }
  return world;
}

export function startGame(world) {
  world.mode = MODE_PLAY;
  world.score = 0;
  world.lives = WAVE.startLives;
  world.wave = 1;
  world.waveTimer = 0;
  world.motesCollected = 0;
  world.player.x = ARENA.width / 2;
  world.player.y = ARENA.height / 2;
  world.player.vx = 0;
  world.player.vy = 0;
  world.player.dashTime = 0;
  world.player.dashCooldown = 0;
  world.player.invulnTime = 0;
  world.player.trail = [];
  world.motes = [];
  world.wisps = [];
  world.floats = [];
  world.particles = [];
  while (world.motes.length < MOTE.count) spawnMote(world);
  spawnWispsForWave(world);
}

function spawnMote(world) {
  const margin = 60;
  let x = 0;
  let y = 0;
  for (let tries = 0; tries < 12; tries += 1) {
    x = randomInRange(world.random, margin, ARENA.width - margin);
    y = randomInRange(world.random, margin + 60, ARENA.height - margin);
    const away = Math.hypot(x - world.player.x, y - world.player.y);
    if (away > 120) break;
  }
  world.motes.push({
    x,
    y,
    radius: MOTE.radius,
    phase: world.random() * Math.PI * 2,
    drift: randomInRange(world.random, 6, 16),
  });
}

function spawnWispAtEdge(world) {
  const m = WISP.spawnMargin;
  const side = Math.floor(world.random() * 4);
  let x = 0;
  let y = 0;
  if (side === 0) { x = randomInRange(world.random, m, ARENA.width - m); y = m; }
  if (side === 1) { x = randomInRange(world.random, m, ARENA.width - m); y = ARENA.height - m; }
  if (side === 2) { x = m; y = randomInRange(world.random, m, ARENA.height - m); }
  if (side === 3) { x = ARENA.width - m; y = randomInRange(world.random, m, ARENA.height - m); }
  world.wisps.push({
    x,
    y,
    vx: 0,
    vy: 0,
    radius: WISP.radius,
    speed: Math.min(WISP.maxSpeed, WISP.baseSpeed + WISP.speedPerWave * (world.wave - 1)),
    wobble: world.random() * Math.PI * 2,
  });
}

function spawnWispsForWave(world) {
  const wanted = WISP.baseCount + world.wave;
  while (world.wisps.length < wanted) spawnWispAtEdge(world);
}

function nearestWispDistance(world, x, y) {
  let nearest = Infinity;
  for (const wisp of world.wisps) {
    const d = Math.hypot(wisp.x - x, wisp.y - y);
    if (d < nearest) nearest = d;
  }
  return nearest;
}

function burstParticles(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i += 1) {
    const angle = world.random() * Math.PI * 2;
    const v = randomInRange(world.random, speed * 0.4, speed);
    world.particles.push({
      x,
      y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v,
      life: randomInRange(world.random, 0.3, 0.7),
      maxLife: 0.7,
      radius: randomInRange(world.random, 2, 5),
      color,
    });
  }
}

function startDash(world, targetX, targetY) {
  const p = world.player;
  if (p.dashCooldown > 0 || p.dashTime > 0) return null;
  let dx = p.vx;
  let dy = p.vy;
  if (targetX !== null && targetY !== null) {
    dx = targetX - p.x;
    dy = targetY - p.y;
  }
  if (Math.hypot(dx, dy) < 1) { dx = 0; dy = -1; }
  const len = Math.hypot(dx, dy);
  p.vx = (dx / len) * PLAYER.dashSpeed;
  p.vy = (dy / len) * PLAYER.dashSpeed;
  p.dashTime = PLAYER.dashTime;
  p.dashCooldown = PLAYER.dashCooldown;
  p.invulnTime = Math.max(p.invulnTime, PLAYER.dashTime + 0.12);
  burstParticles(world, p.x, p.y, '#ffb347', 10, 220);
  return EVENT_DASH;
}

/** One fixed step of the simulation. Returns the events that happened. */
export function stepWorld(world, dt, moveX, moveY, dash, dashTarget) {
  const events = [];
  world.time += dt;
  if (world.mode !== MODE_PLAY) return events;
  const p = world.player;

  if (dash) {
    const event = startDash(world, dashTarget.x, dashTarget.y);
    if (event) events.push(event);
  }

  if (p.dashTime > 0) {
    p.dashTime -= dt;
    p.trail.push({ x: p.x, y: p.y, life: 0.28 });
  } else {
    const speed = Math.hypot(p.vx, p.vy);
    const drag = Math.exp(-PLAYER.friction * dt);
    p.vx = (p.vx + moveX * PLAYER.accel * dt) * drag;
    p.vy = (p.vy + moveY * PLAYER.accel * dt) * drag;
    const capped = Math.hypot(p.vx, p.vy);
    if (capped > PLAYER.maxSpeed) {
      p.vx = (p.vx / capped) * PLAYER.maxSpeed;
      p.vy = (p.vy / capped) * PLAYER.maxSpeed;
    }
    if (speed > 40 && world.random() < 0.4) {
      p.trail.push({ x: p.x, y: p.y, life: 0.16 });
    }
  }
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.x = Math.min(ARENA.width - ARENA.wall - p.radius, Math.max(ARENA.wall + p.radius, p.x));
  p.y = Math.min(ARENA.height - ARENA.wall - p.radius, Math.max(ARENA.wall + 70, p.y));
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.invulnTime = Math.max(0, p.invulnTime - dt);
  for (const t of p.trail) t.life -= dt;
  p.trail = p.trail.filter((t) => t.life > 0);

  // Waves escalate on a clock: more wisps, faster, every wave.
  world.waveTimer += dt;
  if (world.waveTimer >= WAVE.secondsPerWave) {
    world.waveTimer = 0;
    world.wave += 1;
    spawnWispsForWave(world);
    events.push(EVENT_WAVE);
  }

  // Wisps chase with a wobble so their paths stay readable, never laser-straight.
  for (const wisp of world.wisps) {
    wisp.wobble += dt * 2.2;
    const dx = p.x - wisp.x;
    const dy = p.y - wisp.y;
    const len = Math.hypot(dx, dy) || 1;
    const wobbleX = Math.cos(wisp.wobble) * 0.35;
    const wobbleY = Math.sin(wisp.wobble) * 0.35;
    wisp.vx += ((dx / len + wobbleX) * wisp.speed - wisp.vx) * Math.min(1, dt * 2.4);
    wisp.vy += ((dy / len + wobbleY) * wisp.speed - wisp.vy) * Math.min(1, dt * 2.4);
    wisp.x += wisp.vx * dt;
    wisp.y += wisp.vy * dt;
    wisp.x = Math.min(ARENA.width - ARENA.wall - wisp.radius, Math.max(ARENA.wall + wisp.radius, wisp.x));
    wisp.y = Math.min(ARENA.height - ARENA.wall - wisp.radius, Math.max(ARENA.wall + 70, wisp.y));
  }

  // Motes drift and bob; collecting one near a wisp pays double.
  for (let i = world.motes.length - 1; i >= 0; i -= 1) {
    const mote = world.motes[i];
    mote.phase += dt * 2;
    const d = Math.hypot(mote.x - p.x, mote.y - p.y);
    if (d < mote.radius + p.radius + 4) {
      const risky = nearestWispDistance(world, mote.x, mote.y) < MOTE.riskRadius;
      const points = risky ? MOTE.riskScore : MOTE.baseScore;
      world.score += points;
      world.motesCollected += 1;
      world.floats.push({
        x: mote.x,
        y: mote.y - 14,
        text: `+${points}`,
        life: 0.9,
        maxLife: 0.9,
        risky,
      });
      burstParticles(world, mote.x, mote.y, '#ffd34d', risky ? 14 : 8, 160);
      world.motes.splice(i, 1);
      spawnMote(world);
      events.push(risky ? EVENT_RISK_COLLECT : EVENT_COLLECT);
    }
  }

  // A wisp's touch costs a life — unless the ember is dashing or still flashing.
  if (p.invulnTime <= 0) {
    for (const wisp of world.wisps) {
      const d = Math.hypot(wisp.x - p.x, wisp.y - p.y);
      if (d < wisp.radius + p.radius - 4) {
        world.lives -= 1;
        world.shake = 0.35;
        p.invulnTime = PLAYER.invulnTime;
        const len = Math.hypot(p.x - wisp.x, p.y - wisp.y) || 1;
        p.vx = ((p.x - wisp.x) / len) * 420;
        p.vy = ((p.y - wisp.y) / len) * 420;
        burstParticles(world, p.x, p.y, '#ff6a00', 18, 260);
        events.push(EVENT_HIT);
        if (world.lives <= 0) {
          world.lives = 0;
          world.mode = MODE_OVER;
          events.push(EVENT_OVER);
        }
        break;
      }
    }
  }

  for (const f of world.floats) { f.y -= 34 * dt; f.life -= dt; }
  world.floats = world.floats.filter((f) => f.life > 0);
  for (const pt of world.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= Math.exp(-3 * dt);
    pt.vy *= Math.exp(-3 * dt);
    pt.life -= dt;
  }
  world.particles = world.particles.filter((pt) => pt.life > 0);
  world.shake = Math.max(0, world.shake - dt);
  return events;
}

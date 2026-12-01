// Every pixel of EMBERFALL: the arena, the ember, the motes, the wisps,
// the HUD bar and the title / game-over screens. All art is drawn on the
// canvas — no images, no network fonts.
import { ARENA, COLORS, MOTE, WAVE } from './config.js';
import { MODE_OVER, MODE_PLAY, MODE_TITLE } from './world.js';

const FONT = 'bold 16px system-ui, sans-serif';
const FONT_BIG = '800 44px system-ui, sans-serif';
const FONT_TITLE = '900 84px system-ui, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGlowCircle(ctx, x, y, radius, innerColor, outerColor) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, innerColor);
  gradient.addColorStop(1, outerColor);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** The ember: a bright core, a flickering flame tongue and a warm halo. */
export function drawEmber(ctx, x, y, radius, time, invulnerable) {
  if (invulnerable && Math.floor(time * 12) % 2 === 0) return;
  const flicker = 1 + Math.sin(time * 11) * 0.08 + Math.sin(time * 23) * 0.05;
  drawGlowCircle(ctx, x, y, radius * 2.6 * flicker, 'rgba(255, 150, 40, 0.45)', 'rgba(255, 106, 0, 0)');
  // Flame tongue above the core.
  ctx.fillStyle = COLORS.emberOuter;
  ctx.beginPath();
  const sway = Math.sin(time * 7) * radius * 0.25;
  ctx.moveTo(x - radius * 0.75, y - radius * 0.2);
  ctx.quadraticCurveTo(x + sway - radius * 0.4, y - radius * 1.9, x + sway, y - radius * 2.1);
  ctx.quadraticCurveTo(x + sway + radius * 0.4, y - radius * 1.9, x + radius * 0.75, y - radius * 0.2);
  ctx.closePath();
  ctx.fill();
  drawGlowCircle(ctx, x, y, radius * 1.15, COLORS.emberCore, COLORS.emberMid);
  ctx.fillStyle = COLORS.emberCore;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
}

/** A small ember icon for the lives counter. */
function drawLifeIcon(ctx, x, y, size, time) {
  drawEmber(ctx, x, y, size, time, false);
}

/** A golden mote: bright core, halo, and a warning ring when a wisp is near. */
function drawMote(ctx, mote, risky, time) {
  const bob = Math.sin(mote.phase) * 3;
  const pulse = 1 + Math.sin(mote.phase * 1.6) * 0.12;
  const x = mote.x;
  const y = mote.y + bob;
  if (risky) {
    ctx.strokeStyle = 'rgba(255, 93, 93, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, mote.radius + 9, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawGlowCircle(ctx, x, y, mote.radius * 2.4 * pulse, 'rgba(255, 211, 77, 0.55)', 'rgba(255, 211, 77, 0)');
  ctx.fillStyle = COLORS.moteCore;
  ctx.beginPath();
  ctx.arc(x, y, mote.radius * 0.62 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.moteGold;
  ctx.beginPath();
  ctx.arc(x, y, mote.radius * pulse, 0, Math.PI * 2);
  ctx.globalAlpha = 0.35;
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** A shadow wisp: smoky dark blob, ragged edge, two glowing cyan eyes. */
function drawWisp(ctx, wisp, time) {
  const wobble = Math.sin(time * 5 + wisp.wobble) * 0.12;
  const r = wisp.radius * (1 + wobble);
  drawGlowCircle(ctx, wisp.x, wisp.y, r * 2.1, 'rgba(90, 60, 160, 0.4)', 'rgba(90, 60, 160, 0)');
  ctx.fillStyle = COLORS.wispBody;
  ctx.beginPath();
  for (let i = 0; i <= 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    const rr = r * (1 + Math.sin(angle * 3 + wisp.wobble) * 0.16);
    const px = wisp.x + Math.cos(angle) * rr;
    const py = wisp.y + Math.sin(angle) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  // Trailing smoke tail.
  ctx.fillStyle = 'rgba(36, 27, 58, 0.85)';
  ctx.beginPath();
  ctx.moveTo(wisp.x - r * 0.7, wisp.y + r * 0.4);
  ctx.quadraticCurveTo(wisp.x - r * 1.6, wisp.y + r * 0.9, wisp.x - r * 2.0, wisp.y + r * 1.5);
  ctx.quadraticCurveTo(wisp.x - r * 1.1, wisp.y + r * 1.3, wisp.x - r * 0.4, wisp.y + r * 0.8);
  ctx.closePath();
  ctx.fill();
  // Eyes track the ember.
  const dx = wisp.vx;
  const dy = wisp.vy;
  const len = Math.hypot(dx, dy) || 1;
  const lookX = (dx / len) * 3;
  const lookY = (dy / len) * 3;
  ctx.fillStyle = COLORS.wispEye;
  ctx.beginPath();
  ctx.arc(wisp.x - 7 + lookX, wisp.y - 4 + lookY, 3.4, 0, Math.PI * 2);
  ctx.arc(wisp.x + 7 + lookX, wisp.y - 4 + lookY, 3.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawBackground(ctx, world, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  gradient.addColorStop(0, COLORS.backgroundTop);
  gradient.addColorStop(1, COLORS.backgroundBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  for (const star of world.stars) {
    const alpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(time * 1.5 + star.twinkle));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#cdd6ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Arena frame, glowing indigo.
  ctx.strokeStyle = COLORS.arenaEdge;
  ctx.lineWidth = 4;
  ctx.shadowColor = '#5a68ff';
  ctx.shadowBlur = 18;
  ctx.strokeRect(ARENA.wall, ARENA.wall + 56, ARENA.width - ARENA.wall * 2, ARENA.height - ARENA.wall * 2 - 56);
  ctx.shadowBlur = 0;
}

function drawParticles(ctx, world) {
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTrail(ctx, world) {
  for (const t of world.player.trail) {
    const alpha = Math.max(0, t.life / 0.28) * 0.55;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = COLORS.emberMid;
    ctx.beginPath();
    ctx.arc(t.x, t.y, world.player.radius * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloats(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of world.floats) {
    const alpha = Math.max(0, f.life / f.maxLife);
    ctx.globalAlpha = alpha;
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(4, 7, 26, 0.9)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.risky ? '#ff8a5d' : COLORS.moteGold;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function drawDashMeter(ctx, world) {
  const p = world.player;
  const w = 120;
  const h = 10;
  const x = (ARENA.width - w) / 2;
  const y = ARENA.height - 34;
  const ready = p.dashCooldown <= 0;
  const frac = ready ? 1 : 1 - p.dashCooldown / 1.1;
  ctx.fillStyle = 'rgba(4, 7, 26, 0.75)';
  roundRect(ctx, x - 104, y - 6, w + 112, h + 12, 7);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.fillStyle = ready ? '#ffb347' : '#8a94c9';
  if (frac > 0) {
    roundRect(ctx, x, y, Math.max(8, w * frac), h, 5);
    ctx.fill();
  }
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#cdd6ff';
  ctx.fillText(ready ? 'DASH READY' : 'DASH…', x - 8, y + 5);
}

/** The HUD bar: score big at top-centre, lives top-left, wave top-right. */
function drawHud(ctx, world, time) {
  ctx.fillStyle = COLORS.hudBar;
  ctx.fillRect(0, 0, ARENA.width, 64);
  ctx.fillStyle = 'rgba(255, 211, 77, 0.25)';
  ctx.fillRect(0, 64, ARENA.width, 2);

  // Lives: ember icons, top-left.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = '#cdd6ff';
  ctx.fillText('LIVES', 24, 33);
  for (let i = 0; i < WAVE.startLives; i += 1) {
    const x = 92 + i * 34;
    if (i < world.lives) drawLifeIcon(ctx, x, 32, 11, time + i);
    else {
      ctx.globalAlpha = 0.25;
      drawLifeIcon(ctx, x, 32, 11, time + i);
      ctx.globalAlpha = 1;
    }
  }

  // Score: big, top-centre.
  ctx.textAlign = 'center';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = '#cdd6ff';
  ctx.fillText('SCORE', ARENA.width / 2, 18);
  ctx.font = FONT_BIG;
  ctx.fillStyle = COLORS.hudText;
  ctx.fillText(String(world.score), ARENA.width / 2, 44);

  // Wave: top-right.
  ctx.textAlign = 'right';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = '#cdd6ff';
  ctx.fillText('WAVE', ARENA.width - 24, 18);
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(world.wave), ARENA.width - 24, 44);
}

function drawTitleScreen(ctx, world, time) {
  ctx.fillStyle = 'rgba(4, 7, 26, 0.55)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = FONT_TITLE;
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(4, 7, 26, 0.95)';
  ctx.strokeText('EMBERFALL', ARENA.width / 2, 250);
  const emberGradient = ctx.createLinearGradient(0, 190, 0, 310);
  emberGradient.addColorStop(0, '#fff1a8');
  emberGradient.addColorStop(1, '#ff6a00');
  ctx.fillStyle = emberGradient;
  ctx.fillText('EMBERFALL', ARENA.width / 2, 250);
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Collect the golden motes. Dodge the shadow wisps.', ARENA.width / 2, 330);
  ctx.fillStyle = '#cdd6ff';
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillText('Motes near a wisp pay DOUBLE — grab them if you dare.', ARENA.width / 2, 366);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px system-ui, sans-serif';
  const blink = 0.65 + 0.35 * Math.sin(time * 3);
  ctx.globalAlpha = blink;
  ctx.fillText('Move: WASD / Arrows    Dash: SPACE or Click', ARENA.width / 2, 440);
  ctx.fillText('Press any key to begin', ARENA.width / 2, 480);
  ctx.globalAlpha = 1;
  drawEmber(ctx, ARENA.width / 2, 560, 22, time, false);
}

function drawGameOverScreen(ctx, world) {
  ctx.fillStyle = 'rgba(4, 7, 26, 0.72)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  const panelW = 620;
  const panelH = 330;
  const px = (ARENA.width - panelW) / 2;
  const py = 170;
  ctx.fillStyle = 'rgba(7, 10, 34, 0.96)';
  roundRect(ctx, px, py, panelW, panelH, 18);
  ctx.fill();
  ctx.strokeStyle = '#ff5d5d';
  ctx.lineWidth = 3;
  roundRect(ctx, px, py, panelW, panelH, 18);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillStyle = '#ff5d5d';
  ctx.fillText('GAME OVER', ARENA.width / 2, py + 64);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = '#cdd6ff';
  ctx.fillText('FINAL SCORE', ARENA.width / 2, py + 132);
  ctx.font = '800 56px system-ui, sans-serif';
  ctx.fillStyle = COLORS.hudText;
  ctx.fillText(String(world.score), ARENA.width / 2, py + 178);
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`WAVE REACHED  ${world.wave}`, ARENA.width / 2, py + 236);
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Press R to play again', ARENA.width / 2, py + 284);
}

/** Draw one frame of the world at the given time (seconds). */
export function drawFrame(ctx, world, time) {
  ctx.save();
  if (world.shake > 0) {
    const mag = world.shake * 22;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawBackground(ctx, world, time);
  const riskRadius = MOTE.riskRadius;
  for (const mote of world.motes) {
    let risky = false;
    for (const wisp of world.wisps) {
      if (Math.hypot(wisp.x - mote.x, wisp.y - mote.y) < riskRadius) { risky = true; break; }
    }
    drawMote(ctx, mote, risky, time);
  }
  for (const wisp of world.wisps) drawWisp(ctx, wisp, time);
  drawTrail(ctx, world);
  drawParticles(ctx, world);
  if (world.mode !== MODE_TITLE) {
    drawEmber(ctx, world.player.x, world.player.y, world.player.radius, time, world.player.invulnTime > 0);
  }
  drawFloats(ctx, world);
  drawHud(ctx, world, time);
  if (world.mode === MODE_PLAY) drawDashMeter(ctx, world);
  if (world.mode === MODE_TITLE) drawTitleScreen(ctx, world, time);
  if (world.mode === MODE_OVER) drawGameOverScreen(ctx, world);
  ctx.restore();
}

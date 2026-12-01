// Boot and the frame loop: input in, simulation forward, one frame drawn.
// With ?shot=1..4 the page renders one fixed staged frame instead, so the
// screenshots are deterministic renders of the game's own code.
import { ARENA } from './config.js';
import {
  ensureAudio,
  playCollectSound,
  playDashSound,
  playGameOverSound,
  playHitSound,
  playWaveSound,
} from './audio.js';
import { createInput } from './input.js';
import { drawFrame } from './render.js';
import { buildShotState } from './shots.js';
import {
  createWorld,
  EVENT_COLLECT,
  EVENT_DASH,
  EVENT_HIT,
  EVENT_OVER,
  EVENT_RISK_COLLECT,
  EVENT_WAVE,
  MODE_OVER,
  MODE_PLAY,
  MODE_TITLE,
  startGame,
  stepWorld,
} from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Surface any page error on the DOM so a headless check can see it.
window.addEventListener('error', (event) => {
  document.body.dataset.pageError = String(event.message || 'error');
});
canvas.width = ARENA.width;
canvas.height = ARENA.height;

const params = new URLSearchParams(window.location.search);
const shotNumber = Number(params.get('shot') || '0');
const shotWorld = shotNumber > 0 ? buildShotState(shotNumber) : null;

function playEventSound(event) {
  if (event === EVENT_COLLECT) playCollectSound(false);
  else if (event === EVENT_RISK_COLLECT) playCollectSound(true);
  else if (event === EVENT_DASH) playDashSound();
  else if (event === EVENT_HIT) playHitSound();
  else if (event === EVENT_WAVE) playWaveSound();
  else if (event === EVENT_OVER) playGameOverSound();
}

if (shotWorld !== null) {
  // Staged screenshot: one fixed frame, no loop, no randomness in the render.
  drawFrame(ctx, shotWorld, 1.234);
  document.title = 'EMBERFALL shot ' + shotNumber;
} else {
  const world = createWorld(20261201);
  const input = createInput(canvas);
  let lastTime = performance.now();
  let statusTimer = 0;

  function updateStatusLine() {
    const status = document.getElementById('status');
    if (!status) return;
    if (world.mode === MODE_TITLE) status.textContent = 'EMBERFALL. Press any key to begin.';
    else if (world.mode === MODE_PLAY) status.textContent = `Score ${world.score}. Wave ${world.wave}. Lives ${world.lives}.`;
    else status.textContent = `Game over. Final score ${world.score}. Wave ${world.wave}. Press R to play again.`;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    input.pollMove();
    ensureAudio();

    if (world.mode === MODE_TITLE) {
      if (input.consumeAnyKey()) startGame(world);
    } else if (world.mode === MODE_PLAY) {
      const dash = input.consumeDash();
      const target = input.consumeDashTarget();
      const events = stepWorld(world, dt, input.moveX, input.moveY, dash, target);
      for (const event of events) playEventSound(event);
    } else if (world.mode === MODE_OVER) {
      if (input.consumeRestart() || input.consumeAnyKey()) startGame(world);
    }
    input.consumeAnyKey();

    drawFrame(ctx, world, now / 1000);
    statusTimer += dt;
    if (statusTimer > 0.5) {
      statusTimer = 0;
      updateStatusLine();
    }
    window.requestAnimationFrame(frame);
  }

  updateStatusLine();
  window.requestAnimationFrame(frame);
}

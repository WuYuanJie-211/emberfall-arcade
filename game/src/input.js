// Keyboard (arrows / WASD to move, Space to dash) and mouse (click to dash
// toward the cursor) input, read once per frame as a single intent.
export function createInput(canvas) {
  const keys = new Set();
  const input = {
    moveX: 0,
    moveY: 0,
    dashQueued: false,
    dashTargetX: null,
    dashTargetY: null,
    anyKeyQueued: false,
    restartQueued: false,
  };

  function canvasPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    keys.add(event.code);
    input.anyKeyQueued = true;
    if (event.code === 'Space') input.dashQueued = true;
    if (event.code === 'KeyR') input.restartQueued = true;
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointerdown', (event) => {
    const point = canvasPoint(event.clientX, event.clientY);
    input.dashQueued = true;
    input.dashTargetX = point.x;
    input.dashTargetY = point.y;
    input.anyKeyQueued = true;
  });

  // Fold the held keys into a normalised move direction each frame.
  input.pollMove = function pollMove() {
    let x = 0;
    let y = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) x -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) x += 1;
    if (keys.has('ArrowUp') || keys.has('KeyW')) y -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS')) y += 1;
    const length = Math.hypot(x, y);
    input.moveX = length > 0 ? x / length : 0;
    input.moveY = length > 0 ? y / length : 0;
  };

  input.consumeDash = function consumeDash() {
    const queued = input.dashQueued;
    input.dashQueued = false;
    return queued;
  };

  input.consumeAnyKey = function consumeAnyKey() {
    const queued = input.anyKeyQueued;
    input.anyKeyQueued = false;
    return queued;
  };

  input.consumeRestart = function consumeRestart() {
    const queued = input.restartQueued;
    input.restartQueued = false;
    return queued;
  };

  input.consumeDashTarget = function consumeDashTarget() {
    const target = { x: input.dashTargetX, y: input.dashTargetY };
    input.dashTargetX = null;
    input.dashTargetY = null;
    return target;
  };

  return input;
}

// Keyboard + mouse input for EMBER TIDE. Keys answer in the same frame:
// the game reads this state directly inside its update step, never through
// a queued event.
export function createInput(canvas) {
  const keysDown = new Set();
  const pressed = new Set();
  const input = {
    keysDown,
    mouseX: 640,
    mouseY: 360,
    // Far in the past until a real mousemove arrives: without this the
    // moth would steer toward the screen centre for the first 900 ms
    // after load, before the player has touched anything.
    mouseMovedAt: -10000,
    mouseDown: false,
    consumePressed(code) {
      if (pressed.has(code)) {
        pressed.delete(code);
        return true;
      }
      return false;
    },
    axis() {
      let x = 0;
      let y = 0;
      if (keysDown.has('ArrowLeft') || keysDown.has('KeyA')) x -= 1;
      if (keysDown.has('ArrowRight') || keysDown.has('KeyD')) x += 1;
      if (keysDown.has('ArrowUp') || keysDown.has('KeyW')) y -= 1;
      if (keysDown.has('ArrowDown') || keysDown.has('KeyS')) y += 1;
      if (x !== 0 && y !== 0) {
        const inv = 1 / Math.hypot(x, y);
        x *= inv;
        y *= inv;
      }
      return { x, y };
    },
    wantsBurst() {
      return keysDown.has('Space') || input.mouseDown;
    },
  };

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    keysDown.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    keysDown.delete(event.code);
  });
  window.addEventListener('blur', () => keysDown.clear());
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * 1280;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * 720;
    input.mouseMovedAt = performance.now();
  });
  canvas.addEventListener('mousedown', (event) => {
    event.preventDefault();
    input.mouseDown = true;
    pressed.add('MouseClick');
  });
  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
  });
  return input;
}

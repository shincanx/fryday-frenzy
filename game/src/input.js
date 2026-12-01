// FRYDAY FRENZY — keyboard and mouse, and nothing else.
// One job: turn keys and pointer moves into intents the main loop reads.

export function createInput(canvas, hooks) {
  const keys = new Set();
  let mouseX = null;
  let mouseDown = false;

  function keyName(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') return 'left';
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') return 'right';
    if (e.key === ' ' || e.key === 'Spacebar') return 'serve';
    if (e.key === 'Enter') return 'enter';
    if (e.key === 'r' || e.key === 'R') return 'restart';
    if (e.key === 'm' || e.key === 'M') return 'mute';
    return null;
  }

  window.addEventListener('keydown', (e) => {
    const k = keyName(e);
    if (!k) return;
    if (k === 'serve' || k === 'left' || k === 'right') e.preventDefault();
    if (k === 'serve' && !e.repeat) hooks.onServe();
    if (k === 'enter' && !e.repeat) hooks.onEnter();
    if (k === 'restart' && !e.repeat) hooks.onRestart();
    if (k === 'mute' && !e.repeat) hooks.onMute();
    if (k === 'left' || k === 'right') keys.add(k);
  });
  window.addEventListener('keyup', (e) => {
    const k = keyName(e);
    if (k === 'left' || k === 'right') keys.delete(k);
  });
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouseDown = true;
    hooks.onServe();
  });
  window.addEventListener('pointerup', () => { mouseDown = false; });

  return {
    /** -1, 0 or +1 from held keys; mouse overrides when it moved recently. */
    axis() {
      if (mouseX !== null) return null;
      return (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0);
    },
    mouseX() { return mouseX; },
    usingMouse() { return mouseX !== null; },
    clearMouse() { mouseX = null; },
  };
}

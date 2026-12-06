// Keyboard and mouse input. Keys are tracked as a live set; a mouse click is
// converted to world coordinates through a camera function the game supplies, and
// delivered once through consumeClick.
export function createInput(canvas, toWorld) {
  const keys = new Set();
  let click = null;
  let pressed = new Set();

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!e.repeat) pressed.add(k);
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    keys.delete(k);
  });
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
    click = toWorld(sx, sy);
    pressed.add('click');
  });

  return {
    // Held-down movement keys, as booleans.
    move() {
      return {
        up: keys.has('w') || keys.has('ArrowUp'),
        down: keys.has('s') || keys.has('ArrowDown'),
        left: keys.has('a') || keys.has('ArrowLeft'),
        right: keys.has('d') || keys.has('ArrowRight'),
      };
    },
    // True once per physical press of `key` (e, f, c, p, r, Enter, click).
    wasPressed(key) {
      return pressed.has(key);
    },
    consumeClick() {
      const c = click;
      click = null;
      return c;
    },
    endFrame() {
      pressed = new Set();
    },
  };
}

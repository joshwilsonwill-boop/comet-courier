// Keyboard and mouse input. Tracks held keys for steering and a queue of
// pressed keys so the game can react the same frame a key goes down.
export function createInput(canvas) {
  const held = new Set();
  const pressed = [];
  let mouseX = 0;
  let mouseY = 0;
  let mouseDown = false;
  let mouseClicked = false;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.push(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    held.clear();
  });
  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(event);
    mouseX = p.x;
    mouseY = p.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    const p = toLogical(event);
    mouseX = p.x;
    mouseY = p.y;
    mouseDown = true;
    mouseClicked = true;
  });
  window.addEventListener('mouseup', () => {
    mouseDown = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    held,
    get mouse() {
      return { x: mouseX, y: mouseY, down: mouseDown };
    },
    // True while any of the given codes is held down.
    anyHeld(codes) {
      return codes.some((c) => held.has(c));
    },
    // Drain pressed keys since the last frame; each press is seen once.
    drainPressed() {
      const out = pressed.splice(0, pressed.length);
      return out;
    },
    // True once per mouse click, then clears.
    takeClick() {
      const was = mouseClicked;
      mouseClicked = false;
      return was;
    },
  };
}

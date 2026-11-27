// Gobble Getaway — keyboard, mouse and touch input.
// One job: turn raw device events into one plain control state the world reads.

export function createInput() {
  const state = {
    left: false,
    right: false,
    jump: false,
    duck: false,
    dash: false,
    jumpPressed: false,
    dashPressed: false,
    anyPressed: false,
  };

  const keys = new Set();

  function press(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      if (!keys.has(code)) state.jumpPressed = true;
      state.jump = true;
    }
    if (code === 'ArrowLeft' || code === 'KeyA') state.left = true;
    if (code === 'ArrowRight' || code === 'KeyD') state.right = true;
    if (code === 'ArrowDown' || code === 'KeyS') state.duck = true;
    if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') {
      if (!keys.has(code)) state.dashPressed = true;
      state.dash = true;
    }
    if (code === 'Enter' || code === 'KeyR') state.anyPressed = true;
    keys.add(code);
    state.anyPressed = true;
  }

  function release(code) {
    keys.delete(code);
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') state.jump = false;
    if (code === 'ArrowLeft' || code === 'KeyA') state.left = false;
    if (code === 'ArrowRight' || code === 'KeyD') state.right = false;
    if (code === 'ArrowDown' || code === 'KeyS') state.duck = false;
    if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') state.dash = false;
  }

  function onKeyDown(event) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    press(event.code);
  }

  function onKeyUp(event) {
    release(event.code);
  }

  // A click or tap jumps; a click while ducking stays a jump, never a menu click.
  function onPointerDown(event) {
    event.preventDefault();
    state.jumpPressed = true;
    state.jump = true;
    state.anyPressed = true;
  }

  function onPointerUp() {
    state.jump = false;
  }

  function attach(target) {
    target.addEventListener('keydown', onKeyDown);
    target.addEventListener('keyup', onKeyUp);
    target.addEventListener('pointerdown', onPointerDown);
    target.addEventListener('pointerup', onPointerUp);
  }

  function detach(target) {
    target.removeEventListener('keydown', onKeyDown);
    target.removeEventListener('keyup', onKeyUp);
    target.removeEventListener('pointerdown', onPointerDown);
    target.removeEventListener('pointerup', onPointerUp);
  }

  // Edge-triggered presses are eaten once the world has read them.
  function consumeEdges() {
    state.jumpPressed = false;
    state.dashPressed = false;
    state.anyPressed = false;
  }

  return { state, attach, detach, consumeEdges };
}

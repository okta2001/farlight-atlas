// Keyboard and pointer input. Held keys give a steering vector; a mouse click (or
// tap) drops a nav beacon the ship steers toward on its own; one-shot presses
// (start, restart, pause, mute) are queued as bit flags and taken once by the loop,
// so a press between two frames is never lost and never counted twice.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);

export function createInput(target, toField) {
  let up = false;
  let down = false;
  let left = false;
  let right = false;
  let actions = 0;
  let nav = null;

  function keyDown(event) {
    if (UP.has(event.code)) up = true;
    else if (DOWN.has(event.code)) down = true;
    else if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else return;
    event.preventDefault();
  }
  function keyUp(event) {
    if (UP.has(event.code)) up = false;
    else if (DOWN.has(event.code)) down = false;
    else if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  }
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  window.addEventListener('blur', () => {
    up = down = left = right = false;
  });
  // Click anywhere to set a nav beacon; a key press takes the helm back.
  target.addEventListener('pointerdown', (event) => {
    const rect = target.getBoundingClientRect();
    nav = toField(event.clientX - rect.left, event.clientY - rect.top);
    actions |= ACTION_CONFIRM;
  });

  return {
    /** Steering vector {ax, ay} in [-1, 1] and whether the engines burn. */
    steer() {
      let ax = (right ? 1 : 0) - (left ? 1 : 0);
      let ay = (down ? 1 : 0) - (up ? 1 : 0);
      if (ax !== 0 || ay !== 0) {
        nav = null;
        const len = Math.hypot(ax, ay);
        return { ax: ax / len, ay: ay / len, thrust: true };
      }
      if (nav !== null) return { ax: 0, ay: 0, thrust: false, nav };
      return { ax: 0, ay: 0, thrust: false };
    },
    /** The nav beacon, if the player clicked one; cleared once reached. */
    navTarget() {
      return nav;
    },
    clearNav() {
      nav = null;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}

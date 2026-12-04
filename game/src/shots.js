// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple
// autopilot (fly to the nearest uncharted world, hold its ring until the survey
// fills, dodge the rocks it can see, refuel at the depot when the tank runs low),
// so the frame is what a short game really looks like and the same seed always
// gives the same frame.
import { FIELD, SCAN, SHIP, STEP } from './config.js';
import { EVENT_OVER, EVENT_WIN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 30;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** Steer toward a point, braking as the ship closes in. */
function steerTo(ship, tx, ty) {
  const dx = tx - ship.x;
  const dy = ty - ship.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) return { ax: 0, ay: 0, thrust: false };
  const speed = Math.hypot(ship.vx, ship.vy);
  const want = Math.min(SHIP.maxSpeed, dist * 1.4);
  const dirX = dx / dist;
  const dirY = dy / dist;
  const along = ship.vx * dirX + ship.vy * dirY;
  // Brake when closing too fast, else thrust along the line to the target.
  if (along > want + 24) return { ax: -dirX, ay: -dirY, thrust: true };
  return { ax: dirX, ay: dirY, thrust: along < want };
}

/** The nearest rock the ship is heading for, within `horizon` seconds. */
function rockAhead(state, horizon) {
  const ship = state.ship;
  for (const a of state.asteroids) {
    const rx = a.x + a.vx * horizon - ship.x;
    const ry = a.y + a.vy * horizon - ship.y;
    if (Math.hypot(rx, ry) < a.radius + SHIP.radius + 46) return a;
  }
  return null;
}

/** One autopilot decision: refuel, chart, or dodge, in that order of need. */
function autopilot(state) {
  const ship = state.ship;
  const rock = rockAhead(state, 0.9);
  if (rock !== null) {
    // Sidestep: thrust perpendicular to the line to the rock.
    const dx = ship.x - rock.x;
    const dy = ship.y - rock.y;
    const d = Math.hypot(dx, dy) || 1;
    return { ax: -dy / d, ay: dx / d, thrust: true };
  }
  if (ship.fuel < 26) {
    return steerTo(ship, state.depot.x, state.depot.y);
  }
  let target = null;
  let bestDist = Infinity;
  for (const p of state.planets) {
    if (p.charted) continue;
    const d = Math.hypot(ship.x - p.x, ship.y - p.y);
    if (d < bestDist) {
      bestDist = d;
      target = p;
    }
  }
  if (target === null) return { ax: 0, ay: 0, thrust: false };
  // Inside the ring, hold still and let the survey fill.
  if (bestDist < SCAN.radius * 0.55) {
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed < 12) return { ax: 0, ay: 0, thrust: false };
    return { ax: -ship.vx / speed, ay: -ship.vy / speed, thrust: true };
  }
  return steerTo(ship, target.x, target.y);
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, { ax: 0, ay: 0, thrust: false }, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < limit / STEP; index += 1) {
    const events = world.step(STEP, autopilot(world.state), false);
    if (events & EVENT_WIN) break;
    if (events & EVENT_OVER) break;
  }
  if (world.state.won) return { screen: SCREEN_WIN, best: world.state.data };
  const over = world.state.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.data };
}

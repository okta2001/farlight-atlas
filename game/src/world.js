// The game's rules and state, with no drawing and no browser in it: the survey ship,
// the seven worlds of the Veil Reach, the depot, the drifting rocks and canisters,
// scanning, fuel, hull, the log of what was found, and the win. step() advances one
// fixed step and returns what happened as bit flags, so the caller can react without
// the world knowing about screens or sound. Nothing here allocates after createWorld
// returns, except the log lines themselves.
import { ASTEROID, CANISTER, DEPOT, FIELD, FUEL, HULL, SCAN, SHIP, STAR, WORLDS } from './config.js';

export const EVENT_SCAN = 1;
export const EVENT_HIT = 2;
export const EVENT_PICKUP = 4;
export const EVENT_WIN = 8;
export const EVENT_OVER = 16;

const WORLD_NAMES = ['Thrain', 'Vess', 'Olorun', 'Keth', 'Mirra', 'Sable', 'Ilya'];
const WORLD_FINDS = [
  'Ferric dunes, rich in ore',
  'Xenocrystal fields, singing in the dark',
  'Helium-3 vents under cracked ice',
  'Precursor ruins, older than the Reach',
  'A black ocean that reflects no stars',
  'Bioluminescent reefs in low orbit dust',
  'Obsidian plains, warm to the touch',
];
const WORLD_COLORS = ['#d98a4b', '#7fd4ff', '#c9b8ff', '#ff9d7a', '#6fd6a0', '#e8e4d8', '#4b5a78'];
const WORLD_DATA = [120, 180, 150, 240, 200, 160, 210];

function clampSpeed(vx, vy, max) {
  const speed = Math.hypot(vx, vy);
  if (speed <= max) return [vx, vy];
  const k = max / speed;
  return [vx * k, vy * k];
}

function formatTime(seconds) {
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `T+${m}:${String(s).padStart(2, '0')}`;
}

export function createWorld(random) {
  const stars = [];
  for (let i = 0; i < 170; i += 1) {
    stars.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height,
      r: 0.6 + random() * 1.5,
      twinkle: random() * Math.PI * 2,
      speed: 0.4 + random() * 1.6,
    });
  }
  const nebulae = [];
  for (let i = 0; i < 5; i += 1) {
    nebulae.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height,
      r: 180 + random() * 220,
      hue: i % 3,
    });
  }

  const planets = [];
  for (let i = 0; i < WORLDS; i += 1) {
    const orbit = 130 + i * 36 + random() * 12;
    planets.push({
      name: WORLD_NAMES[i],
      find: WORLD_FINDS[i],
      color: WORLD_COLORS[i],
      data: WORLD_DATA[i],
      orbit,
      angle: random() * Math.PI * 2,
      speed: (0.028 - i * 0.0022) * (random() < 0.5 ? 1 : -1),
      radius: 15 + random() * 13,
      ring: i === 2 || i === 5,
      charted: false,
      scan: 0,
      x: 0,
      y: 0,
    });
  }

  const asteroids = [];
  for (let i = 0; i < ASTEROID.count; i += 1) {
    const verts = [];
    const n = 7 + Math.floor(random() * 3);
    for (let v = 0; v < n; v += 1) verts.push(0.72 + random() * 0.5);
    asteroids.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height,
      vx: (random() - 0.5) * 2 * (ASTEROID.minSpeed + random() * (ASTEROID.maxSpeed - ASTEROID.minSpeed)),
      vy: (random() - 0.5) * 2 * (ASTEROID.minSpeed + random() * (ASTEROID.maxSpeed - ASTEROID.minSpeed)),
      radius: ASTEROID.minRadius + random() * (ASTEROID.maxRadius - ASTEROID.minRadius),
      rot: random() * Math.PI * 2,
      rotSpeed: (random() - 0.5) * 0.9,
      verts,
    });
  }

  const canisters = [];
  for (let i = 0; i < CANISTER.count; i += 1) {
    canisters.push({
      x: 120 + random() * (FIELD.width - 240),
      y: 100 + random() * (FIELD.height - 200),
      active: true,
      timer: 0,
      bob: random() * Math.PI * 2,
    });
  }

  const ship = { x: 0, y: 0, vx: 0, vy: 0, angle: -Math.PI / 2, fuel: FUEL.max, hull: HULL.max, invulnerable: 0, thrusting: false };
  const depot = { angle: 0.6, x: 0, y: 0 };
  const state = {
    ship, planets, asteroids, canisters, depot, stars, nebulae,
    data: 0, charted: 0, beacon: 0, elapsed: 0, log: [], won: false, over: false,
    adrift: 0, cause: '',
  };

  function placeBodies() {
    for (const p of planets) {
      p.x = STAR.x + Math.cos(p.angle) * p.orbit;
      p.y = STAR.y + Math.sin(p.angle) * p.orbit * 0.82;
    }
    depot.x = STAR.x + Math.cos(depot.angle) * DEPOT.orbit;
    depot.y = STAR.y + Math.sin(depot.angle) * DEPOT.orbit * 0.82;
  }

  function pushLog(text) {
    state.log.push(`${formatTime(state.elapsed)} — ${text}`);
    if (state.log.length > 6) state.log.shift();
  }

  function reset() {
    ship.x = STAR.x + DEPOT.orbit + 60;
    ship.y = STAR.y + 120;
    ship.vx = 0;
    ship.vy = 0;
    ship.angle = -Math.PI / 2;
    ship.fuel = FUEL.max;
    ship.hull = HULL.max;
    ship.invulnerable = 0;
    ship.thrusting = false;
    depot.angle = 0.6;
    for (const p of planets) {
      p.charted = false;
      p.scan = 0;
    }
    for (const c of canisters) {
      c.active = true;
      c.timer = 0;
    }
    state.data = 0;
    state.charted = 0;
    state.beacon = 0;
    state.elapsed = 0;
    state.log = [];
    state.won = false;
    state.over = false;
    state.adrift = 0;
    state.cause = '';
    placeBodies();
    pushLog('Kestrel launched. Chart all seven worlds.');
    pushLog('The Beacon sleeps somewhere past the rim.');
  }

  /**
   * One fixed step. `steer` is {ax, ay} in [-1, 1] plus `thrust` true/false.
   * With `harmless` set (the title screen's backdrop) the worlds turn but nothing
   * is scanned, nothing hits the ship and nothing scores.
   */
  function step(dt, steer, harmless) {
    let events = 0;
    state.elapsed += dt;
    for (const p of planets) p.angle += p.speed * dt;
    depot.angle += 0.012 * dt;
    for (const a of asteroids) {
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.rot += a.rotSpeed * dt;
      if (a.x < -40) a.x = FIELD.width + 40;
      if (a.x > FIELD.width + 40) a.x = -40;
      if (a.y < -40) a.y = FIELD.height + 40;
      if (a.y > FIELD.height + 40) a.y = -40;
    }
    placeBodies();

    if (harmless) return events;

    // Ship: thrust, drag, speed cap, soft walls.
    const want = steer.thrust && ship.fuel > 0;
    ship.thrusting = want;
    if (want) {
      ship.vx += steer.ax * SHIP.thrust * dt;
      ship.vy += steer.ay * SHIP.thrust * dt;
      ship.fuel = Math.max(0, ship.fuel - FUEL.burnPerSecond * dt);
      if (Math.hypot(steer.ax, steer.ay) > 0.1) ship.angle = Math.atan2(steer.ay, steer.ax);
    }
    const drag = Math.exp(-SHIP.drag * dt);
    ship.vx *= drag;
    ship.vy *= drag;
    [ship.vx, ship.vy] = clampSpeed(ship.vx, ship.vy, SHIP.maxSpeed);
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    if (ship.x < SHIP.radius) { ship.x = SHIP.radius; ship.vx = Math.abs(ship.vx) * 0.4; }
    if (ship.x > FIELD.width - SHIP.radius) { ship.x = FIELD.width - SHIP.radius; ship.vx = -Math.abs(ship.vx) * 0.4; }
    if (ship.y < SHIP.radius) { ship.y = SHIP.radius; ship.vy = Math.abs(ship.vy) * 0.4; }
    if (ship.y > FIELD.height - SHIP.radius) { ship.y = FIELD.height - SHIP.radius; ship.vy = -Math.abs(ship.vy) * 0.4; }
    if (ship.invulnerable > 0) ship.invulnerable = Math.max(0, ship.invulnerable - dt);

    // The star's heat is no joke: brushing the corona scorches the hull.
    const starDist = Math.hypot(ship.x - STAR.x, ship.y - STAR.y);
    if (starDist < STAR.corona && ship.invulnerable === 0) {
      ship.hull -= HULL.asteroidHit;
      ship.invulnerable = 1.2;
      pushLog('Corona burn! Hull scorched by the star.');
      events |= EVENT_HIT;
    }

    // Scanning: sit inside a world's ring and the survey fills on its own.
    let nearest = null;
    let nearestDist = Infinity;
    for (const p of planets) {
      const d = Math.hypot(ship.x - p.x, ship.y - p.y);
      if (!p.charted && d < nearestDist) {
        nearest = p;
        nearestDist = d;
      }
      if (!p.charted && d < SCAN.radius + p.radius) {
        p.scan = Math.min(1, p.scan + dt / SCAN.seconds);
        if (p.scan >= 1) {
          p.charted = true;
          state.charted += 1;
          state.data += p.data;
          state.beacon = Math.round((state.charted / WORLDS) * 100);
          pushLog(`Charted ${p.name}: ${p.find}. +${p.data} data.`);
          events |= EVENT_SCAN;
        }
      } else if (!p.charted) {
        p.scan = Math.max(0, p.scan - dt / (SCAN.seconds * 2));
      }
    }
    if (nearest !== null && nearestDist < SCAN.radius + nearest.radius + 30) {
      state.nearPlanet = nearest;
    } else {
      state.nearPlanet = null;
    }

    // Depot refuel and drifting canisters.
    const depotDist = Math.hypot(ship.x - depot.x, ship.y - depot.y);
    if (depotDist < DEPOT.dockRadius && ship.fuel < FUEL.max) {
      ship.fuel = Math.min(FUEL.max, ship.fuel + FUEL.depotRate * dt);
    }
    for (const c of canisters) {
      if (!c.active) {
        c.timer -= dt;
        if (c.timer <= 0) {
          c.active = true;
          c.x = 120 + random() * (FIELD.width - 240);
          c.y = 100 + random() * (FIELD.height - 200);
        }
        continue;
      }
      c.bob += dt * 2;
      if (Math.hypot(ship.x - c.x, ship.y - c.y) < 26) {
        c.active = false;
        c.timer = 6;
        ship.fuel = Math.min(FUEL.max, ship.fuel + FUEL.canister);
        pushLog(`Fuel canister recovered. +${FUEL.canister} fuel.`);
        events |= EVENT_PICKUP;
      }
    }

    // Asteroids: a hit costs hull and throws the ship clear.
    if (ship.invulnerable === 0) {
      for (const a of asteroids) {
        const d = Math.hypot(ship.x - a.x, ship.y - a.y);
        if (d < a.radius + SHIP.radius - 2) {
          ship.hull -= HULL.asteroidHit;
          ship.invulnerable = 1.2;
          const push = 190 / Math.max(d, 1);
          ship.vx += (ship.x - a.x) * push * 0.12;
          ship.vy += (ship.y - a.y) * push * 0.12;
          pushLog(`Asteroid strike! Hull ${Math.max(0, Math.round(ship.hull))}.`);
          events |= EVENT_HIT;
          break;
        }
      }
    }

    // Adrift: no fuel and barely moving for five seconds ends the run.
    if (ship.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 6) {
      state.adrift += dt;
      if (state.adrift > 5 && !state.over) {
        state.over = true;
        state.cause = 'Out of fuel — the Kestrel drifts dark in the Veil.';
        events |= EVENT_OVER;
      }
    } else {
      state.adrift = 0;
    }

    if (state.charted >= WORLDS && !state.won) {
      state.won = true;
      pushLog('All seven worlds charted. The Beacon answers!');
      events |= EVENT_WIN;
    }
    if (ship.hull <= 0 && !state.over) {
      ship.hull = 0;
      state.over = true;
      state.cause = 'Hull breached — the Kestrel is lost to the rocks.';
      events |= EVENT_OVER;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}

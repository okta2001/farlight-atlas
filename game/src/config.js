// FARLIGHT ATLAS — every tuning number and colour in one place.
// The star system is a fixed 1280x720 logical field; the renderer scales it to
// the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The survey ship: a small triangle with a real sense of mass. */
export const SHIP = {
  radius: 14,
  thrust: 260,
  drag: 0.55,
  maxSpeed: 230,
  turn: 0,
};

/** Fuel: thrust burns it, the depot refills it, canisters top it up. */
export const FUEL = { max: 100, burnPerSecond: 2.6, canister: 25, depotRate: 40 };

/** Hull: asteroids hurt it; 0 means the signal is lost. */
export const HULL = { max: 100, asteroidHit: 14, graze: 0 };

/** Scanning: sit inside a planet's ring and the survey fills on its own. */
export const SCAN = { radius: 92, seconds: 4 };

/** How many worlds the Veil Reach holds, and how many the chart needs. */
export const WORLDS = 7;

/** Drifting rocks: how many, how fast, how big. */
export const ASTEROID = { count: 9, minRadius: 10, maxRadius: 26, minSpeed: 12, maxSpeed: 34 };

/** Fuel canisters adrift between the worlds. */
export const CANISTER = { count: 5 };

/** The depot station's orbit around the star, and its docking radius. */
export const DEPOT = { orbit: 150, radius: 26, dockRadius: 70 };

/** The star at the middle of everything. */
export const STAR = { x: FIELD.width / 2, y: FIELD.height / 2, radius: 46, corona: 86 };

export const PALETTE = {
  backdrop: '#05070f',
  sky: '#070b18',
  nebulaA: '#1b2a5e',
  nebulaB: '#3d1e5e',
  nebulaC: '#0e3a44',
  star: '#ffd9a0',
  starCore: '#fff3d6',
  ship: '#7fe7ff',
  shipDark: '#2a7ea6',
  flame: '#ffb347',
  asteroid: '#8d94a6',
  asteroidDark: '#565d6e',
  depot: '#9dffb0',
  canister: '#ffd166',
  panel: 'rgba(8, 14, 30, 0.82)',
  panelEdge: '#2b3f66',
  text: '#eaf2ff',
  muted: '#93a5c4',
  good: '#7dffb0',
  warn: '#ffb347',
  bad: '#ff6b6b',
  scan: '#7fe7ff',
  charted: '#7dffb0',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best chart is kept between visits (this browser only). */
export const BEST_KEY = 'farlight-atlas.best';

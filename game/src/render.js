// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// star system is scaled to fit the window and centred, the margin filled with the
// backdrop colour. Canvas gradients, circles and polygons, canvas text for the HUD
// and the panels — no image assets, so the game is its own art.
import { DEPOT, FIELD, FONT, PALETTE, STAR } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

const PANEL = { width: 640, top: 150, line: 32, bottom: 78 };
const LOG_W = 560;
const LOG_H = 132;

function barColor(value, max) {
  const f = value / max;
  if (f > 0.5) return PALETTE.good;
  if (f > 0.25) return PALETTE.warn;
  return PALETTE.bad;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0, ratio: 1 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.ratio = ratio;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }
  resize();
  window.addEventListener('resize', resize);

  function text(value, x, y, size, color, align) {
    context.font = `${size}px ${FONT}`;
    context.fillStyle = color;
    context.textAlign = align ?? 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function drawBackdrop(state) {
    const g = context.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, PALETTE.backdrop);
    g.addColorStop(1, PALETTE.sky);
    context.fillStyle = g;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const n of state.nebulae) {
      const hue = n.hue === 0 ? PALETTE.nebulaA : n.hue === 1 ? PALETTE.nebulaB : PALETTE.nebulaC;
      const rg = context.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
      rg.addColorStop(0, hue);
      rg.addColorStop(1, 'rgba(5, 7, 15, 0)');
      context.fillStyle = rg;
      context.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
    }
    for (const s of state.stars) {
      const tw = 0.55 + 0.45 * Math.sin(state.elapsed * s.speed + s.twinkle);
      context.globalAlpha = tw;
      context.fillStyle = '#dfe9ff';
      context.beginPath();
      context.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawStar() {
    const glow = context.createRadialGradient(STAR.x, STAR.y, 0, STAR.x, STAR.y, STAR.corona + 70);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
    glow.addColorStop(0.5, 'rgba(255, 140, 60, 0.14)');
    glow.addColorStop(1, 'rgba(255, 140, 60, 0)');
    context.fillStyle = glow;
    context.fillRect(STAR.x - STAR.corona - 70, STAR.y - STAR.corona - 70, (STAR.corona + 70) * 2, (STAR.corona + 70) * 2);
    const core = context.createRadialGradient(STAR.x - 8, STAR.y - 8, 2, STAR.x, STAR.y, STAR.radius);
    core.addColorStop(0, PALETTE.starCore);
    core.addColorStop(1, PALETTE.star);
    context.fillStyle = core;
    context.beginPath();
    context.arc(STAR.x, STAR.y, STAR.radius, 0, Math.PI * 2);
    context.fill();
    text('SOL PRIME', STAR.x, STAR.y + STAR.radius + 22, 13, PALETTE.muted, 'center');
  }

  function drawOrbits(state) {
    context.strokeStyle = 'rgba(147, 165, 196, 0.16)';
    context.lineWidth = 1;
    for (const p of state.planets) {
      context.beginPath();
      context.ellipse(STAR.x, STAR.y, p.orbit, p.orbit * 0.82, 0, 0, Math.PI * 2);
      context.stroke();
    }
    context.beginPath();
    context.ellipse(STAR.x, STAR.y, DEPOT.orbit, DEPOT.orbit * 0.82, 0, 0, Math.PI * 2);
    context.stroke();
  }

  function drawPlanet(p, elapsed) {
    if (p.ring) {
      context.strokeStyle = 'rgba(223, 233, 255, 0.55)';
      context.lineWidth = 3;
      context.beginPath();
      context.ellipse(p.x, p.y, p.radius * 1.7, p.radius * 0.5, -0.4, 0, Math.PI * 2);
      context.stroke();
    }
    const g = context.createRadialGradient(p.x - p.radius * 0.35, p.y - p.radius * 0.4, 2, p.x, p.y, p.radius);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.25, p.color);
    g.addColorStop(1, '#0a0e1a');
    context.fillStyle = g;
    context.beginPath();
    context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    context.fill();
    // Surface bands, drifting slowly with time so the shot frame is still fixed.
    context.save();
    context.beginPath();
    context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    context.clip();
    context.strokeStyle = 'rgba(10, 14, 26, 0.35)';
    context.lineWidth = 4;
    for (let i = -1; i <= 1; i += 1) {
      context.beginPath();
      context.arc(p.x, p.y + i * p.radius * 0.55 + Math.sin(elapsed * 0.3 + i) * 2, p.radius * 1.1, 0.15 * Math.PI, 0.85 * Math.PI);
      context.stroke();
    }
    context.restore();
    text(p.name.toUpperCase(), p.x, p.y - p.radius - 10, 13, PALETTE.text, 'center');
    if (p.charted) {
      text('✓ CHARTED', p.x, p.y + p.radius + 20, 12, PALETTE.charted, 'center');
    } else if (p.scan > 0) {
      context.strokeStyle = PALETTE.scan;
      context.lineWidth = 4;
      context.beginPath();
      context.arc(p.x, p.y, p.radius + 12, -Math.PI / 2, -Math.PI / 2 + p.scan * Math.PI * 2);
      context.stroke();
      text(`SCANNING ${Math.round(p.scan * 100)}%`, p.x, p.y + p.radius + 20, 12, PALETTE.scan, 'center');
    } else {
      context.strokeStyle = 'rgba(127, 231, 255, 0.35)';
      context.lineWidth = 1.5;
      context.setLineDash([5, 6]);
      context.beginPath();
      context.arc(p.x, p.y, p.radius + 12, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
    }
  }

  function drawDepot(d) {
    context.strokeStyle = PALETTE.depot;
    context.lineWidth = 2;
    context.strokeRect(d.x - 16, d.y - 8, 32, 16);
    context.beginPath();
    context.moveTo(d.x - 26, d.y);
    context.lineTo(d.x - 16, d.y);
    context.moveTo(d.x + 16, d.y);
    context.lineTo(d.x + 26, d.y);
    context.stroke();
    context.fillStyle = PALETTE.depot;
    context.beginPath();
    context.arc(d.x, d.y, 3, 0, Math.PI * 2);
    context.fill();
    text('DEPOT · REFUEL', d.x, d.y - 22, 12, PALETTE.depot, 'center');
  }

  function drawCanister(c) {
    if (!c.active) return;
    const bob = Math.sin(c.bob) * 3;
    context.save();
    context.translate(c.x, c.y + bob);
    context.rotate(Math.PI / 4);
    context.fillStyle = PALETTE.canister;
    context.fillRect(-7, -7, 14, 14);
    context.strokeStyle = '#7a5b00';
    context.lineWidth = 2;
    context.strokeRect(-7, -7, 14, 14);
    context.restore();
    text('FUEL', c.x, c.y + bob + 24, 11, PALETTE.canister, 'center');
  }

  function drawAsteroid(a) {
    context.save();
    context.translate(a.x, a.y);
    context.rotate(a.rot);
    context.beginPath();
    const n = a.verts.length;
    for (let i = 0; i < n; i += 1) {
      const ang = (i / n) * Math.PI * 2;
      const r = a.radius * a.verts[i];
      if (i === 0) context.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
      else context.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    context.closePath();
    context.fillStyle = PALETTE.asteroidDark;
    context.fill();
    context.strokeStyle = PALETTE.asteroid;
    context.lineWidth = 2;
    context.stroke();
    context.restore();
  }

  function drawShip(ship) {
    if (ship.invulnerable > 0 && Math.floor(ship.invulnerable * 10) % 2 === 0) return;
    context.save();
    context.translate(ship.x, ship.y);
    context.rotate(ship.angle);
    if (ship.thrusting) {
      const flick = 14 + Math.sin(ship.x * 0.05 + ship.y * 0.05) * 4;
      context.fillStyle = PALETTE.flame;
      context.beginPath();
      context.moveTo(-12, 6);
      context.lineTo(-12 - flick, 0);
      context.lineTo(-12, -6);
      context.closePath();
      context.fill();
    }
    context.fillStyle = PALETTE.ship;
    context.beginPath();
    context.moveTo(18, 0);
    context.lineTo(-12, 10);
    context.lineTo(-6, 0);
    context.lineTo(-12, -10);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.shipDark;
    context.beginPath();
    context.arc(4, 0, 4, 0, Math.PI * 2);
    context.fill();
    context.restore();
    text('KESTREL', ship.x, ship.y + 30, 11, PALETTE.muted, 'center');
  }

  function drawNavBeacon(nav) {
    if (!nav) return;
    context.strokeStyle = 'rgba(127, 231, 255, 0.7)';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(nav.x, nav.y, 10, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(nav.x - 16, nav.y);
    context.lineTo(nav.x + 16, nav.y);
    context.moveTo(nav.x, nav.y - 16);
    context.lineTo(nav.x, nav.y + 16);
    context.stroke();
  }

  function drawHud(state) {
    context.fillStyle = PALETTE.panel;
    context.fillRect(0, 0, FIELD.width, 64);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(0, 64);
    context.lineTo(FIELD.width, 64);
    context.stroke();
    text('FARLIGHT ATLAS', 20, 28, 20, PALETTE.text);
    text('VEIL REACH SURVEY', 20, 50, 12, PALETTE.muted);

    function meter(label, x, value, max, unit) {
      text(label, x, 26, 12, PALETTE.muted);
      context.fillStyle = '#1a2338';
      context.fillRect(x, 32, 150, 12);
      context.fillStyle = barColor(value, max);
      context.fillRect(x, 32, 150 * Math.max(0, value / max), 12);
      text(`${Math.round(value)}${unit}`, x + 158, 43, 14, PALETTE.text);
    }
    meter('FUEL', 300, state.ship.fuel, 100, '');
    meter('HULL', 520, state.ship.hull, 100, '');
    text('DATA', 740, 26, 12, PALETTE.muted);
    text(String(state.data), 740, 46, 20, PALETTE.text);
    text('CHARTED', 880, 26, 12, PALETTE.muted);
    text(`${state.charted} / 7`, 880, 46, 20, state.charted === 7 ? PALETTE.charted : PALETTE.text);
    text('BEACON', 1020, 26, 12, PALETTE.muted);
    context.fillStyle = '#1a2338';
    context.fillRect(1020, 32, 150, 12);
    context.fillStyle = PALETTE.scan;
    context.fillRect(1020, 32, 150 * (state.beacon / 100), 12);
    text(`${state.beacon}%`, 1178, 43, 14, PALETTE.text);
  }

  function drawLog(state) {
    const x = 16;
    const y = FIELD.height - LOG_H - 16;
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, LOG_W, LOG_H);
    context.strokeStyle = PALETTE.panelEdge;
    context.strokeRect(x, y, LOG_W, LOG_H);
    text('SURVEY LOG', x + 14, y + 22, 13, PALETTE.scan);
    const lines = state.log.slice(-4);
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], x + 14, y + 48 + i * 20, 13, i === lines.length - 1 ? PALETTE.text : PALETTE.muted);
    }
    if (lines.length === 0) text('No findings yet. Fly to a world and hold its ring.', x + 14, y + 48, 13, PALETTE.muted);
  }

  function drawHint(state) {
    if (state.won || state.over) return;
    let hint = '';
    if (state.charted === 0) hint = 'Fly into a planet’s dashed ring — the survey fills on its own';
    else if (state.nearPlanet) hint = `Surveying ${state.nearPlanet.name}… hold the ring`;
    else if (state.ship.fuel < 30) hint = 'Fuel low — dock at the DEPOT or grab a canister';
    else if (state.charted < 7) hint = 'A world is still uncharted — follow the dashed rings';
    if (hint) text(hint, FIELD.width - 16, FIELD.height - 24, 15, PALETTE.muted, 'right');
  }

  function drawPanel(title, lines, accent) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    context.fillStyle = 'rgba(5, 8, 18, 0.88)';
    context.fillRect(x, PANEL.top, PANEL.width, height);
    context.strokeStyle = accent ?? PALETTE.panelEdge;
    context.lineWidth = 2;
    context.strokeRect(x, PANEL.top, PANEL.width, height);
    text(title, FIELD.width / 2, PANEL.top + 52, 34, PALETTE.text, 'center');
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, PANEL.top + 102 + i * PANEL.line, 17, i === 0 ? accent ?? PALETTE.text : PALETTE.muted, 'center');
    }
    return PANEL.top + height;
  }

  function drawWorld(state, nav) {
    drawBackdrop(state);
    drawOrbits(state);
    drawStar();
    drawDepot(state.depot);
    for (const p of state.planets) drawPlanet(p, state.elapsed);
    for (const c of state.canisters) drawCanister(c);
    for (const a of state.asteroids) drawAsteroid(a);
    drawNavBeacon(nav);
    drawShip(state.ship);
  }

  function draw(state, screen, best, nav) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (screen === SCREEN_TITLE) {
      drawWorld(state, null);
      const bottom = drawPanel('FARLIGHT ATLAS', [
        'Chart the seven worlds of the Veil Reach',
        'WASD / arrows to fly · click to set a course · the survey fills itself',
        'Dodge the rocks, mind your fuel, wake the Beacon',
      ], PALETTE.scan);
      text('Press SPACE or click to launch', FIELD.width / 2, bottom + 44, 18, PALETTE.good, 'center');
      return;
    }
    drawWorld(state, nav);
    drawHud(state);
    drawLog(state);
    drawHint(state);
    if (screen === SCREEN_PAUSED) {
      const bottom = drawPanel('PAUSED', ['The Reach waits for no one — except now.', 'P or Esc to resume · M to mute'], PALETTE.muted);
      text('Paused', FIELD.width / 2, bottom + 40, 16, PALETTE.muted, 'center');
    } else if (screen === SCREEN_OVER) {
      const bottom = drawPanel('SIGNAL LOST', [
        state.cause || 'The Kestrel is gone.',
        `Data recovered: ${state.data} · Worlds charted: ${state.charted} / 7 · Best data: ${Math.max(best, state.data)}`,
        'Press SPACE or click to fly again',
      ], PALETTE.bad);
      text('Game over', FIELD.width / 2, bottom + 40, 16, PALETTE.muted, 'center');
    } else if (screen === SCREEN_WIN) {
      const bottom = drawPanel('THE VEIL, CHARTED', [
        'All seven worlds surveyed. The Beacon answers — and it knows your name.',
        `Final data: ${state.data} · Fuel left: ${Math.round(state.ship.fuel)} · Hull: ${Math.round(state.ship.hull)} · Best data: ${Math.max(best, state.data)}`,
        'Press SPACE or click to survey it all again',
      ], PALETTE.charted);
      text('Chart complete', FIELD.width / 2, bottom + 40, 16, PALETTE.charted, 'center');
    }
  }

  return {
    draw,
    /** Window pixels back into field coordinates, for click-to-navigate. */
    toField(clientX, clientY) {
      return {
        x: (clientX * view.ratio - view.x) / view.scale,
        y: (clientY * view.ratio - view.y) / view.scale,
      };
    },
  };
}

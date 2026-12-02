// The courier ship: thrust steering, inertia, screen bounds, and the
// brief invulnerability window after a hit. Drawn as a vector dart.
import { CONFIG } from './config.js';

export function createShip() {
  return {
    x: CONFIG.width / 2,
    y: CONFIG.height / 2 + 120,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    radius: CONFIG.shipRadius,
    invulnerableUntil: 0,
    thrusting: false,
    flame: 0,
  };
}

export function resetShip(ship) {
  ship.x = CONFIG.width / 2;
  ship.y = CONFIG.height / 2 + 120;
  ship.vx = 0;
  ship.vy = 0;
  ship.angle = -Math.PI / 2;
  ship.thrusting = false;
  ship.flame = 0;
}

export function steerShip(ship, input, dt, now) {
  let ax = 0;
  let ay = 0;
  if (input.anyHeld(['ArrowLeft', 'KeyA'])) ax -= 1;
  if (input.anyHeld(['ArrowRight', 'KeyD'])) ax += 1;
  if (input.anyHeld(['ArrowUp', 'KeyW'])) ay -= 1;
  if (input.anyHeld(['ArrowDown', 'KeyS'])) ay += 1;
  // Hold the mouse button to thrust toward the cursor.
  const m = input.mouse;
  if (m.down) {
    const dx = m.x - ship.x;
    const dy = m.y - ship.y;
    const d = Math.hypot(dx, dy);
    if (d > 12) {
      ax += dx / d;
      ay += dy / d;
    }
  }
  const len = Math.hypot(ax, ay);
  ship.thrusting = len > 0.01;
  if (ship.thrusting) {
    ax /= len;
    ay /= len;
    ship.vx += ax * CONFIG.shipThrust * dt;
    ship.vy += ay * CONFIG.shipThrust * dt;
    ship.angle = Math.atan2(ay, ax);
    ship.flame = 0.6 + Math.random() * 0.4;
  } else {
    ship.flame = 0;
  }
  // Damping keeps the ship from sliding forever.
  const damp = Math.exp(-CONFIG.shipDamping * dt);
  ship.vx *= damp;
  ship.vy *= damp;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > CONFIG.shipMaxSpeed) {
    ship.vx = (ship.vx / speed) * CONFIG.shipMaxSpeed;
    ship.vy = (ship.vy / speed) * CONFIG.shipMaxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  const margin = CONFIG.shipRadius + 6;
  if (ship.x < margin) { ship.x = margin; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > CONFIG.width - margin) { ship.x = CONFIG.width - margin; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < 64 + margin) { ship.y = 64 + margin; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > CONFIG.height - margin) { ship.y = CONFIG.height - margin; ship.vy = -Math.abs(ship.vy) * 0.4; }
}

export function shipIsInvulnerable(ship, now) {
  return now < ship.invulnerableUntil;
}

export function drawShip(ctx, ship, now) {
  if (shipIsInvulnerable(ship, now) && Math.floor(now * 12) % 2 === 0) return;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  // Engine flame.
  if (ship.thrusting) {
    const fl = 18 + ship.flame * 14;
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.lineTo(-14 - fl, 0);
    ctx.lineTo(-14, -6);
    ctx.closePath();
    ctx.fillStyle = '#ffb347';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-14, 3);
    ctx.lineTo(-14 - fl * 0.55, 0);
    ctx.lineTo(-14, -3);
    ctx.closePath();
    ctx.fillStyle = '#fff3c4';
    ctx.fill();
  }
  // Hull: a courier dart with a swept nose and cargo bay stripe.
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-8, -12);
  ctx.lineTo(-16, -6);
  ctx.lineTo(-16, 6);
  ctx.lineTo(-8, 12);
  ctx.closePath();
  ctx.fillStyle = '#37e0ff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#0b5f7a';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(-10, -5);
  ctx.lineTo(-10, 5);
  ctx.closePath();
  ctx.fillStyle = '#eaf6ff';
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(-14, -2, 8, 4);
  ctx.restore();
}

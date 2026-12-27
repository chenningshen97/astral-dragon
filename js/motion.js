// Gait is advanced by actual collision-resolved foot travel, not render time.
export function newGait() {
  return {
    speed: 0,
    phase: 0,
    lean: 0,
    rebound: 0,
    turn: 0,
    face: 1,
    amplitude: 0,
    bob: 0,
    stretch: 1,
    shadow: 1,
  };
}

export function advanceGait(g, dx, dy, dt, pace = 258, stride = 38) {
  if (!(dt > 0)) return false;
  const distance = Math.hypot(dx, dy);
  const speed = Math.min(1.4, distance / (dt * pace));
  const k = 1 - Math.exp(-dt * 24);
  const impulse = speed - g.speed;
  const dir = distance ? dx / distance : 0;
  const face = Math.abs(dir) > 0.12 ? Math.sign(dir) : g.face;
  if (face !== g.face) g.turn = -face;
  g.face = face;
  g.speed += impulse * k;
  g.turn *= Math.exp(-dt * 16);
  g.rebound += (impulse - g.rebound) * k;
  g.lean += (dir * speed * 0.082 - g.lean) * k;
  const prev = Math.floor(g.phase);
  g.phase += distance / stride;
  g.amplitude = Math.min(1.2, g.speed);
  const lift = Math.abs(Math.sin(g.phase * Math.PI));
  g.bob = lift * 5.6 * g.amplitude;
  g.stretch = 1 + (lift - 0.5) * 0.046 * g.amplitude - g.rebound * 0.042;
  g.shadow = 1 - g.bob * 0.026 + g.rebound * 0.055;
  return prev !== Math.floor(g.phase);
}

// Independent exploration scenes use different world units and character sizes.
// Feed the same rig the displacement AFTER collision / navigation has resolved.
// The velocity used for wing drag is in actor units, the stride in world units.
export function resetTravel(p) {
  p.dir = { x: 0, y: 1 };
  p.gait = newGait();
  p.gait.face = p.face === -1 ? -1 : 1;
  p.vx = p.vy = p.moveX = p.moveY = p.brake = p.travel = 0;
  p.run = false;
}

export function travelStride(speed, pace, scale) {
  // Lengthen the stride at speed instead of racing through the four cels.
  return scale * (32 + 18 * Math.min(1.35, speed / pace));
}

export function stepTravel(p, dx, dy, dt, pace, scale, units = 1) {
  if (!(dt > 0)) return false;
  if (!p.gait || !p.dir) resetTravel(p);
  const distance = Math.hypot(dx, dy);
  const speed = distance / dt;
  const moving = speed > 2;
  p.brake = !moving && p.run ? .115 : Math.max(0, p.brake - dt);
  if (moving) {
    p.brake = 0;
    p.dir.x = dx / distance;
    p.dir.y = dy / distance;
    if (Math.abs(p.dir.x) > .12) p.face = Math.sign(dx);
  }
  p.run = moving;
  p.vx = p.moveX = dx * units / dt;
  p.vy = p.moveY = dy * units / dt;
  p.travel += distance * units;
  return advanceGait(p.gait, dx, dy, dt, pace, travelStride(speed, pace, scale));
}

// Sort by the ground plane except inside Lumi's boot-to-face silhouette.
export function behindLumi(cub, p, scale) {
  return cub.y <= p.y ||
    (Math.abs(cub.x-p.x) < 56*scale && cub.y-p.y < 68*scale);
}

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

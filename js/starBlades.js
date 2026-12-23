// A shared set of sockets for the stored swords and the first frame of their flight.
// y is relative to the ground anchor. Projectiles travel 36 units above their ground point.
const TAU = Math.PI * 2;
const clamp01 = (n) => Math.max(0, Math.min(n, 1));
export function makeFormation() {
  return Array.from({ length: 8 }, () => ({
    x: 0,
    y: 0,
    depth: 0,
    angle: 0,
    light: 0,
    size: 1,
    age: 0,
    prevX: 0,
    prevY: 0,
    wakeX: 0,
    wakeY: 0,
  }));
}

export function updateFormation(p, dt) {
  const a = p.blades,
    n = p.starSwords;
  p.starGuard = Math.max(0, p.starGuard - dt);
  p.starPulse = Math.max(0, p.starPulse - dt);
  for (let i = n; i < 8; i++) a[i].age = 0;
  if (!n) return;
  const t = p.starAngle,
    guard = p.starGuard > 0;
  const run = clamp01(Math.hypot(p.vx, p.vy) / 240);
  const flying = !!p.flying;
  const thrust = p.dash || p.art === "pierce";
  const orbit = p.attack > 0 || p.chain > 0 || p.shield > 0;
  const high = flying ? 24 + (p.flyHeight || 0) : p.airLift || 0;
  const follow = 1 - Math.exp(-dt * (guard || thrust ? 34 : 17));
  const pulse = p.starPulse / 0.18;
  const w = 1 - Math.exp(-dt * 16);
  for (let i = 0; i < n; i++) {
    const b = a[i],
      side = i % 2 ? 1 : -1,
      row = i >> 1;
    const u = (i * TAU) / n,
      bob = Math.sin(t * 2 + i * 1.9);
    // Raked fan at rest, swept banks during movement. Give each pair its own lane.
    let angle = -Math.PI / 2 + side * (0.42 + row * 0.32 + 0.06 * bob);
    let x =
      side *
      (53 +
        row * 22 +
        (row === 1 ? 15 : row === 2 ? 8 : 0) +
        Math.sin(t + u) * 3);
    let y = -161 + row * 34 - (row === 1 ? 7 : 0) + 4 * bob - high;
    let z = -0.17 + row * 0.13;
    if (guard) {
      const v = u + 0.6 * p.starGuard;
      x = Math.cos(v) * 89;
      y = -58 + Math.sin(v) * 76;
      angle = v;
      z = Math.sin(v);
    } else if (flying) {
      angle = side > 0 ? -0.52 + row * 0.25 : Math.PI + 0.52 - row * 0.25;
      x = side * (105 - row * 12) - p.vx * 0.05;
      y = -99 - high + row * 19 + 4 * bob - p.vy * 0.075;
      z = -0.7;
    } else if (orbit && !thrust) {
      const v = u + t;
      x = Math.cos(v) * (88 + 12 * pulse);
      y = -59 - high + Math.sin(v) * 35 + 6 * bob;
      z = Math.sin(v);
      angle = v + 1.08 - pulse * 0.68;
    } else if (run > 0.02 || thrust) {
      const dx = p.dash
        ? (p.leap?.x ?? p.face)
        : thrust
          ? p.thrustX
          : p.vx / 258;
      const dy = p.dash ? p.leap?.y || 0 : thrust ? p.thrustY : p.vy / 258;
      const spread = (row + 0.72) * side;
      const r = clamp01(run * 1.6 + (thrust ? 1 : 0));
      x += r * (-dx * (88 + 12 * row) + dy * spread * 22 + side * 26 - x);
      y += r * (-54 - dy * 67 + dx * spread * 16 + bob * 2 - y);
      angle = Math.atan2(dy, dx) - 0.1 * spread;
      z = -0.65;
    }
    const k = b.age ? follow : 1;
    b.x += (x - b.x) * k;
    b.y += (y - b.y) * k;
    b.angle +=
      Math.atan2(Math.sin(angle - b.angle), Math.cos(angle - b.angle)) * k;
    b.depth += (z - b.depth) * k;
    b.size = 1 + b.depth * 0.13 + pulse * 0.12;
    b.light = (thrust ? 0.13 : 1) * (0.87 + 0.13 * bob);
    const tx = b.x + 21 * Math.cos(b.angle),
      ty = b.y + 21 * Math.sin(b.angle);
    if (!b.age) {
      b.prevX = tx;
      b.prevY = ty;
      b.wakeX = tx;
      b.wakeY = ty;
    }
    b.wakeX += (b.prevX - b.wakeX) * w;
    b.wakeY += (b.prevY - b.wakeY) * w;
    b.prevX = tx;
    b.prevY = ty;
    b.age += dt;
  }
}

// Faceted blue glass, a dark fuller and gilt split quillons. All gradients,
// vector contours and light stamps are rasterized only once, during preload.
let blade, flare, chart, wake;
function canvas(w, h) {
  const a = document.createElement("canvas");
  a.width = w * 3;
  a.height = h * 3;
  const c = a.getContext("2d");
  c.scale(3, 3);
  c.translate(w / 2, h / 2);
  return c;
}
export function bakeStarBlades() {
  if (blade) return;
  const c = canvas(132, 60);
  const fill = (path, color) => {
    c.fillStyle = color;
    c.fill(new Path2D(path));
  };
  const ice = c.createLinearGradient(-31, 0, 56, 0);
  ice.addColorStop(0, "#ffd5ff");
  ice.addColorStop(0.18, "#a770ff");
  ice.addColorStop(0.52, "#3449db");
  ice.addColorStop(0.83, "#50eaff");
  ice.addColorStop(1, "white");
  fill(
    "M-54 -5L-24 -5L-17 -12L-8 -8L33 -7L61 0L33 7L-8 8L-17 12L-24 5L-54 5L-62 0Z",
    "#211842",
  );
  fill("M-26 0L-16 -10L-7 -7L33 -5L58 0L33 5L-7 7L-16 10Z", ice);
  fill("M-20 0L49 0L-6 7L-16 9Z", "#291685c2");
  fill("M-13 -7L33 -5L57 0L27 -2Z M-12 6L25 2L58 0L32 5Z", "#b2f4ff");
  fill("M-8 -6L31 -4L44 -2L2 -4Z M-14 0L0 -2L52 0L0 1Z", "#fff");
  fill("M-54 -2H-29V2H-54Z M-60 0L-54 -4L-48 0L-54 4Z", "#ffdf99");
  for (let side = 0; side < 2; side++) {
    c.scale(1, -1);
    fill("M-38 0Q-28 8 -36 24Q-24 22 -19 12L-8 15L-15 3L-27 0Z", "#311e5a");
    fill("M-32 2Q-28 11 -33 21Q-24 17 -20 7L-12 12L-17 3Z", "#ffd788");
    fill("M-32 21Q-24 14 -27 5L-21 7Q-25 18 -32 21", "#fff9e8");
    fill("M-28 15L-26 6L-22 6Z", "#c48263");
  }
  fill("M-43 0L-26 -10L-6 0L-26 10Z", "#3d2374");
  fill("M-39 0L-26 -8L-10 0L-26 8Z", "#ffeaad");
  fill("M-35 0L-26 -6L-15 0L-26 6Z", "#7146eb");
  fill("M-34 0L-26 -5L-24 0L-26 4Z M-5 0L2 -5L8 0L2 4Z", "#d9ffff");
  blade = c.canvas;
  const f = canvas(42, 42);
  const grad = f.createRadialGradient(0, 0, 0, 0, 0, 20);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.25, "#97eeffad");
  grad.addColorStop(1, "#6d3aff00");
  f.fillStyle = grad;
  f.fillRect(-21, -21, 42, 42);
  f.fillStyle = "#fff";
  f.fill(new Path2D("M0 -19Q1 -1 15 0Q1 1 0 19Q-1 1 -15 0Q-1 -1 0 -19"));
  flare = f.canvas;
  const w = canvas(160, 40),
    g = w.createLinearGradient(-80, 0, 80, 0);
  g.addColorStop(0, "#706bff00");
  g.addColorStop(0.6, "#9250ff99");
  g.addColorStop(1, "#c8f9ff");
  w.fillStyle = g;
  w.fill(new Path2D("M-80 0Q40 -2 80 -13V13Q40 2 -80 0"));
  w.fillStyle = "#f4fdffbb";
  w.fill(new Path2D("M-56 0L80 -2L80 2Z"));
  wake = w.canvas;
  const r = canvas(192, 192);
  for (let i = 0; i < 8; i++) {
    r.strokeStyle = i % 2 ? "#a9caff" : "#ffe0a9";
    r.lineWidth = 1.2;
    r.beginPath();
    r.arc(0, 0, 83, 0.035, 0.74);
    r.stroke();
    r.beginPath();
    r.moveTo(0, -79);
    r.lineTo(55, 55);
    r.stroke();
    r.drawImage(flare, -8, -91, 16, 16);
    r.rotate(TAU / 8);
  }
  chart = r.canvas;
}
function sword(c, x, y, angle, size, t, detail) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  c.imageSmoothingQuality = "medium";
  c.drawImage(blade, -27.5, -12.5, 55, 25);
  if (detail > 0.38) {
    const h = t - Math.floor(t);
    c.globalCompositeOperation = "lighter";
    c.globalAlpha *= 0.55 * Math.sin(Math.PI * h);
    c.drawImage(flare, -10 + 31 * h, -6, 12, 12);
    c.drawImage(flare, -16, -5, 10, 10);
  }
  c.restore();
}
export function drawFormation(c, p, t, front, detail) {
  if (!blade || !p.blades || !p.starSwords || p.dragonForm || p.dead) return;
  c.save();
  c.translate(p.x, p.y);
  if (!front && p.starSwords === 8 && detail > 0.38) {
    c.save();
    c.translate(0, -66 - (p.flying ? 24 + p.flyHeight : p.airLift || 0));
    c.rotate(t * 0.22);
    c.globalAlpha = p.dash ? 0.05 : 0.33;
    c.drawImage(chart, -112, -112, 224, 224);
    c.restore();
  }
  for (let i = 0; i < p.starSwords; i++) {
    const b = p.blades[i];
    const inFront = b.depth > 0.12;
    if (inFront !== front || !b.age) continue;
    c.globalAlpha = clamp01(b.age * 12) * b.light * (front ? 0.95 : 0.88);
    if (detail > 0.38 && p.run && !p.attack && !p.starGuard) {
      c.save();
      c.translate(b.x, b.y);
      c.rotate(b.angle);
      c.globalAlpha *= 0.59;
      const len = Math.min(67, Math.hypot(p.vx, p.vy) * 0.25);
      c.drawImage(wake, -len - 17, -5, len, 10);
      c.restore();
    }
    if (
      detail > 0.58 &&
      Math.abs(b.prevX - b.wakeX) + Math.abs(b.prevY - b.wakeY) > 4
    ) {
      c.save();
      c.globalAlpha *= 0.72;
      c.beginPath();
      c.moveTo(b.wakeX, b.wakeY);
      c.lineTo(b.prevX + 1.6, b.prevY - 1.6);
      c.lineTo(b.prevX - 1.6, b.prevY + 1.6);
      c.fillStyle = "#a1baff";
      c.fill();
      c.drawImage(flare, b.wakeX - 4, b.wakeY - 4, 8, 8);
      c.restore();
    }
    sword(c, b.x, b.y, b.angle, b.size, t * 1.65 + i * 0.32, detail);
  }
  c.restore();
}
export function drawStarShot(c, b, t, detail) {
  if (!blade) return;
  const a = b.target ? Math.atan2(b.target.y - b.y, b.target.x - b.x) : 0;
  const ready = b.delay > 0;
  const angle = ready
    ? a +
      Math.atan2(Math.sin(b.startAngle - a), Math.cos(b.startAngle - a)) *
        clamp01(b.delay / b.startDelay)
    : a;
  c.save();
  c.translate(b.x, b.y - 36);
  c.rotate(angle);
  if (!ready) {
    const length = detail > 0.38 ? 84 : 43;
    c.drawImage(wake, -length - 9, -8, length, 16);
    if (detail > 0.58) {
      c.drawImage(flare, -42, -6, 12, 12);
      c.drawImage(flare, -66, -2, 7, 7);
    }
  }
  sword(c, 0, 0, 0, ready ? 1 : 1.12, t * 4, detail);
  c.restore();
}

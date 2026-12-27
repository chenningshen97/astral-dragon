// Two gold-edged silk streamers, simulated in the actor's shoulder space.
// Angular springs let the tips trail the root through a turn without stretching.
const COUNT = 11;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export class Streamer {
  constructor(side) {
    this.side = side;
    this.angle = new Float32Array(COUNT);
    this.rate = new Float32Array(COUNT);
    this.edges = new Float32Array(4 * (COUNT + 1));
    this.reset();
  }
  reset() {
    this.rate.fill(0);
    for (let i = 0; i < COUNT; i++)
      this.angle[i] = this.side * (1.34 - i * 0.07);
    this.gust = 0;
    this.lastLift = 0;
  }
  update(p, sp, t, h) {
    if (!(h > 0)) return;
    const side = this.side,
      dash = p.dash > 0 || p.art === "pierce";
    const flow = clamp((p.vx || 0) / 260 + (dash ? sp.face : 0), -1, 1);
    const f = Math.abs(flow);
    const vertical = clamp(
      (p.vy || 0) / 270 - (sp.lift - this.lastLift) / (h * 330),
      -1,
      1,
    );
    this.lastLift = sp.lift;
    this.gust += (vertical - this.gust) * (1 - Math.exp(-h * 12));
    const turn = clamp(p.gait?.turn || 0, -1, 1);
    const swing =
      sp.motion >= 0 ? Math.sin((sp.frame || 0) * 0.39) * sp.face : 0;
    const n = Math.ceil(h * 120),
      dt = h / n;
    for (let step = 0; step < n; step++) {
      for (let i = 0; i < COUNT; i++) {
        const u = i / (COUNT - 1),
          wave = Math.sin(4.1 * t - 6.3 * u + side * 0.75);
        const drape =
          side * (1.29 - 0.62 * u + 0.25 * Math.sin(6.8 * u) + 0.19 * wave);
        const jet = -flow * (1.52 + 0.16 * side + wave * 0.24);
        const goal =
          drape * (1 - f) +
          jet +
          this.gust * (0.55 * side - 0.34 * flow) -
          swing * 0.42 -
          turn * 0.32;
        const a = this.angle[i],
          prev = i ? this.angle[i - 1] : goal;
        const k = 40 - 19 * u;
        const bias = clamp(goal * 0.6 + prev * 0.4 - a, -1.35, 1.35);
        this.rate[i] += (k * k * bias - 1.62 * k * this.rate[i]) * dt;
        this.angle[i] = clamp(a + this.rate[i] * dt, -2.48, 2.48);
      }
    }
  }
  draw(c, t, stage, shine, dress=0) {
    const edge = this.edges,
      side = this.side;
    let x = side * 6,
      y = -48;
    const length = 4.65 + stage * 0.24;
    for (let i = 0; i <= COUNT; i++) {
      const a = this.angle[Math.min(COUNT - 1, i)],
        s = Math.sin(a),
        co = Math.cos(a),
        u = i / COUNT;
      const width =
        (2.45 + Math.sin(4.8 * u + side * 1.4 - t * 3) * 1.15) *
        (1 - 0.48 * u) *
        (i === COUNT ? 0.25 : 1);
      edge[4 * i] = x - co * width;
      edge[4 * i + 1] = y + s * width;
      edge[4 * i + 2] = x + co * width;
      edge[4 * i + 3] = y - s * width;
      if (i < COUNT) {
        x += length * s;
        y += length * co;
      }
    }
    c.save();
    c.lineJoin = "round";
    c.fillStyle = dress===3?"#d92130":dress===4?"#11857e":stage >= 4 ? "#6955a9" : "#b495ea";
    c.beginPath();
    c.moveTo(edge[0], edge[1]);
    for (let i = 4; i < edge.length; i += 4) c.lineTo(edge[i], edge[i + 1]);
    for (let i = edge.length - 2; i > 1; i -= 4) c.lineTo(edge[i], edge[i + 1]);
    c.closePath();
    c.fill();
    c.strokeStyle = dress===3?"#6e1a30":dress===4?"#0b4459":"#654680";
    c.lineWidth = 1.05;
    c.stroke();
    c.beginPath();
    c.moveTo(edge[2], edge[3]);
    for (let j = 6; j < edge.length; j += 4) c.lineTo(edge[j], edge[j + 1]);
    c.strokeStyle = shine ? "#fff5cf" : "#ffe299";
    c.lineWidth = 0.9;
    c.stroke();
    c.translate(x, y);
    c.rotate(-this.angle[COUNT - 1] * 0.64);
    c.fillStyle = shine ? "#ffeebd" : dress>=3?"#4ce0ca":"#aa75e8";
    c.strokeStyle = "#fff1bb";
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(0, -1);
    c.lineTo(-2.2, 2);
    c.lineTo(0, 6.1);
    c.lineTo(2.2, 2);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
}

// The eyes move with the head in the four front cels.
const anchors = [
  [146, 121, 183, 116, 208, 81],
  [145, 117, 181, 116, 209, 78],
  [145, 113, 181, 112, 207, 74],
  [139, 115, 177, 117, 206, 78],
];
export function drawExpression(c, frame, blink, time) {
  const a = anchors[frame - 4];
  if (!a) return;
  c.save();
  for (let i = 0; i < 4; i += 2) {
    c.save();
    c.translate(a[i], a[i + 1]);
    c.rotate(Math.atan2(a[3] - a[1], a[2] - a[0]));
    c.scale(i ? 1 : -1, 1);
    if (blink > 0.04) {
      // Rim travels from the upper lash down to the closed pose.
      const y = -9 + blink * 13;
      c.beginPath();
      c.moveTo(-11, -6);
      c.quadraticCurveTo(1, -15, 13, -10);
      c.lineTo(12, y - 3);
      c.quadraticCurveTo(2, y + 5, -11, y);
      c.closePath();
      c.fillStyle = "#ffdfdc";
      c.fill();
      c.beginPath();
      c.moveTo(-10, y);
      c.quadraticCurveTo(1, y + 5, 14, y - 4);
      c.strokeStyle = "#4e294d";
      c.lineWidth = 2.7;
      c.stroke();
    } else {
      c.fillStyle = "#ffffffdb";
      c.beginPath();
      c.arc(-2, -2, 1.4 + Math.sin(time * 4) * 0.44, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }
  const k = Math.pow(Math.max(0, Math.sin(time * 2.47)), 8);
  if (k > 0.01) {
    c.globalAlpha *= k;
    c.fillStyle = "#fff5d4";
    c.translate(a[4], a[5]);
    c.rotate(time * 0.25);
    c.beginPath();
    c.moveTo(0, -11);
    c.lineTo(2, -2);
    c.lineTo(8, 0);
    c.lineTo(2, 2);
    c.lineTo(0, 11);
    c.lineTo(-2, 2);
    c.lineTo(-8, 0);
    c.lineTo(-2, -2);
    c.closePath();
    c.fill();
  }
  c.restore();
}

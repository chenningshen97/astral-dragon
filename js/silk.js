// Two gold-edged silk streamers, simulated in the actor's shoulder space.
// Angular springs let the tips trail the root through a turn without stretching.
const COUNT = 11;
// Woven body, shaded fold, reflected light, crystal and exposed thread.
// The blade and wing cosmetics never change the color of the dress ribbons.
const threads = [
  ["#b495ea","#64479c","#ebd6ff","#984fd2","#ffe399"],
  ["#f36d8c","#92335c","#ffcbbe","#d42750","#ffdf8c"],
  ["#448cc7","#23457c","#a8fafa","#28c7d5","#e2fdff"],
  ["#dc2437","#7b1530","#ff9269","#cf343c","#ffdb71"],
  ["#12857e","#0b4459","#7cebcf","#1eb499","#ffe39f"],
];
const astral = ["#886fc0","#503975","#eacbfc","#925ae8","#ffe299"];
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
    this.lastShift = 0;
    this.impulse = 0;
  }
  update(p, sp, t, h) {
    if (!(h > 0)) return;
    const side = this.side,
      dash = p.dash > 0 || p.art === "pierce";
    // In-place sword lunges still move the shoulders. Follow their
    // displacement through the strike, then let the fabric settle.
    const shift = sp.shift || 0;
    const surge = sp.motion>=0 ? clamp((shift-this.lastShift)/(h*155),-1,1) : 0;
    this.impulse += (surge-this.impulse)*(1-Math.exp(-h*22));
    this.lastShift = shift;
    const flow = clamp((p.vx || 0)/260 + (dash ? sp.face : 0) + this.impulse*.67,-1,1);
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
    const tone = !dress && stage>=4 ? astral : threads[dress] || threads[0];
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
    c.fillStyle = tone[0];
    c.beginPath();
    c.moveTo(edge[0], edge[1]);
    for (let i = 4; i < edge.length; i += 4) c.lineTo(edge[i], edge[i + 1]);
    for (let i = edge.length - 2; i > 1; i -= 4) c.lineTo(edge[i], edge[i + 1]);
    c.closePath();
    c.fill();
    c.strokeStyle = tone[1];
    c.lineWidth = 1.05;
    c.stroke();
    // A lit silk fold shifts with each ripple. Both edges share the same
    // joints, so the glint never detaches during a turn or a dash.
    c.beginPath();
    c.moveTo(edge[0],edge[1]);
    for(let j=4;j<edge.length;j+=4) c.lineTo(edge[j],edge[j+1]);
    for(let j=4*COUNT;j>=0;j-=4) {
      const width=.38+.23*Math.cos(t*3.6-j*.31+side*.7);
      c.lineTo(edge[j]+(edge[j+2]-edge[j])*width,edge[j+1]+(edge[j+3]-edge[j+1])*width);
    }
    c.closePath(); c.fillStyle=tone[2]; c.fill();
    c.beginPath();
    c.moveTo(edge[2], edge[3]);
    for (let j = 6; j < edge.length; j += 4) c.lineTo(edge[j], edge[j + 1]);
    c.strokeStyle = shine ? "#fff5cf" : tone[4];
    c.lineWidth = 0.9;
    c.stroke();
    c.translate(x, y);
    c.rotate(-this.angle[COUNT - 1] * 0.64);
    c.fillStyle = shine ? "#ffeebd" : tone[3];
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
    c.beginPath();
    c.moveTo(0,-.1);c.lineTo(-1.5,2);c.lineTo(0,4.2);c.lineTo(.5,2);c.closePath();
    c.fillStyle = tone[2]; c.fill();
    c.restore();
  }
}

export { drawExpression } from "./expression.js";

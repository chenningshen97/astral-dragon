// Sword sockets in a 314px cell: feet X/Y, guard X/Y, tip X/Y.
// Poses 0–15 are combat.webp, 16–31 are the new follow.webp drawings.
import { strikes } from "./combat.js";
import {
  AIR_BEATS,
  AIR_DURATION,
  EXECUTE_TIME,
  RETURN_TIME,
} from "./impact.js";
const sockets = [
  [164, 288, 94, 164, 11, 203],
  [158, 288, 215, 165, 312, 161],
  [155, 286, 215, 174, 312, 165],
  [150, 288, 216, 202, 303, 269],
  [142, 294, 201, 247, 287, 275],
  [160, 295, 214, 160, 288, 80],
  [160, 294, 201, 115, 246, 5],
  [160, 276, 184, 33, 98, 10],
  [164, 290, 134, 47, 43, 100],
  [150, 290, 188, 104, 307, 99],
  [150, 290, 217, 192, 278, 270],
  [160, 288, 187, 254, 297, 272],
  [153, 294, 85, 166, 6, 199],
  [150, 288, 91, 153, 19, 216],
  [160, 290, 149, 162, 153, 41],
  [160, 294, 0, 0, 0, 0],
  [164, 292, 108, 166, 15, 183],
  [148, 292, 178, 178, 294, 181],
  [151, 291, 199, 242, 297, 290],
  [148, 286, 230, 79, 288, 18],
  [146, 289, 213, 209, 301, 211],
  [152, 282, 220, 146, 302, 139],
  [150, 292, 240, 130, 306, 120],
  [138, 290, 207, 159, 300, 158],
  [160, 299, 157, 73, 156, 4],
  [143, 278, 220, 81, 293, 25],
  [125, 291, 180, 251, 274, 292],
  [144, 289, 194, 258, 288, 286],
  [135, 294, 187, 117, 122, 28],
  [163, 296, 90, 189, 5, 233],
  [153, 255, 160, 201, 157, 298],
  [150, 297, 206, 207, 275, 276],
];
// Each timed exposure has an original drawing, centre of mass offset, elevation,
// bank (degrees), and squash percent. These are interpolated in simulation time.
// Deliberate holds for contact, independent fast drawings for the recovery.
const tracks = [
  [
    [16, -5, 0, -5, 95],
    [0, -3, 1, -3],
    [17, 3, 2, 0],
    [1, 6, 1, 2],
    [1, 6, 0, 4],
    [3, 4, 0, 3],
    [18, 2, 0, 1],
    [4, 0, 0, 0],
  ],
  [
    [18, -1, 0, 2],
    [4, -3, 0, 0, 94],
    [4, -2, 0, -3],
    [5, 2, 5, -4],
    [5, 4, 9, -7],
    [19, 4, 13, -4],
    [19, 3, 15, -2],
    [6, 2, 12, -4],
    [6, 1, 7, -2],
    [4, 0, 0, 0, 97],
  ],
  [
    [20, -4, 0, 0],
    [20, -6, 0, -2, 94],
    [1, -2, 0, 1],
    [2, 7, 3, 1],
    [2, 9, 4, 0],
    [21, 9, 5, 1],
    [21, 8, 4, 3],
    [2, 5, 1, 3],
    [3, 3, 0, 1],
    [4, 0, 0, 0],
  ],
  [
    [29, -3, 0, -3, 94],
    [13, -2, 2, -3],
    [16, 0, 4, -1],
    [22, 1, 6, -5],
    [9, 4, 7, -3],
    [9, 5, 8, 0],
    [7, 1, 11, 2],
    [8, 0, 10, -2],
    [23, 0, 7, 3],
    [17, 2, 5, 2],
    [17, 4, 3, 1],
    [3, 2, 1, 2],
    [18, 1, 0, 1],
    [4, 0, 0, 0, 94],
  ],
  [
    [4, -1, 0, -1, 96],
    [20, -3, 0, -3, 93],
    [6, -3, 4, -4],
    [7, -3, 14, -7],
    [8, -4, 23, -8],
    [24, -3, 31, -6],
    [24, -2, 34, 0],
    [25, 0, 23, 5],
    [10, 5, 0, 0, 96],
    [26, 6, 0, 1, 92],
    [26, 6, 0, 1, 95],
    [26, 5, 0, 1],
    [27, 3, 0, 1],
    [27, 2, 0, 0],
    [18, 1, 0, 0],
    [18, 0, 0, 0],
    [4, 0, 0, 1],
    [31, 0, 0, 0],
  ],
  // Draw in, then snap to the blade-down pose at the instant charge is released.
  [
    [20, 0, 0, 0],
    [4, -3, 0, -3],
    [5, -4, 2, -4],
    [6, -4, 4, -5],
    [8, -4, 6, -7],
    [8, -5, 8, -8],
    [24, -4, 12, -7],
    [24, -4, 15, -6],
    [10, 6, 0, 1],
    [26, 7, 0, 2, 92],
    [26, 6, 0, 2, 94],
    [26, 5, 0, 1],
    [27, 3, 0, 0],
    [27, 1, 0, 0],
    [18, 0, 0, 1],
    [4, 0, 0, 0],
  ],
  [
    [28, 0, 0, -5],
    [28, -2, 4, -7],
    [12, -3, 7, -6],
    [29, -2, 8, -3],
    [13, 0, 9, -1],
    [13, 1, 8, 2],
    [13, 2, 6, 1],
    [29, 2, 4, 0],
    [20, 1, 0, 0, 96],
    [4, 0, 0, 0],
  ],
  [
    [28, -4, 0, -5],
    [16, -4, 1, -4],
    [29, -3, 3, -3],
    [13, 2, 6, 0],
    [23, 5, 6, 3],
    [17, 6, 4, 3],
    [5, 5, 5, -3],
    [19, 4, 9, 0],
    [10, 5, 3, 3],
    [26, 5, 0, 0, 95],
    [18, 2, 0, 0],
    [31, 0, 0, 0],
  ],
  [
    [4, -3, 0, 0],
    [19, -1, 0, -4],
    [21, 4, 0, 1],
    [22, 1, 0, -6],
    [23, 3, 0, 3],
    [7, 1, 0, -6],
    [25, 3, 0, 1],
    [21, 6, 0, 3],
    [24, 1, 0, 0],
    [30, 0, 0, 3],
    [26, 4, 0, 0, 92],
    [26, 3, 0, 1],
    [27, 1, 0, 0],
    [4, 0, 0, 0],
  ],
  [
    [26, 5, 0, 1, 93],
    [26, 5, 0, 1, 95],
    [26, 4, 0, 1],
    [27, 4, 0, 0],
    [27, 3, 0, 0],
    [18, 2, 0, 1],
    [18, 1, 0, 0],
    [3, 0, 0, -2],
    [31, 0, 0, -1],
    [31, 0, 0, 0],
  ],
];
export const frameCounts = tracks.map((t) => t.length);
const contacts = [2, 3, 3, 4, 8];
function segment(t, start, end, a, b) {
  return a + (b - a) * Math.min(1, Math.max(0, (t - start) / (end - start)));
}
function cursor(p, k, u) {
  if (k < 5) {
    const { hit, span } = strikes[k],
      h = hit / span,
      i = contacts[k];
    if (p.hit) return segment(u, 0, h, 0, i - 0.001);
    if (k === 3) {
      const end = RETURN_TIME / span;
      if (p.returnPending || (u < end && !p.spinReturned))
        return segment(u, h, end, i, 8.99);
      return segment(u, end, 1, 9, 13);
    }
    return segment(u, h, 1, i, tracks[k].length - 1);
  }
  if (k === 5) return p.charging ? segment(p.charge, 0, 1.2, 0, 7) : 8 + 7 * u;
  if (k === 6) return u * 9;
  if (k === 7) {
    if (p.follow === "execute") {
      const t = p.followAge;
      return t < EXECUTE_TIME
        ? segment(t, 0, EXECUTE_TIME, 0, 3.99)
        : segment(t, EXECUTE_TIME, 0.42, 4, 11);
    }
    return p.hit
      ? segment(u, 0, strikes[p.combo].hit / strikes[p.combo].span, 0, 3.99)
      : segment(u, strikes[p.combo].hit / strikes[p.combo].span, 1, 4, 11);
  }
  if (k === 8) {
    const t = p.followAge;
    const [a, b, c, d] = AIR_BEATS;
    return t < a
      ? segment(t, 0, a, 0, 1.99)
      : t < b
        ? segment(t, a, b, 2, 3.99)
        : t < c
          ? segment(t, b, c, 4, 6.99)
          : t < d
            ? segment(t, c, d, 7, 9.99)
            : segment(t, d, AIR_DURATION, 10, 13);
  }
  return 9 * u;
}
export function sampleSword(sp, p, state) {
  const strike = state.startsWith("Attack");
  let id = -1,
    u = 0;
  if (strike) {
    id =
      p.follow === "air"
        ? 8
        : p.follow === "execute" || p.counterSwing
          ? 7
          : p.combo;
    u = 1 - p.attack / p.total;
  } else if (state === "Charge" || state === "ChargeAttack") {
    id = 5;
    u = p.charging ? 0 : 1 - p.attack / p.total;
  } else if (state === "Dash" && p.dash) {
    id = 6;
    u = 1 - p.dash / 0.165;
  } else if (state === "Aerial") {
    id = 9;
    u = 1 - p.airRaid / 0.34;
  } else if (state === "Land" && p.landTimer > 0) {
    id = 9;
    u = 1 - p.landTimer / 0.28;
  }
  if (id < 0 || id >= tracks.length) {
    sp.motion = -1;
    sp.shift = 0;
    return;
  }
  const t = tracks[id],
    f = Math.max(0, Math.min(t.length - 1, cursor(p, id, u)));
  const i = Math.floor(f),
    a = t[i],
    b = t[Math.min(i + 1, t.length - 1)],
    r = f - i;
  const pose = a[0],
    joint = sockets[pose],
    face = p.face === -1 ? -1 : 1;
  sp.motion = id;
  sp.frame = i;
  sp.sheet = pose >= 16 ? "follow" : "combat";
  sp.index = pose % 16;
  sp.base = 1;
  sp.ax = joint[0];
  sp.ay = joint[1];
  sp.shift = face * (a[1] + (b[1] - a[1]) * r);
  sp.lift = a[2] + (b[2] - a[2]) * r + (id === 8 ? p.airLift : 0);
  sp.tilt = (face * (a[3] + (b[3] - a[3]) * r) * Math.PI) / 180;
  sp.squashY = ((a[4] || 100) * (1 - r) + (b[4] || 100) * r) * 0.01;
  sp.row = "side";
  sp.face = sp.flip = face;
  sp.blink = false;
  // Project the authored hand and sword-tip sockets with the same transform as the sprite.
  const co = (Math.cos(sp.tilt) * 128) / 314,
    si = (Math.sin(sp.tilt) * 128) / 314;
  const x = (joint[2] - sp.ax) * face,
    y = (joint[3] - sp.ay) * sp.squashY;
  const tx = (joint[4] - sp.ax) * face,
    ty = (joint[5] - sp.ay) * sp.squashY;
  sp.hx = x * co - y * si;
  sp.hy = x * si + y * co;
  sp.tx = tx * co - ty * si;
  sp.ty = tx * si + ty * co;
}
// A rolling strip between socket pairs in world coordinates. One allocation per rig.
export class SteelTrace {
  constructor() {
    this.points = new Float32Array(9 * 5);
    this.reset();
  }
  reset() {
    this.count = 0;
    this.head = 0;
    this.last = null;
  }
  record(sp, p, dt) {
    if (!(sp.motion >= 0) || sp.motion === 6 || sp.motion === 9 || p.charging) {
      if (this.count) this.reset();
      return;
    }
    if (
      this.last !== sp.motion ||
      this.face !== p.face ||
      this.frame > sp.frame
    )
      this.reset();
    this.face = p.face;
    this.last = sp.motion;
    this.frame = sp.frame;
    const a = this.points;
    for (let j = 0; j < this.count; j++)
      a[((this.head - j + 9) % 9) * 5 + 4] += dt;
    const l = this.head * 5;
    const x = p.x + sp.shift + sp.tx * 1.08,
      y = p.y - sp.lift + sp.ty * 1.08;
    if (this.count && Math.hypot(a[l] - x, a[l + 1] - y) < 1) return;
    this.head = (this.head + 1) % 9;
    const i = this.head * 5;
    a[i] = x;
    a[i + 1] = y;
    a[i + 2] = p.x + sp.shift + sp.hx * 1.08;
    a[i + 3] = p.y - sp.lift + sp.hy * 1.08;
    a[i + 4] = 0;
    if (this.count < 9) this.count++;
  }
  draw(c, w, lite) {
    if (!w || this.count < 2) return;
    c.save();
    const p = this.points;
    c.globalCompositeOperation = "lighter";
    c.fillStyle = w.hue;
    c.strokeStyle = w.edge;
    for (let n = 0; n < this.count - 1; n++) {
      const a = ((this.head + 9 - n) % 9) * 5,
        b = ((this.head + 8 - n) % 9) * 5;
      const k = 1 - p[b + 4] / 0.096;
      if (k <= 0) break;
      c.globalAlpha = k * (lite ? 0.16 : 0.44);
      c.beginPath();
      c.moveTo(p[a], p[a + 1]);
      c.lineTo(p[b], p[b + 1]);
      c.lineTo(p[b + 2], p[b + 3]);
      c.lineTo(p[a + 2], p[a + 3]);
      c.fill();
      c.globalAlpha = k * (lite ? 0.34 : 0.85);
      c.lineWidth = 2.2 * k;
      c.beginPath();
      c.moveTo(p[a], p[a + 1]);
      c.lineTo(p[b], p[b + 1]);
      c.stroke();
    }
    c.restore();
  }
}

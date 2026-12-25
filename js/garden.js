import { glint } from "./actors.js";

// Fixed world anchors, independent of camera, quest flags and save data.
// Two wing halves pivot in perspective, turn edge-on, then catch the light.
const flights = [
  [
    [486, 576],
    [602, 673],
    [922, 332],
    [1096, 588],
    [773, 723],
    [892, 564],
  ],
  [
    [256, 425],
    [450, 644],
    [658, 322],
    [853, 445],
    [645, 763],
    [1193, 528],
  ],
  [],
  [
    [346, 385],
    [238, 586],
    [596, 296],
  ],
];
let wing, petals;
export function bakeGarden() {
  if (wing) return;
  wing = new Path2D(
    "M0 1C4-10 16-14 19-12Q19-1 11 1C21 4 12 16 7 10Q4 12 0 1Z",
  );
  petals = new Path2D("M-6 -1Q-5-3-1-3Q3-3 6-1L4 0L6 1Q3 3 0 3Q-4 3-6-1Z");
}

function butterfly(c, x, y, t, blue) {
  const s = Math.sin(t * 14.6),
    v = Math.sin(t * 1.11);
  c.save();
  c.translate(x, y - 5 * v);
  c.rotate(Math.sin(t * 0.68) * 1.53);
  c.scale(0.71, 0.71);
  c.lineWidth = 1;
  for (let side = -1; side < 2; side += 2) {
    c.save();
    const open = 0.16 + 0.83 * (1 + Math.cos(s * 1.36 + 1.03)) * 0.5;
    c.transform(side * open, -0.09 * s, 0.04 * side, 0.91, 0, 0);
    c.fillStyle = blue ? "#72fff4" : "#fde0ff";
    c.strokeStyle = blue ? "#528aff" : "#965ebe";
    c.fill(wing);
    c.stroke(wing);
    c.fillStyle = blue ? "#4470d3" : "#ca87df";
    c.beginPath();
    c.moveTo(1, 2);
    c.quadraticCurveTo(4, -6, 15, -10);
    c.quadraticCurveTo(13, -2, 1, 2);
    c.fill();
    c.fillStyle = "#fffabc";
    c.beginPath();
    c.arc(11, -5, 2, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.strokeStyle = "#6f4775";
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(0, -3);
  c.lineTo(0, 5);
  c.stroke();
  c.restore();
}
const tau = 2 * Math.PI;
export function garden(view, z, t) {
  if (!wing || view.vfx.lite || !view.preset.weather) return;
  const c = view.c;
  c.save();
  const row = flights[z];
  for (let i = 0; row && i < row.length; i++) {
    const a = t + i * 9.37;
    const x = row[i][0] + 54 * Math.sin(a * 0.79) + 17 * Math.cos(a * 1.55);
    const y = row[i][1] + 39 * Math.cos(a * 1.19) + 6 * Math.sin(a * 2.3);
    if (view.inView(x, y, 40)) butterfly(c, x, y, a, z === 1);
  }
  if (z === 0) {
    // Sunlight chases the brass seams of the plaza's eight-pointed star.
    for (let i = 0; i < 8; i++) {
      const u = (i * 0.375 + t * 0.184) % 1;
      if (u > 0.28) continue;
      const k = u / 0.28,
        a = (i * Math.PI) / 4;
      const radius = (0.18 + 0.82 * k) * (i % 2 ? 0.71 : 1);
      glint(
        c,
        758 + 213 * radius * Math.cos(a),
        470 + 166 * radius * Math.sin(a),
        15 * Math.sin(k * Math.PI),
        a,
        0.28,
      );
    }
  } else if (z === 1 || z === 2) {
    const x = z === 1 ? 790 : 766,
      y = z === 1 ? 159 : 112;
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 3; i++) {
      const k = (i / 3 + 0.32 * t) % 1;
      c.globalAlpha = 0.59 * Math.sin(k * Math.PI);
      c.strokeStyle = z === 1 ? "#59eafa" : "#ffc766";
      c.lineWidth = 1.55 * (1 - k) + 0.45;
      c.beginPath();
      c.ellipse(x, y + 39, 38 + 56 * k, 8 + 14 * k, 0, 0, tau);
      c.stroke();
      glint(
        c,
        x + Math.cos(t * 1.3 + i * 2) * 57,
        y + 30 - 92 * k,
        9,
        t * 0.83,
      );
    }
  } else if (z === 3) {
    // The tide follows the sandy coves, with interrupted foam below the pier.
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.26 + i * 0.25) % 1;
      c.globalAlpha = Math.sin(k * Math.PI) * 0.46;
      c.strokeStyle = "#e1ffff";
      c.lineWidth = 0.8 + 2 * (1 - k);
      const d = 24 * (1 - k) + 5 * Math.sin(t * 1.84 + i);
      c.beginPath();
      c.moveTo(362 + d, 974);
      c.quadraticCurveTo(490 + d, 845, 636 + d, 783);
      c.quadraticCurveTo(850 + d, 700, 844 + d, 627);
      c.moveTo(906 + d, 398);
      c.quadraticCurveTo(946 + d, 312, 1094 + d, 261);
      c.stroke();
    }
  }
  c.restore();
}
export function windPetal(c, x, y, t, i) {
  if (!petals) return;
  const a = i * 3.6 + t * 1.55;
  c.save();
  c.translate(x + 14 * Math.sin(a), y + 6 * Math.sin(0.72 * a));
  c.rotate(a * 0.8);
  c.scale(1, 0.16 + 0.84 * Math.abs(Math.cos(a * 1.24)));
  c.fillStyle = i % 2 ? "#ffbee6" : "#daa7ff";
  c.fill(petals);
  c.lineWidth = 0.75;
  c.strokeStyle = "#fff4f7";
  c.stroke(petals);
  c.restore();
}

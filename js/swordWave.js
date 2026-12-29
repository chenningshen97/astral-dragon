// Sword qi flies independently of the equipped weapon. Local +X points
// along the shot. The cutting face sits ~20 units ahead of its centre.
import { SWORD_WAVE_LIFE, SWORD_WAVE_SPEED } from "./combat.js";
import { styles } from "./gear.js";
import { WEAPON_VISUAL_SPECS } from "./swordMotion.js";

const atlas = new Map();

function gradient(c, x, y, x2, y2, ...stops) {
  const g = c.createLinearGradient(x, y, x2, y2);
  for (let i = 0; i < stops.length; i += 2)
    g.addColorStop(stops[i], stops[i + 1]);
  return g;
}

// Starfrost: a transparent crystal split along its growth planes. Paint
// opposing facets separately so the light catches only the leading face.
function frost(p, g) {
  const ice = g(-55, -37, 2, 8, 0, "#59ecff2b", 0.32, "#9cf4ffb0", 0.49, "#387ffa", 0.75, "#1347cc", 1, "#6dfaff");
  const edge = g(-51, 0, 19, 0, 0, "#b1a1ff8f", 0.45, "#71fbff", 0.8, "#ffffff", 1, "#b9ffff");
  p(ice, "M-58 -53 L-11 -33 L10 -12 L-13 -21 L-32 -27 Z M-52 52 L-24 20 L-5 16 L4 26 Z");
  p("#1928a9b5", "M-58 -53 L-11 -33 L-27 -35 Z M-52 52 L-6 21 L-18 34 Z");
  p("#84ffffb0", "M-58 -53 L-26 -36 L-32 -27 Z M-52 52 L-23 22 L-25 30 Z");
  p("#596effb5", "M-75 -25 L-46 -23 L-9 -4 L-39 -9 Z M-61 33 L-31 14 L-6 13 Z");
  p(edge, "M-75 -25 L-41 -19 L-17 -9 L-44 -15 Z M-61 33 L-32 16 L-23 16 Z M-40 41 L-4 24 L-24 37 Z");
  p(ice, "M-46 -48 L-11 -34 L17 -10 L22 0 L1 26 L-32 43 L-8 20 L-18 19 L-3 8 L-3 -8 L-23 -24 L-13 -22 Z");
  p("#242685d9", "M-10 -33 L6 -12 L19 -6 Z M18 0 L0 25 L-8 20 Z M-31 42 L-5 17 L-3 24 Z");
  p("#6bcbff", "M-46 -48 L-10 -33 L6 -12 L-15 -29 Z M-6 22 L12 3 L5 17 Z");
  p(edge, "M-48 -49 L-9 -34 L18 -11 L23 0 L16 -7 L-10 -32 Z M23 0 L2 27 L-40 47 L0 24 Z", 10);
  p("#fff", "M-11 -33 L16 -9 L7 -14 Z M0 25 L22 0 L8 18 Z");
  p(g(-73, 0, 26, 0, 0, "#458fff00", 0.6, "#3443b3", 0.88, "#11cdff", 1, "#ddffff"),
    "M-81 1 L0 -10 L26 0 L-1 10 Z");
  p("#15168abf", "M-65 1 L25 0 L0 9 Z");
  p(edge, "M-68 1 L0 -10 L-11 -6 Z M-59 2 L-2 6 L26 0 L0 10 Z M0 -10 L26 0 L14 -2 Z");
  p("#a5ffff", "M-39 0 L1 -6 L14 0 L0 4 Z", 12);
  p("#ffffff", "M-56 0 L-2 -1 L1 -7 L5 -1 L33 0 L5 1 L1 7 L-2 1 Z");
}

// Two folded, silk-like vanes with a clapper in the hollow. The hairline
// inlay changes from rose to champagne at the turn of the fold.
function bell(p, g) {
  const silk = g(-52, -20, 18, 0, 0, "#8bffeb00", 0.22, "#8effdd93", 0.4, "#038fbcb0", 0.77, "#046d82", 1, "#5bfff0");
  const gold = g(0, -46, 1, 48, 0, "#ffb7d9ab", 0.32, "#ffd589", 0.56, "#fffeda", 0.81, "#ffb092", 1, "#fdddebb3");
  const celadon = g(-49, 0, 17, 0, 0, "#ffcdf677", 0.38, "#74ffdf", 0.84, "#9effff", 1, "#ffffff");
  p(silk, "M-74 -45 C-45 -56 1 -26 1 -11 Q-7 -18 -20 -21 Q-34 -24 -48 -36 Q-56 -44 -74 -45 M-73 28 Q-45 22 -25 26 Q-9 28 8 6 C-9 44 -49 22 -73 28");
  p(gold, "M-61 -41 Q-25 -39 -9 -18 Q-27 -36 -61 -41 M-59 26 Q-16 36 -5 20 Q-15 37 -59 26");
  p(silk, "M-53 -54 C-27 -38 -3 -55 17 -15 Q29 5 10 22 C-7 37 -29 57 -62 49 Q-16 46 -3 25 C-20 33 -36 42 -56 34 Q-32 37 -14 18 C5 6 9 -4 -8 -21 Q-16 -28 -31 -29 Q-22 -30 -16 -29 Q-44 -37 -53 -54");
  p("#005074d9", "M-47 -48 Q0 -40 13 -14 C-7 -36 -24 -28 -47 -48 M-40 49 Q-4 40 10 15 L1 29 Z");
  p("#31ffc8b9", "M-41 -44 C-22 -40 5 -44 18 -7 Q0 -35 -14 -35 Z M-38 37 C-19 35 5 18 9 3 Q6 17 -13 29 Q-28 37 -38 37");
  p(celadon, "M-53 -54 C-32 -37 -3 -56 17 -15 Q33 12 -9 37 Q-32 54 -62 49 C-11 49 22 6 13 -12 C-4 -49 -33 -32 -53 -54", 10);
  p("#fff", "M-8 -39 C16 -30 31 -4 11 18 Q26 -11 -8 -39");
  p(gold, "M-30 -49 C17 -47 46 -2 15 23 Q-9 45 -31 47 C28 33 52 -30 -30 -49 M-55 -36 C14 -28 5 27 -59 33 C1 23 11 -25 -55 -36", 6);
  p("#ffc1d7", "M-56 34 C-5 26 0 -22 -46 -30 C-8 -20 -5 20 -56 34 M-49 49 Q-9 42 -6 22 Q-4 42 -49 49");
  p(gold, "M-24 0 Q-13 -2 -11 -13 Q-7 -2 9 0 Q-8 2 -11 13 Q-14 2 -24 0", 12);
  p("#ff859a", "M-18 0 Q-12 -1 -11 -7 Q-10 -1 -4 0 L-11 6 Z");
  p("#fff", "M-45 0 L-13 -1 L-11 -5 L-9 -1 L11 -1 L17 -6 L18 -1 L31 0 L18 1 L17 7 L12 1 L-9 1 L-11 5 L-13 1 Z");
}

// Moonfire: swept horns, eyebrow, upper and lower jaw. Leave the mouth
// open so the backdrop separates the jaws and travelling breath.
function flame(p, g) {
  const fire = g(-82, -4, 16, 0, 0, "#9003591a", 0.22, "#bc0ac896", 0.51, "#8f176b", 0.75, "#fc3250", 1, "#ffd963");
  const ember = g(-65, -8, 18, -8, 0, "#ff70ea5d", 0.4, "#ff4190", 0.7, "#ff9839", 1, "#fff395");
  const hot = g(-69, -7, 15, 0, 0, "#ffc69755", 0.45, "#ffb75b", 0.9, "#fffbb6", 1, "#ffffff");
  p(fire, "M-85 -34 C-62 -9 -51 -35 -37 -21 Q-54 -44 -69 -52 C-28 -42 -32 -24 -17 -25 Q-24 -41 -19 -47 Q-13 -26 1 -21 L8 -13 L-19 3 C-40 11 -43 -12 -67 -8 Q-59 -11 -53 -10 Q-82 -19 -85 -34 M-80 50 C-55 33 -44 54 -34 24 Q-53 34 -73 17 Q-48 24 -28 9 Q-47 -6 -60 6 Q-45 -19 -23 -9 L2 18 Q-11 42 -30 49 Q-21 43 -19 36 C-42 54 -60 39 -80 50");
  p(ember, "M-68 -51 C-20 -43 -37 -18 -9 -23 Q-24 -11 -39 -30 Q-49 -43 -68 -51 M-76 -24 C-56 -19 -38 -29 -26 -6 Q-40 -20 -58 -18 Z M-55 23 C-34 23 -24 -3 -17 5 Q-29 19 -55 23 M-66 44 Q-31 44 -24 20 L-26 30 L-6 20 C-28 51 -37 39 -66 44");
  p(g(-11, 3, 19, 5, 0, "#580640", 0.56, "#8a154dad", 1, "#c8365200"),
    "M-14 -8 L20 -5 L11 3 L18 4 L1 6 L14 14 L-9 15 Z");
  p("#820743", "M-49 -29 L-14 -20 L-7 -28 L-4 -19 L10 -10 L20 -12 L18 -1 L9 4 L10 0 L-9 -1 L-3 9 L11 14 L6 21 L-15 19 L-10 24 L-31 11 L-18 11 L-36 0 L-23 -6 Z");
  p(fire, "M-46 -17 L-25 -12 Q-40 -31 -51 -34 Q-28 -30 -19 -19 L-15 -21 L-6 -19 Q4 -7 12 -10 L19 -12 L19 -4 L14 0 Q-19 -7 -6 9 Q6 16 11 12 Q9 28 -7 20 Q-17 16 -25 15 L-17 11 L-41 2 L-29 1 Z");
  p(hot, "M-67 -52 C-29 -37 -28 -20 -10 -19 C-33 -14 -36 -39 -67 -52 M-20 -49 Q-18 -35 -6 -29 Q-1 -26 1 -18 Q-16 -21 -20 -49", 9);
  p(ember, "M-54 -29 Q-37 -25 -18 -9 L-5 -8 Q-32 -8 -54 -29 M-54 -14 L-28 -11 L-16 3 Q-35 -12 -54 -14 M-39 0 Q-24 0 -12 11 Q-31 2 -39 0 M-8 14 Q-19 28 -34 33 Q-25 30 -22 21 L-31 22 Z");
  p(hot, "M-34 -27 Q-18 -17 -8 -18 L-12 -23 Q-2 -21 2 -12 L11 -10 Q17 -10 20 -15 Q23 -4 15 0 L11 5 L12 -1 L8 -2 L5 2 L5 -2 Q-15 -6 -8 5 Q-17 -6 14 -4 L18 -10 L13 -7 L2 -9 Q-2 -15 -12 -14 Z M-16 3 Q-7 16 2 13 L2 10 L6 14 Q11 14 13 9 Q12 24 -6 22 Q-14 20 -23 25 Q-16 17 -7 19 Q5 21 8 16 Q-10 19 -16 3", 9);
  p("#5e1254", "M-19 -15 L-2 -11 Q-8 -4 -19 -15 M10 -7 L15 -8 L13 -6 Z");
  p("#fffec0", "M-16 -13 L-4 -11 Q-9 -6 -16 -13", 12);
  p("#ffffff", "M-28 -14 L-9 -11 L-7 -14 L-6 -10 L1 -8 L-8 -9 L-11 -6 L-11 -10 Z M17 -11 L21 -15 L20 -9 L29 -10 L20 -8 L16 -2 L17 -8 L13 -9 Z");
  p(hot, "M4 -7 C-16 -2 -36 9 -64 -3 C-40 11 -13 -1 4 -7 M-44 55 C-22 52 -2 36 10 17 Q-4 46 -44 55 M-34 -48 C-11 -51 11 -37 17 -18 Q7 -44 -34 -48");
}

function night(p, g) {
  const sky = g(-56, -12, 20, 0, 0, "#4428dc15", 0.27, "#24219ab9", 0.62, "#0c114a", 0.86, "#473dce", 1, "#83eaff");
  const silver = g(-54, -30, 18, 3, 0, "#7765ffaa", 0.44, "#97ddff", 0.73, "#dfdeff", 1, "#ffffff");
  const violet = g(0, -48, 0, 48, 0, "#6963ff", 0.44, "#9d64ff", 0.75, "#524df7", 1, "#47f6ff");
  p(sky, "M-82 -24 L-28 -23 L-41 -52 L4 -30 L18 -6 L23 0 L11 20 L-10 42 L-49 54 L-29 29 L-76 31 L-25 11 L-14 0 L-38 -12 Z");
  p(violet, "M-41 -52 L1 -28 L14 -5 L-8 -28 Z M-41 49 L-4 24 L16 5 L-9 39 Z M-55 -21 L-24 -17 L-10 -10 Z");
  p("#161452", "M-41 -52 L-7 -24 L-11 -15 Z M-48 54 L-4 25 L-11 38 Z");
  p(silver, "M-42 -53 L3 -31 L18 -6 L1 -29 Z M-51 55 L-9 40 L21 3 L-8 37 L-10 33 L-12 39 Z M-27 -31 L-11 -15 L-18 -17 Z M-65 27 L-19 13 L-27 18 Z", 10);
  p(violet, "M-27 24 A31 31 0 1 0 -29 -25 A29 29 0 1 1 -27 24", 14);
  p(silver, "M-8 -32 Q18 -24 19 0 Q17 27 -15 31 Q14 25 17 0 Q16 -20 -8 -32 M-29 25 Q-48 13 -40 -15 Q-45 9 -29 25");
  p("#171343", "M-41 0 L-4 -21 L21 0 L-4 21 Z");
  p("#8557f9", "M-41 0 L-4 -21 L19 0 L-5 -17 Z M19 0 L-4 21 L-11 17 L-4 18 Z");
  p(silver, "M-5 -16 L2 -6 L20 -1 L-1 -3 Z M-33 0 L-9 3 L-5 17 L-12 6 Z M-26 -18 L-12 -29 L-13 -25 Z");
  p("#7ac3ff", "M-72 0 L-15 -3 L-5 -17 L1 -4 L28 0 L1 4 L-5 17 L-11 3 Z", 14);
  p("#fff", "M-63 0 L-10 -1 L-5 -12 L-2 -1 L32 0 L-2 1 L-5 12 L-9 1 Z");
  p(silver, "M-19 -3 L-32 -10 L-30 -6 L-46 -13 L-57 -11 L-71 -19 L-57 -12 L-46 -15 L-33 -9 L-35 -13 Z M-38 30 L-14 12 L-20 21 L3 7 L-25 26 L-20 19 Z");
}

const profiles = {
  frost: [frost, "#084cd7", "#32caff", "#b4faff", "#8873ff", "M-7 0 L2 -2 L6 0 L0 1.5 Z"],
  bell: [bell, "#005387", "#2ef8cf", "#9ffeff", "#ffb6db", "M-6 0 Q-1 -5 5 -2 L4 0 L6 1 Q0 5 -6 0"],
  flame: [flame, "#81138c", "#ff4341", "#ffdf91", "#fe6ab8", "M-10 0 Q0 -1 4 -2 Q3 2 -10 0"],
  night: [night, "#23167d", "#8161ff", "#8df5ff", "#bb99ff", "M-5 0 Q0 -1 0 -6 Q0 -1 5 0 Q0 1 0 6 Q0 1 -5 0"],
};

// The four silhouettes, their baked bloom, and all colour ramps are built
// once. Each shot reuses the same atlas even after a weapon switch.
export function bakeSwordWaves() {
  for (const { id } of styles) {
    if (atlas.has(id)) continue;
    const [paint, ink, mid, light, accent, chip] = profiles[id];
    const canvas = document.createElement("canvas");
    canvas.width = 136 * 3;
    canvas.height = 128 * 3;
    const c = canvas.getContext("2d");
    c.scale(3, 3);
    c.translate(96, 64);
    const g = gradient.bind(null, c);
    c.shadowColor = mid;
    paint((color, path, blur = 0) => {
      c.shadowBlur = blur;
      c.fillStyle = color;
      c.fill(new Path2D(path));
    }, g);
    const silk = g(-145, 0, 0, 0, 0, ink + "00", 0.35, ink + "56", 0.74, mid + "be", 1, light);
    const thread = g(-145, 0, 0, 0, 0, light + "00", 0.52, light + "87", 0.91, light, 1, "#fff");
    const fringe = g(-145, 0, 0, 0, 0, accent + "00", 0.48, accent + "af", 0.98, accent);
    atlas.set(id, { id, canvas, silk, thread, fringe, light, accent, fleck: new Path2D(chip) });
  }
}

// A ribbon tapers at both ends. Motion is anchored on the blade, not
// on the screen or the previous rendered frame.
function ribbon(c, color, width, root, near, far, end, length = 143) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(10, root);
  c.bezierCurveTo(-25, near - width, -length * 0.58, far, -length, end);
  c.bezierCurveTo(-length * 0.58, far + width * 0.5, -25, near + width, 10, root);
  c.fill();
}

function wake(c, art, phase, lite, detail) {
  const { silk, thread, fringe } = art;
  const s = Math.sin(phase), t = Math.cos(phase);
  switch (art.id) {
    case "frost":
      // Refraction: long needle paths split as they leave the facets.
      ribbon(c, silk, 14, -5, -28, -23 + s * 6, -32);
      ribbon(c, silk, 12, 6, 20, 26 + t * 6, 19);
      if (lite) return;
      ribbon(c, thread, 1.8, 0, 0, t * 4, -2);
      ribbon(c, thread, 2, -4, -22, -18 + s * 6, -33);
      ribbon(c, fringe, 4, 2, 26, 34 + t * 9, 26, 129);
      if (detail > 0.85) ribbon(c, thread, 1, 6, 27, 18 + t * 9, 24, 120);
      break;
    case "bell":
      // Two strands braid past one another, with a thinner silk thread
      // riding above each curve and gold ringing against rose.
      ribbon(c, silk, 11, 0, -53 + t * 22, 42 + s * 28, -28);
      ribbon(c, silk, 9, 0, 43 - t * 14, -51 - s * 24, 25);
      if (lite) return;
      ribbon(c, thread, 2, 0, -61 + t * 22, 42 + s * 28, -28);
      ribbon(c, fringe, 3, 0, 36 - t * 14, -51 - s * 24, 25);
      ribbon(c, thread, 1, 0, 56 - t * 14, -52 - s * 24, 25);
      if (detail > 0.85) ribbon(c, fringe, 2, 0, -29, -18 + t * 15, -30, 115);
      break;
    case "flame":
      ribbon(c, silk, 18, -11, -39 - s * 16, -6 + t * 25, -44);
      ribbon(c, silk, 16, 8, 44 - t * 22, 13 + s * 27, 37);
      if (lite) return;
      ribbon(c, fringe, 11, 0, -35 * t, s * 32, t * 13);
      ribbon(c, thread, 2.8, -8, -42 - s * 16, 8 + t * 27, -42, 131);
      ribbon(c, thread, 2, 8, 44 - t * 19, 12 + s * 32, 47, 126);
      if (detail > 0.85) ribbon(c, thread, 1.5, -6, -30 * t, s * 38, t * 15);
      break;
    case "night":
      ribbon(c, silk, 18, 0, 8, -12 + s * 15, -18);
      ribbon(c, silk, 11, 0, -9, 16 - s * 13, 33);
      if (lite) return;
      ribbon(c, thread, 1.1, 2, -23, -28 + t * 11, -9);
      ribbon(c, fringe, 2.2, 0, 23, 32 - t * 8, 12);
      ribbon(c, thread, 1.5, 0, 0, 0, 0);
      if (detail > 0.85) ribbon(c, thread, 1, -1, 44, 24 + t * 11, 34, 110);
  }
}

function glint(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - r * 1.6, y);
  c.lineTo(x - r * 0.2, y - r * 0.17);
  c.lineTo(x, y - r);
  c.lineTo(x + r * 0.2, y - r * 0.17);
  c.lineTo(x + r * 1.6, y);
  c.lineTo(x + r * 0.2, y + r * 0.17);
  c.lineTo(x, y + r);
  c.lineTo(x - r * 0.2, y + r * 0.17);
  c.fill();
}

function shimmer(c, art, phase) {
  const s = Math.sin(phase);
  switch (art.id) {
    case "frost":
      glint(c, 20 - Math.abs(s) * 22, s * 24, 3.4, art.light);
      glint(c, -18 + 18 * s, 0, 2.8, "#fff");
      break;
    case "bell": {
      const x = -11 - 8 * Math.cos(phase), r = 25 + 5 * s;
      c.fillStyle = art.accent;
      c.beginPath();
      c.moveTo(x, -r);
      c.bezierCurveTo(x + 29, -r * 0.35, x + 25, r * 0.65, x - 6, r);
      c.bezierCurveTo(x + 22, r * 0.65, x + 26, -r * 0.35, x, -r);
      c.fill();
      glint(c, -11, 0, 5 + 2 * s, "#fff9c2");
      break;
    }
    case "flame":
      // A filament unrolls from the muzzle, keeping the eye readable.
      ribbon(c, art.thread, 1.9, -9, 9 + s * 14, -27, -4 + s * 18, 107);
      glint(c, -8, -10, 4 + s, "#ffcc66");
      break;
    case "night": {
      const x = Math.cos(phase) * 30;
      glint(c, -11 + x, 30 * s, 4.7, art.light);
      glint(c, -11 - x, -30 * s, 2.9, art.accent);
      break;
    }
  }
}

export function drawSwordWave(v, b) {
  const art = atlas.get(b.waveStyle?.id) || atlas.get("frost");
  if (!art || b.life <= 0) return;
  const c = v.c,
    detail = v.vfx.detail,
    lite = v.vfx.lite || detail < 0.45;
  const age = Math.max(0, SWORD_WAVE_LIFE - b.life);
  const rank = b.waveRank ?? 0,
    beat = b.waveBeat ?? 2;
  const open = 1 - Math.pow(1 - Math.min(1, age / 0.14), 3);
  // Let the silk peel away first, then let the point collapse into sparks.
  // Distances come from simulation age, never frame history.
  const tail = Math.min(1,b.life/.176);
  const edge = Math.min(1,b.life/.115);
  const fade = edge*edge*(3-2*edge);
  const stretch = Math.min(1, (age * SWORD_WAVE_SPEED) / 143);
  const alpha = c.globalAlpha * fade * (0.46 + 0.54 * open);
  const phase = age * 13 + beat * 1.7;
  const shed = 1-tail;
  const size = (0.78 + 0.17 * open + 0.03 * rank) * (0.85 + 0.15 * fade);
  const angle = b.waveAngle ?? Math.atan2(b.vy, b.vx);
  // Alternate the cutting plane on backstrokes, but never turn the
  // dragon upside down when shooting left.
  const flip = art.id === "flame" ? Math.cos(angle) < 0 : beat === 3;
  c.save();
  c.translate(b.x, b.y - 38 - 14 * (1 - stretch));
  c.rotate(angle);
  c.scale(size, (flip ? -1 : 1) * size * (0.56 + 0.44 * open));
  if (stretch > 0) {
    c.save();
    c.scale(stretch*(1+.19*open+.18*shed),1+.16*shed);
    if(!lite){
      c.globalAlpha=alpha*(.19+.084*Math.cos(phase))*tail;
      ribbon(c,art.silk,21,-2,-27,Math.sin(phase*.73)*46,-34,151);
      ribbon(c,art.fringe,18,2,22,Math.cos(phase*.8)*35,24,158);
      c.globalAlpha=alpha*.64*tail;
      ribbon(c,art.thread,1.45,2,-23,Math.cos(phase-.9)*20,-21,160);
    }
    c.globalAlpha = alpha * tail * (lite ? .42 : .75);
    wake(c, art, phase, lite, detail);
    c.restore();
  }
  if(!lite){
    // A narrow rim crosses the back edge rather than bleaching the face.
    c.globalAlpha=alpha*.22*stretch*tail;
    const rim=6+3*Math.sin(phase*.73)+shed*12;
    c.drawImage(art.canvas,-96-rim,-62,135,124);
  }
  c.globalAlpha = alpha;
  c.drawImage(art.canvas, -96, -64 + shed*7, 136, 128 - shed*14);
  if (!lite) {
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = alpha * .31;
    v.localGlow(3, -2, 32, WEAPON_VISUAL_SPECS[art.id].glow);
    c.globalAlpha = alpha * 0.78;
    shimmer(c, art, phase);
    // Closed-form offsets keep each chip moving continuously without
    // particle objects, per-shot state, or frame-rate dependent emission.
    const count = Math.round(detail * (5 + rank));
    for (let i = 0; i < count; i++) {
      const u = (age * 2.65 + i * 0.618034) % 1;
      const side = i % 2 === 0 ? 1 : -1;
      const x = -(23 + u * 143) * stretch+12*shed;
      const py = side * (9 + ((i * 23) % 32) + u * 7 + shed * 22) + 5 * Math.sin(phase + i);
      const strength = Math.sin(Math.PI * u) * stretch;
      c.globalAlpha = Math.min(1,alpha + shed * edge * .6) * strength;
      if (i % 2 === 0) {
        c.save();
        c.translate(x, py);
        c.rotate((art.id === "bell" ? 1.6 : 0.36) * Math.sin(phase + i));
        c.scale(strength, strength);
        c.globalCompositeOperation = "source-over";
        c.fillStyle = i % 4 ? art.light : art.accent;
        c.fill(art.fleck);
        c.restore();
      } else {
        glint(c, x, py, (i % 3 ? 1.6 : 2.8) * strength, art.light);
      }
    }
  }
  c.restore();
}

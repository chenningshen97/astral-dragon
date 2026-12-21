// The sw_wave projectile is independent of the hand-held sword trail.
// Local +X is the direction of travel. The blade meets the air at x=20.
import { SWORD_WAVE_LIFE, SWORD_WAVE_SPEED } from "./combat.js";
import { styles } from "./gear.js";
import { WEAPON_VISUAL_SPECS } from "./swordMotion.js";

const palettes = {
  // enamel, middle tint, bevel, wake accent
  frost: ["#172390", "#0079ff", "#7cfbff", "#b4d2ff"],
  bell: ["#104374", "#00c6ae", "#88fff1", "#ffbce3"],
  flame: ["#771290", "#ff3151", "#ffcf45", "#ff89e7"],
  night: ["#140936", "#5233eb", "#aeacff", "#75eaff"],
};
const atlas = new Map();

function gradient(c, x, y, x2, y2, ...stops) {
  const g = c.createLinearGradient(x, y, x2, y2);
  for (let i = 0; i < stops.length; i += 2)
    g.addColorStop(stops[i], stops[i + 1]);
  return g;
}

// Bake the bevels, transparent cuts and edge bloom at 3x. The moving silk
// behind this profile and the glints on it are driven by flight time below.
export function bakeSwordWaves() {
  for (const { id } of styles) {
    if (atlas.has(id)) continue;
    const [ink, mid, light, accent] = palettes[id];
    const canvas = document.createElement("canvas");
    canvas.width = 112 * 3;
    canvas.height = 128 * 3;
    const c = canvas.getContext("2d");
    c.scale(3, 3);
    c.translate(72, 64);
    const paint = (color, path) => {
      c.fillStyle = color;
      c.fill(new Path2D(path));
    };
    const body = gradient(
      c,
      -34,
      -6,
      19,
      2,
      0,
      accent + "55",
      0.44,
      ink + "e0",
      0.72,
      mid,
      0.94,
      light,
      1,
      "#ffffff",
    );
    const rim = gradient(
      c,
      0,
      -56,
      0,
      56,
      0,
      accent,
      0.25,
      light,
      0.44,
      "#ffffff",
      0.6,
      "#ffffff",
      0.87,
      light,
      1,
      accent,
    );
    const shadow = gradient(
      c,
      -50,
      0,
      14,
      0,
      0,
      ink + "00",
      0.8,
      ink + "a0",
      1,
      mid,
    );
    // Negative spaces between the three edges leave the background visible.
    paint(
      shadow,
      "M-62 -56 C-20 -53 20 -27 21 0 Q16 38 -56 56 C-15 38 -5 14 -28 9 L-10 5 Q14 -21 -62 -56",
    );
    paint(
      body,
      "M-59 -55 C-21 -50 19 -23 20 0 C20 22 -19 49 -52 55 Q-16 40 -5 17 L-17 22 Q-4 12 -4 3 L-22 0 L-5 -4 Q-10 -31 -59 -55",
    );
    paint(mid, "M-46 -49 Q-4 -30 10 -4 L-2 -12 L-1 -8 Q-11 -31 -46 -49");
    paint(light + "b5", "M-45 52 Q8 26 13 2 L8 21 L6 18 Q-7 39 -45 52");
    paint(accent, "M-52 -53 Q-5 -35 15 -9 L0 -21 L-3 -21 Q-20 -40 -52 -53");
    paint(ink + "c0", "M-24 36 Q-4 19 1 8 L-2 22 L-5 20 Z");
    // Identification at combat scale: ice planes, bell strings, tongues
    // of fire, or a fork of lightning against the dark inner face.
    if (id === "frost") {
      paint(
        rim,
        "M-40 0 L5 -3 L13 0 L6 3 Z M-27 -27 L-8 -15 L-2 -5 L-14 -14 Z",
      );
      paint(shadow, "M-40 0 L6 3 L13 0 Z M-27 -27 L-8 -15 L-2 -5 Z");
      paint(light, "M-27 30 L-6 11 L-11 21 Z M-25 17 L-11 12 L-16 16 Z");
    } else if (id === "bell") {
      paint(
        accent,
        "M-61 38 Q31 11 -39 -37 Q37 10 -61 38 M-39 -31 Q10 9 -31 23 Q7 8 -39 -31",
      );
      paint(
        rim,
        "M-58 -33 Q-5 -18 -20 3 Q-9 -16 -58 -33 M0 7 Q-13 24 -50 26 Q-14 27 0 7",
      );
    } else if (id === "flame") {
      paint(
        body,
        "M-66 -36 C-48 -19 -35 -43 -19 -24 L-20 -29 Q-4 -23 4 -4 Q-13 -12 -13 -4 C-26 -37 -49 -11 -66 -36 M-64 48 Q-32 44 -33 31 Q-29 34 -25 30 L-26 28 Q-28 13 5 4 L-4 20 Q-25 25 -21 35 Q-37 49 -64 48",
      );
      paint(
        rim,
        "M-43 -29 Q-25 -34 -13 -14 Q-25 -27 -43 -29 M-42 43 Q-24 38 -23 24 L-20 27 Q-18 20 -3 13 Q-15 22 -18 33 L-21 31 Q-24 39 -42 43",
      );
    } else {
      paint(
        accent,
        "M-65 4 L-41 -5 L-43 0 L-21 -9 L-18 -5 L11 -10 L-19 -2 L-22 -6 L-47 4 L-44 -3 Z M-45 40 L-20 23 L-20 19 L2 13 L-17 21 L-17 24 Z",
      );
      paint(rim, "M-51 -32 L-24 -21 L-26 -18 L1 -10 L-30 -16 L-27 -20 Z");
    }
    c.shadowBlur = 13;
    c.shadowColor = mid;
    paint(
      rim,
      "M-59 -55 C-21 -50 19 -23 20 0 C20 22 -19 49 -52 55 C-17 45 15 18 15 0 C15 -19 -19 -47 -59 -55",
    );
    c.shadowBlur = 0;
    paint(
      "#ffffff",
      "M-39 -49 Q11 -30 19 0 Q14 26 -32 48 Q8 26 16 0 Q11 -26 -39 -49",
    );
    paint(
      rim,
      "M-24 -48 Q36 -18 20 12 Q32 -17 -24 -48 M15 18 Q7 36 -33 54 Q5 34 15 18",
    );
    paint(accent, "M-39 41 Q-16 26 -10 6 Q-13 24 -39 41");
    paint("#ffffff", "M-19 0 L9 -1 L14 -6 L13 -1 L32 0 L13 1 L14 6 L9 1 Z");
    // Reusable user-space gradients follow the wake's transform on the main canvas.
    const silk = gradient(
      c,
      -140,
      0,
      10,
      0,
      0,
      ink + "00",
      0.45,
      ink + "28",
      0.78,
      mid + "ae",
      1,
      light,
    );
    const thread = gradient(
      c,
      -140,
      0,
      10,
      0,
      0,
      accent + "00",
      0.52,
      accent + "90",
      0.89,
      light,
      1,
      "#ffffff",
    );
    const fleck = new Path2D(
      id === "frost"
        ? "M-7 0 L0 -2 L6 0 L0 2 Z"
        : id === "bell"
          ? "M-6 0 Q-1 -5 5 -2 L4 0 L6 1 Q0 5 -6 0"
          : id === "flame"
            ? "M-10 0 Q0 -1 4 -2 Q3 3 -10 0"
            : "M-7 0 Q0 -1 0 -6 Q0 -1 7 0 Q0 1 0 6 Q0 1 -7 0",
    );
    atlas.set(id, { canvas, silk, thread, light, accent, fleck });
  }
}

function ribbon(c, length, y, bend, width, tint) {
  c.fillStyle = tint;
  c.beginPath();
  c.moveTo(9, 0);
  c.bezierCurveTo(-22, y + bend - width, -length * 0.58, y - bend, -length, y);
  c.bezierCurveTo(
    -length * 0.62,
    y - bend + width * 0.25,
    -24,
    y + bend + width,
    9,
    0,
  );
  c.fill();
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

export function drawSwordWave(v, b) {
  const id = b.waveStyle?.id ?? "frost";
  const art = atlas.get(id) || atlas.get("frost");
  if (!art || b.life <= 0) return;
  const c = v.c,
    detail = v.vfx.detail,
    lite = detail < 0.45;
  const age = Math.max(0, SWORD_WAVE_LIFE - b.life);
  const rank = b.waveRank ?? 0,
    beat = b.waveBeat ?? 2;
  const open = 1 - Math.pow(1 - Math.min(1, age / 0.14), 3);
  const fade = Math.min(1, b.life / 0.115);
  const stretch = Math.min(1, (age * SWORD_WAVE_SPEED) / 143);
  const alpha = c.globalAlpha * fade * (0.46 + 0.54 * open);
  const phase = age * 15 + beat * 1.7;
  const size = (0.78 + 0.17 * open + 0.03 * rank) * (0.85 + 0.15 * fade);
  c.save();
  c.translate(b.x, b.y - 38 - 14 * (1 - stretch));
  c.rotate(b.waveAngle ?? Math.atan2(b.vy, b.vx));
  c.scale(
    size * (id === "bell" ? 0.82 : 1),
    (beat === 3 ? -1 : 1) * size * (0.56 + 0.44 * open),
  );
  if (stretch > 0) {
    c.save();
    c.scale(stretch, 1);
    const flex = lite ? 0 : (id === "flame" ? 22 : 14) * Math.sin(phase);
    const width = id === "bell" ? 8 : id === "flame" ? 18 : 13;
    c.globalAlpha = alpha * (lite ? 0.5 : 0.83);
    ribbon(c, 145, -19, flex, width, art.silk);
    ribbon(c, 112, 26, -flex, width * 0.76, art.silk);
    if (!lite) {
      ribbon(c, 141, -19, flex - 12, 1.6, art.thread);
      ribbon(c, 122, 26, 9 - flex, 1.3, art.thread);
      ribbon(c, 107, 2, -flex * 1.35, 3.4, art.thread);
      if (detail >= 0.9) ribbon(c, 138, -4, flex * 1.9, 0.9, art.thread);
    }
    c.restore();
  }
  c.globalAlpha = alpha;
  c.drawImage(art.canvas, -72, -64, 112, 128);
  if (!lite) {
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = alpha * 0.68;
    v.localGlow(4, 0, 45, WEAPON_VISUAL_SPECS[id]?.glow || "#67efff80");
    const y = 23 * Math.sin(phase * 0.58);
    glint(c, 18 - y * y * 0.021, y, 4 + 1.6 * Math.cos(phase), art.light);
    // Closed-form positions: independent of frame rate, no particle allocations.
    const count = Math.round(detail * (8 + 1.6 * rank));
    for (let i = 0; i < count; i++) {
      const u = (age * 2.65 + i * 0.618034) % 1;
      const side = i % 2 === 0 ? 1 : -1;
      const x = -(26 + u * 119) * stretch;
      const py =
        side * (11 + ((i * 23) % 35) + u * 6) + 5 * Math.sin(phase + i);
      const strength = Math.sin(Math.PI * u) * stretch;
      c.globalAlpha = alpha * strength;
      if (i % 3 === 0) {
        c.save();
        c.translate(x, py);
        c.rotate((id === "bell" ? 1.6 : 0.36) * Math.sin(phase + i));
        c.scale(strength, strength);
        c.globalCompositeOperation = "source-over";
        c.fillStyle = i % 2 ? art.light : art.accent;
        c.fill(art.fleck);
        c.restore();
      } else {
        glint(c, x, py, (i % 4 ? 1.6 : 4) * strength, art.light);
      }
    }
  }
  c.restore();
}

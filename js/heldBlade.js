import {grip222} from "./meleeArt222.js";
import {dreamBlade,awakenedEdge} from "./depthArt219.js";
import {INLAYS} from "./forge217.js";
import {paintForging} from "./forgeArt217.js";
import { bakeArsenal, drawForm } from "./arsenalArt.js";
// Measured at the guard and point of each illustrated sword in 314px cells.
// Keep the painted grip and gem on the hand. Only extend the steel beyond it.
// Both the rig and the world-space trail read the same resized tip.
const frames = {
  lumi: [
    [248, 177, 294, 142],
    [248, 178, 294, 147],
    [247, 182, 293, 146],
    [251, 189, 297, 151],
    [104, 164, 75, 116],
    [102, 165, 75, 118],
    [103, 165, 76, 118],
    [105, 166, 75, 119],
    [237, 177, 280, 144],
    [236, 176, 279, 144],
    [238, 178, 281, 145],
    [239, 176, 280, 145],
    [114, 59, 165, 12],
    [227, 199, 284, 226],
    [249, 173, 313, 167],
    [139, 53, 55, 51],
  ],
  combat: [
    [116, 167, 17, 205],
    [223, 171, 311, 160],
    [249, 171, 329, 164],
    [206, 232, 292, 270],
    [197, 258, 285, 276],
    [222, 155, 292, 90],
    [197, 70, 251, 8],
    [187, 23, 111, 9],
    [133, 56, 45, 100],
    [225, 109, 301, 98],
    [200, 206, 276, 275],
    [194, 258, 294, 279],
    [96, 170, 18, 201],
    [107, 191, 15, 223],
    [156, 119, 156, 25],
    null,
  ],
  follow: [
    [109, 166, 16, 180],
    [177, 177, 294, 181],
    [201, 250, 294, 289],
    [225, 80, 285, 23],
    [218, 207, 300, 207],
    [220, 148, 301, 139],
    [244, 127, 304, 121],
    [209, 160, 299, 158],
    [158, 72, 158, 3],
    [231, 83, 291, 26],
    [185, 259, 275, 290],
    [199, 258, 290, 286],
    [181, 115, 124, 28],
    [94, 190, 5, 233],
    [157, 201, 158, 298],
    [209, 216, 272, 284],
  ],
};

const poses = {};
for (const [sheet, cells] of Object.entries(frames)) {
  poses[sheet] = cells.map((cell, index) => {
    if (!cell) return null; // open-handed victory
    const [x, y, tipX, tipY] = cell;
    const dx = tipX - x,
      dy = tipY - y;
    const curved = sheet === "lumi" && index === 15;
    const short = sheet === "lumi" && !curved;
    const gain = short ? 1.48 : 1.26;
    return {
      x,
      y,
      tx: x + gain * dx,
      ty: y + gain * dy,
      length: Math.hypot(dx, dy) * gain,
      angle: Math.atan2(dy, dx),
      curved,
      short,
    };
  });
}

export function bladePose(sheet, index) {
  return poses[sheet]?.[index];
}

// Cached in blade space. 132 units from guard to tip on every variant.
// Keep curved flight frames separate so the original painted sweep stays covered.
const blades = new Map();
let gold, silver;
const sheaths = [null, "petal", "seaglass", "sunrise", "celadon"];
const palettes = {
  mirror: INLAYS[5].inks,
  sunrise:["#5b1034","#af0424","#ff7739","#fff2a9"],
  celadon:["#0a2844","#10616c","#2dd5af","#e9fffb"],
  petal: ["#420e3f", "#b8234b", "#ff9255", "#fff499"],
  seaglass: ["#160b4e", "#2c43a0", "#0edaca", "#e8fff6"],
  frost: ["#293769", "#3574cb", "#85eaff", "#f1ffff"],
  bell: ["#1c5265", "#37a9ad", "#bdfff4", "#ffc9e9"],
  flame: ["#53163e", "#a62756", "#ffad32", "#fff4b6"],
  night: ["#191035", "#3d29a5", "#7464fa", "#dfedff"],
};

function surface(w, h, x, y) {
  const image = document.createElement("canvas");
  image.width = 2 * w;
  image.height = 2 * h;
  const c = image.getContext("2d");
  c.setTransform(2, 0, 0, 2, x * 2, y * 2);
  return c;
}

function glint(color) {
  const c = surface(84, 84, 42, 42);
  const star = new Path2D(
    "M-39 0 Q-5 -2 0 -34 Q4 -3 39 0 Q4 3 0 34 Q-5 2 -39 0Z",
  );
  c.shadowColor = c.fillStyle = color;
  c.shadowBlur = 15;
  c.fill(star);
  c.scale(0.8, 0.79);
  c.fillStyle = "#fffef0";
  c.fill(star);
  return c.canvas;
}

const dragon =
  "M9 5 Q30 -12 47 -6 L37 -2 Q60 6 77 -5 L62 -4 L87 -12 L81 -6 L106 -9 L94 -3 L110 0 L89 1 L77 7 L79 2 Q62 12 35 3 L41 8 Q25 1 9 5Z";

function bakeEdge(id, curved, emission = false) {
  const [line, shadow, light, tip] = palettes[id];
  const c = surface(144, 72, 4, 26);
  const paint = (path, color) => {
    c.fillStyle = color;
    c.fill(new Path2D(path));
  };
  // Silk and ice share their outfit’s hues. A contrasting rim keeps the
  // short sword distinct when its edge passes in front of a folded wing.
  const rim = path => {
    const p = new Path2D(path);
    c.lineJoin = "round";
    c.strokeStyle = (id==="petal" || id==="sunrise") ? "#fff6a8" : "#c5fff7";
    c.lineWidth = 6;
    c.stroke(p);
    c.strokeStyle = c.fillStyle = line;
    c.lineWidth = 3;
    c.stroke(p);
    c.fill(p);
  };
  const edge = c.createLinearGradient(7, -6, 115, 5);
  edge.addColorStop(0, shadow);
  edge.addColorStop(0.33, light);
  edge.addColorStop(0.48, tip);
  edge.addColorStop(0.73, light);
  edge.addColorStop(1, tip);
  if (emission) {
    c.shadowColor = "#ff701e";
    c.shadowBlur = 23;
    paint(dragon, "#ffab21");
    paint(dragon, "#fffdd6");
    paint(
      "M18 8 Q68 24 129 0 Q68 31 18 8Z M32 -14 L88 -18 L124 -4 L88 -14Z",
      "#ffac32",
    );
  } else if (curved) {
    paint("M7 -9 Q71 22 132 0 Q84 58 7 11Z", line);
    paint("M9 -6 Q70 24 126 3 Q83 54 9 9Z", edge);
    paint("M9 0 Q74 28 126 3 Q81 44 9 4Z", shadow);
    paint("M10 7 Q75 53 126 3 Q78 43 10 7Z", tip);
    paint("M53 7 L56 15 L66 18 L56 19 L53 27 L51 19 L43 15 L51 15Z", "#fff");
  } else if (id === "mirror") {
    rim("M3 -10L31 -13L36 -8L83 -11L94 -17L132 0L94 17L83 11L36 8L31 13L3 10Z");
    paint("M6 -7L95 -9L127 0L95 10L7 8Z", edge);
    paint("M15 0L79 -10L111 0L79 10Z", line);
    paint("M37 0L77 -6L123 0L77 6Z", "#6de8ff");
    paint("M35 0L78 -3L126 0L78 3Z", tip);
    paint("M88 0L94 -10L98 0L94 10Z", shadow);
    paint("M91 0L94 -6L96 0L94 6Z", tip);
  } else if (id === "sunrise") {
    rim("M3 -10L38 -13L36 -17Q91 -11 132 -5Q93 17 50 11L10 14Z");
    paint("M7 -8L39 -10L40 -14L126 -4Q91 13 42 9L11 11Z",edge);
    paint("M12 3Q69 5 119 -4Q61 -9 12 -5Z",shadow);
    paint("M14 -6L100 -4L45 -1L20 2ZM11 8Q90 12 127 -4Q89 13 11 11Z",tip);
    paint("M10 0L12 -20L20 -13L41 -19L28 -6L55 -4L26 4L39 16L18 10L14 18Z",line);
    paint("M10 0L14 -13L18 -10L35 -16L24 -5L46 -4L22 4L32 12L16 6L14 13Z","#ffbf4c");
    paint("M10 0L17 -7L27 -1L17 6Z",shadow);
    paint("M14 0L17 -4L22 -1L17 4Z",tip);
  } else if (id === "celadon") {
    rim("M2 -12L20 -10L31 -13L100 -8L132 0L100 8L31 13L20 10L2 12Z");
    paint("M7 -9L32 -10L98 -6L126 0L98 6L32 10L7 9Z",edge);
    paint("M17 0L122 0L51 7Z",shadow);
    paint("M9 0L39 -20L32 -8L59 0L32 8L39 20Z",line);
    paint("M9 0L34 -15L26 -6L53 0L26 6L34 15Z","#ffcb59");
    paint("M11 0L25 -6L42 0L25 6Z",shadow);
    paint("M18 0L25 -4L32 0L25 4ZM53 0L76 -4L102 0L76 4Z",tip);
    paint("M62 0L76 -2L90 0L76 2Z",light);
  } else if (id === "petal") {
    rim("M2 -12L37 -10L33 -18Q81 -6 132 0Q84 25 9 11L4 0Z");
    paint("M8 -9L44 -8L40 -14Q92 -5 125 1Q80 18 16 9Z",edge);
    paint("M12 -6L41 -4L99 1Q59 1 12 9Z",shadow);
    paint("M12 9Q89 10 126 1Q82 19 12 9ZM13 -9L44 -8L41 -12L74 -6Z",tip);
    paint("M9 0Q21 -17 41 -17Q26 -12 22 -2Q41 -5 53 5Q24 2 17 10Z","#fff0c3");
    paint("M9 0Q24 -12 21 1Q38 1 23 5Z","#e23b4d");
    paint("M51 -5Q62 -10 69 -6Q61 0 51 -5ZM71 5Q83 -1 86 4Q79 8 71 5Z","#fff8df");
  } else if (id === "seaglass") {
    rim("M3 -12L59 -9L81 -16L132 0L81 16L59 9L3 12L12 0Z");
    paint("M10 -10L58 -6L81 -12L126 0L81 12L58 6L10 10L17 0Z",edge);
    paint("M17 -4L76 -2L122 0L82 9L63 5L15 7Z",shadow);
    paint("M21 2L82 -11L126 0L80 -6L58 2ZM72 6L86 3L118 1L80 10Z",tip);
    paint("M10 -8L44 -22L33 -11L51 -7L14 0L51 7L33 11L44 22L10 8L5 0Z",line);
    paint("M10 -6L37 -17L24 -6L48 -7L12 0L48 7L24 6L37 17L10 6Z",light);
    paint("M8 0L19 -6L35 0L19 6ZM63 0L80 -6L95 0L80 6Z","#fff9c9");
    paint("M12 0L19 -3L27 0L19 3ZM68 0L80 -4L89 0L80 4Z",light);
  } else if (id === "flame") {
    paint(
      "M5 -11 L29 -10 L23 -17 L66 -14 L86 -19 L132 0 Q97 25 41 15 L8 12 L15 0Z",
      line,
    );
    paint(
      "M10 -9 L35 -7 L29 -14 L67 -11 L86 -16 L128 0 Q87 22 10 10 L17 0Z",
      edge,
    );
    paint("M12 9 Q53 -2 82 -14 L126 0 Q82 18 12 9Z", "#6e184f");
    paint(
      "M10 10 Q93 16 128 0 Q86 25 10 10Z M31 -14 L62 -9 L83 -15 L70 -7Z",
      tip,
    );
    paint(dragon, edge);
    paint("M37 0 L69 1 L83 -5 L77 1 L52 5Z M86 -4 L92 -5 L88 -2Z", tip);
  } else if (id === "bell") {
    // The translucent fuller veils the shorter blade in the source atlas.
    paint("M7 -10 L78 -10 L121 0 L78 10 L7 10Z", "#92ebeacc");
    paint("M5 -10 Q24 -13 44 -6 L132 0 L44 6 Q24 13 5 10 L17 0Z", line);
    paint("M9 -8 Q23 -11 45 -4 L126 0 L45 4 Q23 11 9 8 L19 0Z", edge);
    paint("M16 6 L44 0 L126 0 L43 5Z", shadow);
    paint("M15 -1 L38 -3 L126 0 L38 1Z", "#fff");
    paint("M13 8 Q27 -3 50 -4 Q28 -4 20 8Z M37 5 L103 1 L45 6Z", tip);
  } else if (id === "night") {
    paint("M5 -11 L83 -12 L94 -16 L132 0 L94 16 L83 12 L5 11 L14 0Z", line);
    paint("M9 -8 L82 -10 L94 -13 L127 0 L94 13 L82 10 L9 8 L16 0Z", shadow);
    paint("M12 -8 L92 -10 L127 0 L94 11 L78 7 L14 7 L53 0Z", "#201953");
    paint(
      "M11 8 L93 5 L126 0 L94 13Z M10 -8 L82 -9 L94 -13 L126 0 L93 -8Z",
      light,
    );
    paint("M10 7 L91 10 L126 0 L94 13Z M16 -1 L125 0 L16 1Z", tip);
    for (const x of [28, 56, 91]) {
      const s = x === 91 ? 11 : 6;
      paint(
        `M${x - s} 0 l${s * 0.75} -2 L${x} ${-s} l2 ${s - 2} L${x + s} 0 L${x + 2} 2 L${x} ${s} L${x - 2} 2Z`,
        "#fff",
      );
    }
  } else {
    paint("M6 -10 L95 -12.5 L132 0 L95 12.5 L6 10 L14 0Z", line);
    paint("M8 -8 L95 -10.5 L128 0 L95 10.5 L8 8 L17 0Z", edge);
    paint("M16 1 L96 0 L128 0 L95 10 L9 8Z", shadow);
    paint("M9 -8 L95 -10.5 L89 -7 L14 -5Z M9 8 L94 6 L128 0 L95 10.5Z", tip);
    paint("M40 0 L71 -6 L52 0 L33 6Z M70 0 L95 -10 L91 0 L94 6Z", "#ffffff9c");
    paint(
      "M92 0 L95 -10 L128 0 L103 -4Z M16 0 L89 -1.3 L128 0 L87 1.1Z",
      "#fff",
    );
    paint("M92 0 L128 0 L94 6Z", light);
  }
  return c.canvas;
}

function bakeShimmer(id) {
  const [, , light, tip] = palettes[id];
  const c = surface(144, 72, 4, 26);
  const g = c.createLinearGradient(8, -10, 130, 8);
  g.addColorStop(0, light + "00");
  g.addColorStop(0.25, light + "99");
  g.addColorStop(0.65, tip + "dd");
  g.addColorStop(1, "#ffeaa6cc");
  c.strokeStyle = g;
  c.lineWidth = 2.4;
  c.lineCap = "round";
  c.stroke(new Path2D("M12 -7 Q72 -12 128 0 Q72 12 12 7"));
  c.strokeStyle = "#fff9dc99";
  c.lineWidth = 1.1;
  c.stroke(new Path2D("M18 0 L125 0"));
  return c.canvas;
}

export function bakeHeldBlades() {
  if (blades.size) return;
  bakeArsenal();
  gold = glint("#ffb52b");
  silver = glint("#a5eaff");
  for (const id of Object.keys(palettes)) {
    blades.set(id, {
      straight: bakeEdge(id, false),
      curved: bakeEdge(id, true),
      fire: id === "flame" ? bakeEdge(id, false, true) : null,
      shimmer: bakeShimmer(id),
    });
  }
}

// A small moving point of light covers the last few pixels of the dissolving edge.
export function bladeGlint(c, b, reach, f, lite) {
  if (!silver || lite) return;
  c.save();
  c.translate(b.x + reach * Math.cos(b.angle), b.y + reach * Math.sin(b.angle));
  c.globalAlpha *= Math.sin(f * Math.PI) * .88;
  c.drawImage(silver, -23, -23, 46, 46);
  c.drawImage(gold, -13, -13, 26, 26);
  c.restore();
}

export function drawHeldBlade(c, sheet, index, style, p, lite = false, weapon = 0) {
  const pose = bladePose(sheet, index);
  const key = style?.id || style;
  const base = blades.get(key) || blades.get("frost");
  const cached = blades.get(INLAYS[p?.forge217?.skins?.[0]]?.mark) || blades.get(sheaths[weapon]) || base;
  if (!pose || !cached) return;
  if (drawForm(c,pose,p,lite,sheet,index)) return;
  const image = pose.curved ? cached.curved : cached.straight;
  if (!image) return;
  const scale = pose.length / 132;
  c.save();
  c.translate(pose.x, pose.y);
  c.rotate(pose.angle+(p?.drawn===1?grip222(p,0,sheet,index,lite):0));
  c.imageSmoothingQuality = "medium";
  if(!pose.curved&&dreamBlade(c,p,pose.length,lite)){c.restore();return;}
  c.drawImage(image, -4 * scale, -26, 144 * scale, 72);
  if(!pose.curved&&p?.wake219){c.save();c.scale(scale,1);awakenedEdge(c,p,0,lite);c.restore();}
  if(!pose.curved&&(p?.tempering||p?.forge217?.skins?.[0])){
    c.save();c.scale(scale,1);
    paintForging(c,p,0,lite);
    c.restore();
  }
  if (p && !lite) {
    const alpha = c.globalAlpha;
    const clock = p.starAngle || 0;
    // Sweep a short specular highlight along the *actual* blade. Timing
    // comes from attack progress, so hit-stop freezes it on the same edge
    // and a left-handed swing never flashes on the opposite side.
    if (p.attack > 0 && p.total > 0 && (p.rating?.rank ?? -1) < 3) {
      const u = (1 - p.attack / p.total - .10) / .58;
      if (u > 0 && u < 1) {
        const glint = weapon === 1 || weapon === 3 || (!weapon && key === "flame") ? gold : silver;
        const shine = Math.sin(u*Math.PI);
        const reach = pose.length * (.1 + u*.83);
        c.globalAlpha = alpha*shine*.78;
        c.drawImage(glint,reach-16,-19,32,32);
        c.globalAlpha = alpha;
      }
    }
    if (base.fire && p.charging && p.chargeTier > 0) {
      c.globalAlpha =
        alpha * (0.29 * p.chargeTier + 0.08 * Math.sin(clock * 6));
      c.drawImage(base.fire, -4 * scale, -26, 144 * scale, 72);
    }
    if (
      silver &&
      ((key === "bell" && p.bellDance > 0) ||
        (key === "night" && p.starSwords >= 6))
    ) {
      const u = (clock / Math.PI) % 1;
      c.globalAlpha = alpha * Math.sin(u * Math.PI);
      c.drawImage(silver, pose.length * (0.2 + u * 0.79) - 18, -19, 36, 38);
    }
    // S-rank (Dragon Song Awakening) purely visual weapon edge shimmer + moving spine glint
    const styleRank = p.rating?.rank ?? -1;
    if (styleRank >= 3 && cached.shimmer) {
      const pulse = 0.36 + 0.2 * Math.sin(clock * 4.6);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = alpha * pulse;
      c.drawImage(cached.shimmer, -4 * scale, -26, 144 * scale, 72);
      const ridgeU = (clock * 0.58) % 1;
      const ridgeGlint = styleRank >= 5 || key === "flame" ? gold : silver;
      if (ridgeGlint) {
        c.globalAlpha = alpha * Math.sin(ridgeU * Math.PI) * 0.85;
        c.drawImage(ridgeGlint, pose.length * (0.14 + ridgeU * 0.8) - 16, -16, 32, 32);
      }
      c.globalCompositeOperation = "source-over";
    }
    c.globalAlpha = alpha;
  }
  c.restore();
  if (p?.preciseFlash > 0 && gold) {
    const k = p.preciseFlash / 0.09;
    const r = lite ? 21 : 29 + 15 * k;
    c.save();
    c.globalAlpha *= (lite ? 0.68 : 1) * Math.min(1, 2 * k);
    c.drawImage(gold, pose.x - r, pose.y - r, r * 2, r * 2);
    c.restore();
  }
}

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
const palettes = {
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

function bakeHilt(id) {
  const c = surface(72,60,46,30);
  const [ink,shade,light,tip] = palettes[id];
  c.fillStyle=ink;
  c.fill(new Path2D("M-45 0L-35 -8L-29 -5H-4L-12 -25Q8 -24 17 -4L25 0L17 4Q8 24 -12 25L-4 5H-29L-35 8Z"));
  c.fillStyle="#ffdc92";
  c.fill(new Path2D("M-42 0L-35 -6L-29 -3L0 -3L-8 -22Q6 -19 15 -4L22 0L15 4Q6 19 -8 22L0 3H-29L-35 6Z"));
  c.fillStyle=shade;
  c.fill(new Path2D("M-30 -2H-4V2H-30Z M-7 0L6 -10L17 0L6 10Z"));
  c.fillStyle=light;
  c.fill(new Path2D("M-3 0L6 -7L13 0L6 7Z M-40 0L-35 -4L-31 0L-35 4Z"));
  c.fillStyle=tip;
  c.fill(new Path2D("M0 0L6 -6L7 0L6 4Z"));
  return c.canvas;
}

export function bakeHeldBlades() {
  if (blades.size) return;
  gold = glint("#ffb52b");
  silver = glint("#a5eaff");
  for (const id of Object.keys(palettes)) {
    blades.set(id, {
      hilt: bakeHilt(id),
      straight: bakeEdge(id, false),
      curved: bakeEdge(id, true),
      fire: id === "flame" ? bakeEdge(id, false, true) : null,
    });
  }
}

export function drawHeldBlade(c, sheet, index, style, p, lite = false) {
  const pose = bladePose(sheet, index);
  const key = style?.id || style;
  const cached = blades.get(key) || blades.get("frost");
  if (!pose || !cached) return;
  const image = pose.curved ? cached.curved : cached.straight;
  if (!image) return;
  const scale = pose.length / 132;
  c.save();
  c.translate(pose.x, pose.y);
  c.rotate(pose.angle);
  c.imageSmoothingQuality = "medium";
  c.drawImage(image, -4 * scale, -26, 144 * scale, 72);
  if (p && !lite) {
    const alpha = c.globalAlpha;
    const clock = p.starAngle || 0;
    if (cached.fire && p.charging && p.chargeTier > 0) {
      c.globalAlpha =
        alpha * (0.29 * p.chargeTier + 0.08 * Math.sin(clock * 6));
      c.drawImage(cached.fire, -4 * scale, -26, 144 * scale, 72);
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

// During exploration the illustrated blade is masked in drawLumiCell. Move one
// cached sword between a floating scabbard socket and the frame's measured hand.
export function drawRestBlade(c, i, style, p, lite) {
  const b = bladePose("lumi", i);
  const edge = blades.get(style?.id) || blades.get("frost");
  if (!edge) return;
  const f = p.drawn, k = f*f*(3-2*f), side = i < 4 || i >= 8 ? 1 : -1;
  const t = p.starAngle, sweep = Math.sin(k * Math.PI);
  const rest = side < 0 ? 2.04 : i < 4 ? 2.74 : 1.12;
  const a = rest + Math.atan2(Math.sin(b.angle-rest), Math.cos(b.angle-rest))*k;
  const x = i < 4 ? 101 : side < 0 ? 38 : 278;
  const y = (i < 4 ? 155 : 129) + Math.sin(t*2)*6;
  c.save();
  c.translate(x+(b.x-x)*k + side*sweep*36,y+(b.y-y)*k-sweep*46);
  c.rotate(a + .045*Math.sin(t)*(1-k));
  c.scale((122+(b.length-122)*k)/132,1);
  c.imageSmoothingQuality = "medium";
  c.drawImage(edge.straight,-4,-26,144,72);
  c.drawImage(edge.hilt,-46,-30,72,60);
  if(!lite && silver) {
    const q = t / (2*Math.PI);
    c.globalAlpha *= .28 + sweep*.66;
    c.drawImage(silver,12+q*86,-18,36,36);
  }
  c.restore();
}

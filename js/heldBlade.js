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

let crystal, steel, crescent;

function bakeEdge(lilac, curved) {
  const image = document.createElement("canvas");
  image.width = 288;
  image.height = 128;
  const c = image.getContext("2d");
  c.setTransform(2, 0, 0, 2, 8, 44);
  const edge = c.createLinearGradient(0, 0, 132, 0);
  edge.addColorStop(0, lilac ? "#8556cc" : "#4a55ad");
  edge.addColorStop(0.31, lilac ? "#c092fa" : "#7c8fea");
  edge.addColorStop(0.72, lilac ? "#eedaff" : "#c4deff");
  edge.addColorStop(1, "#ffffff");
  const fill = (path, color) => {
    c.fillStyle = color;
    c.fill(new Path2D(path));
  };
  const line = lilac ? "#633c91" : "#342b64";
  const shade = lilac ? "#9d64e1" : "#5868cd";
  const outline = curved
    ? "M7 -9 Q71 22 132 0 Q84 58 7 11Z"
    : "M6 -10 L95 -12.5 L132 0 L95 12.5 L6 10 L14 0Z";
  if (lilac) {
    c.shadowColor = "#be99ffcc";
    c.shadowBlur = 12;
  }
  fill(outline, line);
  c.shadowBlur = 0;
  if (curved) {
    fill("M9 -6 Q70 24 126 3 Q83 54 9 9Z", edge);
    fill("M9 0 Q74 28 126 3 Q81 44 9 4Z", shade);
    fill("M10 7 Q75 53 126 3 Q78 43 10 7Z", "#f9efff");
    fill("M53 7 L56 15 L66 18 L56 19 L53 27 L51 19 L43 15 L51 15Z", "#fff");
  } else {
    fill("M8 -8 L95 -10.5 L128 0 L95 10.5 L8 8 L17 0Z", edge);
    const bevel = c.createLinearGradient(8, 0, 113, 0);
    bevel.addColorStop(0, line);
    bevel.addColorStop(0.26, shade);
    bevel.addColorStop(0.64, lilac ? "#cf92ff" : "#87a8ff");
    bevel.addColorStop(0.94, shade);
    fill("M16 1 L96 0 L128 0 L95 10 L9 8Z", bevel);
    fill("M9 -8 L95 -10.5 L89 -7 L14 -5Z", "#fff6ff");
    fill("M9 8 L94 6 L128 0 L95 10.5Z", "#dceaff");
    fill("M40 0 L71 -6 L52 0 L33 6Z", "#ffffff68");
    fill("M70 0 L95 -10 L91 0 L94 6Z", "#ffffff87");
    fill("M92 0 L95 -10 L128 0 L103 -4Z", "#fff");
    fill("M92 0 L128 0 L94 6Z", lilac ? "#dab6ff" : "#94beff");
    fill("M16 0 L89 -1.3 L128 0 L87 1.1Z", "#fffffe");
    fill("M66 -8 L68 -2 L77 0 L68 2 L66 8 L64 2 L56 0 L64 -2Z", "#ffffff");
  }
  return image;
}

export function bakeHeldBlades() {
  crystal ??= bakeEdge(true, false);
  steel ??= bakeEdge(false, false);
  crescent ??= bakeEdge(true, true);
}

export function drawHeldBlade(c, sheet, index) {
  const pose = bladePose(sheet, index);
  if (!pose || !steel) return;
  c.save();
  c.translate(pose.x, pose.y);
  c.rotate(pose.angle);
  const scale = pose.length / 132;
  c.drawImage(
    pose.curved ? crescent : pose.short ? crystal : steel,
    -4 * scale,
    -22,
    144 * scale,
    64,
  );
  c.restore();
}

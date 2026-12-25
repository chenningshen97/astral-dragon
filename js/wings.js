// Wing coordinates are relative to the shoulder in world pixels. Each side has a
// humerus, a wrist and a fan of independently projected flight feathers. The
// proximal wing in the painted atlas stays in place under the new outer span.
const palettes = [
  null,
  ["#49326b", "#8860c2", "#c8a0f4", "#f8e8ff"],
  ["#4f286b", "#954ccc", "#d396ff", "#fff0cb"],
  ["#344d93", "#708cd6", "#bdf5ff", "#fbffff"],
  ["#472865", "#9b59bb", "#ffce85", "#fff4d7"],
  ["#2d1866", "#6c46d4", "#dfd4ff", "#ffe9aa"],
];
const materials = [];
let starMembrane = null;
let stage5Cosmos = null;
let stage5Glow = null;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const feathers = [
  // length beyond wrist, elevation, breadth, socket along upper wing
  [79, 0.74, 23, 1],
  [74, 0.52, 24, 0.98],
  [72, 0.3, 24, 0.92],
  [66, 0.08, 23, 0.86],
  [61, -0.15, 21, 0.73],
  [52, -0.39, 18, 0.59],
  [42, -0.67, 16, 0.45],
  [56, 0.67, 18, 0.48],
  [51, 0.41, 18, 0.43],
  [48, 0.15, 17, 0.35],
  [40, -0.12, 16, 0.26],
];
const fan = [
  [86, 0.55],
  [74, 0.19],
  [62, -0.16],
  [49, -0.48],
  [30, -0.77],
];
const sizes = [0, 0.69, 0.82, 0.88, 0.94, 1.03];

function star4Path(c, x, y, r) {
  c.beginPath();
  c.moveTo(x - r, y);
  c.lineTo(x - r * 0.22, y - r * 0.22);
  c.lineTo(x, y - r * 1.18);
  c.lineTo(x + r * 0.22, y - r * 0.22);
  c.lineTo(x + r, y);
  c.lineTo(x + r * 0.22, y + r * 0.22);
  c.lineTo(x, y + r * 1.18);
  c.lineTo(x - r * 0.22, y + r * 0.22);
  c.closePath();
}

function drawStarNode(c, x, y, r, i, t, sign) {
  const tw = 0.62 + 0.38 * Math.sin(t * 3.1 + i * 1.8 + sign);
  c.globalAlpha = tw * 0.92;
  c.fillStyle = i % 2 === 0 ? "#fff9e2" : "#ffe69c";
  star4Path(c, x, y, r * tw);
  c.fill();
}

function stage5FeatherPath(c) {
  c.beginPath();
  c.moveTo(-1, 0);
  c.bezierCurveTo(22, -16, 62, -13.5, 101, -4);
  c.bezierCurveTo(91, 5, 76, 12, 58, 14.5);
  c.quadraticCurveTo(63, 11, 66, 8.8);
  c.quadraticCurveTo(49, 17.5, 29, 16.5);
  c.quadraticCurveTo(34, 13, 37, 10.8);
  c.quadraticCurveTo(15, 16, -1, 0);
  c.closePath();
}

// Pre-baked soft radial celestial glow orb for Stage 5 wing backlight (zero runtime alloc).
function makeStage5Glow() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const c = cv.getContext("2d");
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255, 244, 214, 0.54)");
  g.addColorStop(0.3, "rgba(202, 166, 255, 0.34)");
  g.addColorStop(0.64, "rgba(128, 86, 232, 0.13)");
  g.addColorStop(1, "rgba(92, 54, 198, 0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return cv;
}

// Pre-baked inner-wing cosmic starfield membrane for Stage 5.
// Dissolves smoothly to alpha=0 before the outer feather tips separate, so the wing
// heart is one continuous starry nebula while the outer pearl plumes fan out airily.
function makeStage5Cosmos(art) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 192;
  const c = cv.getContext("2d");
  c.scale(192, 192);
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(1, 0);
  c.quadraticCurveTo(0.46, 0.44, 0, 1);
  c.closePath();
  c.clip();

  const base = c.createRadialGradient(0.06, 0.06, 0.02, 0.06, 0.06, 0.96);
  base.addColorStop(0, "rgba(36, 19, 92, 0.92)");
  base.addColorStop(0.42, "rgba(74, 44, 168, 0.82)");
  base.addColorStop(0.74, "rgba(132, 98, 232, 0.46)");
  base.addColorStop(1, "rgba(202, 184, 255, 0.06)");
  c.fillStyle = base;
  c.fillRect(0, 0, 1, 1);

  if (art?.width) {
    c.save();
    c.globalAlpha = 0.72;
    c.drawImage(art, 530, 290, 170, 160, -0.05, -0.05, 1.05, 1.05);
    c.restore();
  }

  for (let i = 1; i < 40; i++) {
    const sx = (i * 0.371) % 0.78;
    const sy = (i * 0.619) % 0.78;
    if (sx + sy > 0.86) continue;
    c.fillStyle = i % 3 === 0 ? "#ffeba8" : "#f4f0ff";
    c.beginPath();
    c.arc(sx, sy, i % 5 === 0 ? 0.011 : 0.0055, 0, Math.PI * 2);
    c.fill();
  }

  // Soft radial alpha fade so no dark polygon edge ever pokes between outer feather tips.
  c.globalCompositeOperation = "destination-in";
  const mask = c.createRadialGradient(0.05, 0.05, 0.04, 0.05, 0.05, 0.95);
  mask.addColorStop(0, "rgba(255,255,255,1)");
  mask.addColorStop(0.56, "rgba(255,255,255,0.92)");
  mask.addColorStop(0.8, "rgba(255,255,255,0.34)");
  mask.addColorStop(0.97, "rgba(255,255,255,0)");
  c.fillStyle = mask;
  c.fillRect(0, 0, 1, 1);
  return cv;
}

// Dedicated Stage 5 ("永夜星神") celestial plume vane:
// Lush velvety twilight nebula core melting seamlessly into airy, luminous pearl-lilac feathers.
function makeStage5Vane(n, art) {
  const cv = document.createElement("canvas");
  cv.width = 320;
  cv.height = 120;
  const c = cv.getContext("2d");
  const isPrimary = n < 7;
  c.scale(3, 3);
  c.translate(3, 20);

  c.save();
  stage5FeatherPath(c);
  c.clip();

  // Velvety twilight violet -> glowing amethyst nebula -> silky moonlight pearl tip
  const dye = c.createLinearGradient(0, 3, 101, -4);
  dye.addColorStop(0, "#2d1768");
  dye.addColorStop(0.24, "#5230b0");
  dye.addColorStop(0.48, isPrimary ? "#8662e4" : "#9674ee");
  dye.addColorStop(0.72, "#d9ceff");
  dye.addColorStop(0.9, "#f7f1ff");
  dye.addColorStop(1, "#fffdf6");
  c.fillStyle = dye;
  c.fillRect(-3, -20, 108, 40);

  // Sample the high-density glowing galaxy core of art/lumi_aura_stage5.webp
  if (art?.width) {
    c.save();
    c.globalAlpha = 0.6;
    const sx = n % 2 ? 530 : 200;
    const sy = 285 + (n % 4) * 18;
    c.translate(34, 0);
    c.rotate(n % 2 ? -0.58 : 0.58);
    c.drawImage(art, sx, sy, 170, 160, -44, -30, 88, 60);
    c.restore();
  }

  // Luminous pearlescent wash across outer half & feathery lower fringe (matches lumi_stage5.webp)
  const tipGlow = c.createLinearGradient(36, -6, 101, 14);
  tipGlow.addColorStop(0, "rgba(255,248,255,0)");
  tipGlow.addColorStop(0.45, "rgba(230,218,255,0.36)");
  tipGlow.addColorStop(0.76, "rgba(250,244,255,0.8)");
  tipGlow.addColorStop(1, "rgba(255,253,247,0.96)");
  c.fillStyle = tipGlow;
  c.fillRect(-2, -18, 106, 38);

  // Gentle depth shading under the root so overlapping feathers layer organically
  const rootShade = c.createLinearGradient(0, 0, 48, 16);
  rootShade.addColorStop(0, "rgba(42,20,96,0.26)");
  rootShade.addColorStop(1, "rgba(42,20,96,0)");
  c.fillStyle = rootShade;
  c.fillRect(-2, -4, 56, 24);

  // Fine silky angelic feather barbs along the trailing plumage
  c.lineWidth = 0.52;
  for (let k = 0; k < 20; k++) {
    const x = 5 + k * 4.7;
    const bright = k > 10;
    c.strokeStyle = bright ? "rgba(255,254,250,0.78)" : "rgba(218,206,255,0.42)";
    c.beginPath();
    c.moveTo(x, 0.2);
    c.quadraticCurveTo(x + 6, 8.5, x + 13.5, 16.5);
    c.stroke();
  }

  // Subtle baked cosmic stardust & one tiny crisp 4-point star inside the starry mid-section
  for (let k = 0; k < 10; k++) {
    const fx = 10 + ((k * 17 + n * 11) % 56);
    const fy = Math.sin(k * 2.7 + n) * 6.5;
    c.fillStyle = k % 3 === 0 ? "#ffeba8" : "#f6f4ff";
    c.beginPath();
    c.arc(fx, fy, k % 4 === 0 ? 0.78 : 0.4, 0, Math.PI * 2);
    c.fill();
  }
  if (isPrimary) {
    const sx = 28 + (n % 3) * 11;
    const sy = -2 + ((n % 2) * 2 - 1) * 2.5;
    c.fillStyle = "#fff8dc";
    star4Path(c, sx, sy, 2.0);
    c.fill();
  }

  // Delicate champagne-gold quill centerline fading to pearl at tip + soft starlit upper rim
  const quill = c.createLinearGradient(0, 0, 100, -4);
  quill.addColorStop(0, "rgba(255,232,162,0.82)");
  quill.addColorStop(0.58, "rgba(255,244,208,0.74)");
  quill.addColorStop(1, "rgba(255,253,248,0.92)");
  c.strokeStyle = quill;
  c.lineWidth = isPrimary ? 0.85 : 0.65;
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(26, -6, 62, -4.5, 100, -4);
  c.stroke();
  c.strokeStyle = "rgba(255,251,236,0.88)";
  c.lineWidth = 0.76;
  c.beginPath();
  c.moveTo(2, -2);
  c.bezierCurveTo(22, -15, 62, -12.8, 100, -4);
  c.stroke();
  c.restore();

  // Whisper-soft translucent lilac contour so bright pearl tips stay crisp on sunlit floors
  // without harsh cartoon outlines.
  stage5FeatherPath(c);
  c.strokeStyle = "rgba(74, 48, 146, 0.34)";
  c.lineWidth = 0.85;
  c.stroke();
  return cv;
}

// Pre-bake the iridescent vanes, shadow edges, quills and mineral flecks once.
// Reuse the artist's nebula colours as surface detail, never as a rigid wing pair.
function makeVane(stage, n, art) {
  const cv = document.createElement("canvas");
  cv.width = 320;
  cv.height = 120;
  const c = cv.getContext("2d");
  const [dark, mid, light, rim] = palettes[stage];
  c.scale(3, 3);
  c.translate(3, 20);
  c.beginPath();
  c.moveTo(-1, 0);
  c.bezierCurveTo(24, -19, 68, 10, 100, -6);
  c.quadraticCurveTo(86, 8, 66, 11);
  c.lineTo(71, 8);
  c.quadraticCurveTo(54, 16, 40, 15);
  c.lineTo(44, 12);
  c.quadraticCurveTo(12, 17, -1, 0);
  c.closePath();
  c.strokeStyle = dark;
  c.lineWidth = 2.3;
  c.stroke();
  c.clip();
  const dye = c.createLinearGradient(0, 9, 94, -14);
  dye.addColorStop(0, dark);
  dye.addColorStop(0.33, mid);
  dye.addColorStop(0.71, stage === 5 ? dark : light);
  dye.addColorStop(1, rim);
  c.fillStyle = dye;
  c.fillRect(-3, -20, 107, 40);
  if (art?.width) {
    c.save();
    c.globalAlpha = 0.93;
    c.translate(42, 1);
    c.rotate(0.63);
    c.drawImage(
      art,
      n % 2 ? 40 : 66,
      106 + n * 11,
      370,
      324,
      -61,
      -49,
      124,
      102,
    );
    c.restore();
  }
  const gloss = c.createLinearGradient(0, -10, 0, 16);
  gloss.addColorStop(0, rim);
  gloss.addColorStop(0.28, light + "4d");
  gloss.addColorStop(0.52, "#fffaff30");
  gloss.addColorStop(0.56, dark + "68");
  gloss.addColorStop(1, mid + "40");
  c.fillStyle = gloss;
  c.fillRect(-2, -18, 104, 38);
  c.lineWidth = 0.6;
  for (let k = 0; k < 15; k++) {
    const x = 7 + k * 5.6;
    c.strokeStyle = k % 4 ? light + "59" : rim + "8e";
    c.beginPath();
    c.moveTo(x, 3);
    c.lineTo(x + 13, 17);
    c.stroke();
    c.fillStyle = rim;
    c.beginPath();
    c.arc(
      x,
      Math.sin(37 * k + 11 * n) * 8 + 2,
      k % 3 ? 0.28 : 0.75,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  c.strokeStyle = rim + "ce";
  c.lineWidth = 0.86;
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(28, -9, 59, 13, 100, -6);
  c.stroke();
  c.beginPath();
  c.moveTo(2, -2);
  c.bezierCurveTo(24, -18, 68, 11, 100, -6);
  c.stroke();
  return cv;
}

// The first two forms use a scalloped membrane spanning articulated finger bones.
// Affine basis: wrist, outer fingertip, adjacent fingertip.
function makeWeb(stage) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 192;
  const c = cv.getContext("2d");
  const [dark, mid, light, rim] = palettes[stage];
  c.scale(192, 192);
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(1, 0);
  c.quadraticCurveTo(0.36, 0.35, 0, 1);
  c.closePath();
  c.clip();
  const g = c.createLinearGradient(0, 0, 0.5, 0.5);
  g.addColorStop(0, dark);
  g.addColorStop(0.38, mid);
  g.addColorStop(0.78, light);
  g.addColorStop(1, rim);
  c.fillStyle = g;
  c.fillRect(0, 0, 1, 1);
  c.fillStyle = stage === 1 ? "#ffffff23" : "#ffffff47";
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0.15, 0.83);
  c.lineTo(0.49, 0.5);
  c.fill();
  for (let i = 1; i < 58; i++) {
    c.fillStyle = i % 3 ? light : rim;
    c.beginPath();
    c.arc(
      (i * 0.382) % 1,
      (i * 0.723) % 1,
      0.005 * (1 + (i % 3)),
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  return cv;
}

function makeStarMembrane() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 192;
  const c = cv.getContext("2d");
  c.scale(192, 192);
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(1, 0);
  c.quadraticCurveTo(0.36, 0.35, 0, 1);
  c.closePath();
  c.clip();
  const g = c.createLinearGradient(0, 0, 0.72, 0.72);
  g.addColorStop(0, "rgba(186, 126, 255, 0.32)");
  g.addColorStop(0.55, "rgba(128, 92, 232, 0.16)");
  g.addColorStop(1, "rgba(255, 224, 140, 0.36)");
  c.fillStyle = g;
  c.fillRect(0, 0, 1, 1);
  for (let i = 1; i < 42; i++) {
    c.fillStyle = i % 3 === 0 ? "#ffeaa8" : "#eef2ff";
    c.beginPath();
    c.arc((i * 0.418) % 0.88, (i * 0.691) % 0.88, 0.006 + (i % 3) * 0.004, 0, Math.PI * 2);
    c.fill();
  }
  return cv;
}

export function bakeWings(assets) {
  if (typeof document !== "undefined") {
    if (!starMembrane) starMembrane = makeStarMembrane();
    if (!stage5Glow) stage5Glow = makeStage5Glow();
    if (!stage5Cosmos) stage5Cosmos = makeStage5Cosmos(assets?.lumi_aura_stage5);
  }
  for (let i = 1; i <= 5; i++) {
    if (materials[i]) continue;
    const art = assets["lumi_aura_stage" + i];
    materials[i] =
      i < 3
        ? makeWeb(i)
        : i === 5
          ? feathers.map((_, n) => makeStage5Vane(n, art))
          : feathers.map((_, n) => makeVane(i, n, art));
  }
}

function sideRig(sign) {
  return {
    sign,
    front: false,
    rootX: 0,
    rootY: 0,
    depth: 0,
    light: 1,
    // Start and end of each shaft in screen space, followed by projected width.
    joints: new Float32Array(5 * feathers.length),
  };
}
export class WingRig {
  constructor() {
    this.left = sideRig(-1);
    this.right = sideRig(1);
    this.reset();
  }
  reset() {
    this.yaw = this.back = this.fold = this.bank = this.phase = this.speed = 0;
    this.shoulder = this.wrist = this.tip = this.air = 0;
  }
  update(p, sp, state, dt, spring, stage) {
    const velocity = Math.hypot(p.vx || 0, p.vy || 0);
    const moving = sp.fx === "run" || state === "Fly";
    const sidePose =
      (!moving && sp.row !== "front") ||
      (sp.sheet === "combat" && sp.index < 14);
    const dx = moving && velocity > 6 ? p.vx / velocity : 0;
    const spread = p.bossDive && p.airLift > 25;
    const side = spread ? 0 : moving
      ? sp.row === "side"
        ? sp.face
        : dx * 0.68
      : sidePose
        ? sp.face
        : 0;
    const turn = 1 - Math.exp(-dt * 20);
    const flex = 1 - Math.exp(-dt * 11);
    this.yaw += (side - this.yaw) * turn;
    this.back += ((sp.row === "back" && moving ? 1 : 0) - this.back) * turn;
    this.speed += (Math.min(velocity / 258, 1) - this.speed) * flex;
    this.bank += (clamp(side - this.yaw, -1, 1) - this.bank) * flex;
    this.air += ((p.flying || p.airLift>10 ? 1 : 0) - this.air) * flex;
    const tucked =
      state === "Dash" ||
      state === "Death" ||
      state === "Aerial" ||
      state === "Rest";
    const fold = spread ? -.38 : sp.motion===2 || sp.motion===6 ? .84 :
      sp.motion===3 ? (sp.frame < 4 || (sp.frame >= 6 && sp.frame <= 8) ? .76 : .08) :
      sp.motion===4 ? (sp.frame < 3 ? .78 : sp.frame < 8 ? -.08 : .18) :
      sp.motion===8 && sp.frame>=8 && sp.frame<10 ? .94 : tucked
      ? 0.85
      : state === "Guard"
        ? 0.58
        : state === "Land"
          ? 0.38
          : 0;
    this.fold += (fold - this.fold) * turn;
    this.phase +=
      dt *
      (2.6 + this.speed * 2.3 + this.air * 6.3 + (sp.fx === "wings" ? 9 : 0));
    const amplitude = 0.095 + 0.32 * this.air + (sp.fx === "wings" ? 0.32 : 0);
    const strike = spread ? -.23 : sp.motion===4 ? (sp.frame < 3 ? -.18 : sp.frame < 8 ? .46 : -.48*Math.max(0,1-(sp.frame-8)/6))
      : sp.motion===8 ? -.38*Math.cos(sp.frame*1.68)
      : sp.motion===3 ? (sp.frame < 4 ? -.22 : sp.frame < 9 ? .38 : .32*Math.sin(sp.frame*.8)) : 0;
    const beat = Math.sin(this.phase) * amplitude + spring * 0.48 + strike;
    // Distal joints lag the power stroke, then extend on the recovery stroke.
    this.shoulder += (beat - this.shoulder) * turn;
    this.wrist += (this.shoulder - this.wrist) * (1 - Math.exp(-dt * 17));
    this.tip += (this.wrist - this.tip) * flex;
    this.project(this.left, sp, stage);
    this.project(this.right, sp, stage);
  }
  project(wing, sp, stage) {
    const sign = wing.sign,
      q = wing.joints;
    const yaw = this.yaw,
      side = Math.abs(yaw);
    const near = -sign * yaw;
    const scale = sizes[stage] * (1 + 0.11 * this.air);
    const bank = sign * this.bank * 0.23;
    const fall = this.back * 0.25 - this.speed * 0.05;
    const open = 1 - 0.49 * this.fold;
    const base = 0.48 + this.shoulder + bank - fall;
    const wrist = 0.72 + this.wrist + bank - fall - this.fold * 0.85;
    // Orthographic camera pitched down. Turning foreshortens lateral reach
    // and reveals the backward sweep. Far wing travels above the near one.
    const lateral = Math.pow(Math.max(0, 1 - yaw * yaw), 0.65);
    const sweep = (0.85 + 0.16 * this.speed + 0.13 * this.fold) * side * side;
    const rootX = sign * 10 * lateral - yaw * 9;
    const rootY = -63 * sp.squashY + (sp.fx === "attack" ? 5 : 0) + 3 * near;
    const elbowX = Math.cos(base) * 16;
    const elbowY = Math.sin(base) * 16;
    const foreX = Math.cos(wrist) * 17;
    const foreY = Math.sin(wrist) * 17;
    wing.rootX = rootX;
    wing.rootY = rootY;
    wing.front = this.back > 0.54 || near > 0.76;
    wing.depth = near;
    wing.light = 1 - 0.26 * Math.max(0, -near);
    const web = stage < 3;
    const count = web ? fan.length : feathers.length;
    for (let i = 0; i < count; i++) {
      const spec = web ? fan[i] : feathers[i];
      const mount = web ? 0.83 : spec[3];
      const z = web ? i / 4 : (i % 7) / 6;
      const stage5Stretch =
        stage === 5
          ? i === 0
            ? 1.09
            : i === 1
              ? 1.07
              : i === 2
                ? 1.05
                : i === 6
                  ? 1.08
                  : i < 7
                    ? 1.01
                    : 0.96
          : 1;
      const stage5Arch =
        stage === 5
          ? i === 0
            ? -0.055
            : i === 1
              ? -0.025
              : i === 6
                ? -0.05
                : i < 6
                  ? 0.018
                  : -0.02
          : 0;
      const stage5Breadth = stage === 5 ? (i < 7 ? 1.34 : 1.24) : 1;
      const shaft = spec[0] * open * (web ? 0.72 : stage5Stretch);
      const a =
        spec[1] * (1 - 0.42 * this.fold + 0.14 * this.air) +
        stage5Arch +
        this.tip * (1 - 0.34 * z) +
        bank -
        fall -
        this.fold * 0.73 +
        0.095 * side -
        0.24 * near +
        Math.sin(this.phase - i * 0.3) * (0.022 + 0.09 * this.air);
      const u = (elbowX + foreX * mount) * mount;
      const v = (elbowY + foreY * mount) * mount;
      const x = u + Math.cos(a) * shaft;
      const y = v + Math.sin(a) * shaft;
      const depth = (u + shaft * (0.9 - 0.25 * z)) * sweep;
      const k = i * 5;
      q[k] = rootX + scale * (sign * u * lateral - yaw * u * sweep);
      q[k + 1] = rootY - scale * (v + side * u * 0.16 - near * u * 0.28);
      q[k + 2] = rootX + scale * (sign * x * lateral - yaw * depth);
      q[k + 3] =
        rootY - scale * (y + side * depth * 0.06 - near * depth * 0.115);
      q[k + 4] =
        (web ? 1 : spec[2]) *
        scale *
        stage5Breadth *
        (0.92 + 0.13 * Math.cos(a + this.wrist) - 0.22 * this.fold);
    }
  }
  draw(c, stage, front, lite, time, styleRank = -1) {
    const set = materials[stage];
    if (!set) return;
    const first = this.left.depth < this.right.depth ? this.left : this.right;
    const last = first === this.left ? this.right : this.left;
    if (first.front === front) paint(c, first, set, stage, lite, time, styleRank);
    if (last.front === front) paint(c, last, set, stage, lite, time, styleRank);
  }
}
export function wingsReady(stage) {
  return !!materials[stage];
}

function paint(c, w, set, stage, lite, t, styleRank = -1) {
  const q = w.joints;
  const [dark, , light, rim] = palettes[stage];
  c.save();
  c.globalAlpha *= w.light;
  c.imageSmoothingQuality = "medium";
  if (stage < 3) {
    // Stretch a final web from the pinky to the shoulder along the upper arm.
    c.save();
    c.transform(
      q[22] - q[0],
      q[23] - q[1],
      w.rootX - q[0],
      w.rootY + 9 - q[1],
      q[0],
      q[1],
    );
    c.drawImage(set, 0, 0, 1, 1);
    c.restore();
    c.beginPath();
    c.moveTo(w.rootX, w.rootY + 9);
    c.lineTo(w.rootX, w.rootY);
    c.lineTo(q[0], q[1]);
    c.fillStyle = palettes[stage][1];
    c.fill();
    for (let k = 0; k < 20; k += 5) {
      c.save();
      c.transform(
        q[k + 2] - q[0],
        q[k + 3] - q[1],
        q[k + 7] - q[0],
        q[k + 8] - q[1],
        q[0],
        q[1],
      );
      c.drawImage(set, 0, 0, 1, 1);
      if (styleRank >= 4 && !lite && starMembrane) {
        c.globalCompositeOperation = "lighter";
        c.globalAlpha *= 0.42 + 0.16 * Math.sin(t * 3.1 + k);
        c.drawImage(starMembrane, 0, 0, 1, 1);
      }
      c.restore();
    }
    for (let k = 0; k < 25; k += 5) {
      c.beginPath();
      c.moveTo(q[0], q[1]);
      c.lineTo(q[k + 2], q[k + 3]);
      if (k < 20)
        c.quadraticCurveTo(
          q[0] * 0.29 + q[k + 2] * 0.36 + q[k + 7] * 0.35,
          q[1] * 0.29 + q[k + 3] * 0.36 + q[k + 8] * 0.35,
          q[k + 7],
          q[k + 8],
        );
      c.lineWidth = k === 0 ? 2.1 : 1.2;
      c.strokeStyle = dark;
      c.stroke();
      c.lineWidth = 0.56;
      c.strokeStyle = light;
      c.stroke();
    }
  } else {
    // Stage 5 ("永夜星神"): seamless pre-baked cosmic starfield core spanning ONLY the
    // inner 62% of the wing and fading softly to transparent before outer feather tips separate.
    if (stage === 5 && stage5Cosmos) {
      c.save();
      c.transform(
        (q[22] - q[0]) * 0.56,
        (q[23] - q[1]) * 0.56,
        w.rootX - q[0],
        w.rootY + 10 - q[1],
        q[0],
        q[1],
      );
      c.drawImage(stage5Cosmos, 0, 0, 1, 1);
      c.restore();
      for (let k = 0; k < 25; k += 5) {
        c.save();
        c.transform(
          (q[k + 2] - q[0]) * 0.62,
          (q[k + 3] - q[1]) * 0.62,
          (q[k + 7] - q[0]) * 0.62,
          (q[k + 8] - q[1]) * 0.62,
          q[0],
          q[1],
        );
        c.drawImage(stage5Cosmos, 0, 0, 1, 1);
        c.restore();
      }
    }
    for (let i = 0; i < feathers.length; i++) {
      if (lite && i >= 8) break;
      const k = i * 5,
        dx = q[k + 2] - q[k],
        dy = q[k + 3] - q[k + 1];
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      const h = (q[k + 4] * clamp(dx / 18, -1, 1)) / len;
      c.save();
      c.transform(dx, dy, -dy * h, dx * h, q[k], q[k + 1]);
      c.drawImage(set[i], -0.03, -0.5, 320 / 300, 1);
      c.restore();
    }
    // Stage 5 shoulder coverts sit neatly UNDER the sculpted champagne-gold wing arch.
    if (stage === 5) {
      const reach = q[0] - w.rootX,
        rise = q[1] - w.rootY;
      const mirror = reach > 0 ? 1 : -1;
      for (let j = 0; j < 3; j++) {
        c.save();
        c.translate(w.rootX, w.rootY);
        c.rotate(Math.atan2(rise, reach) + mirror * (0.83 - j * 0.37));
        c.scale(1, mirror);
        c.drawImage(set[8 + j], -2, -9, 27 + j * 4, 19);
        c.restore();
      }
    }
    // Stage 5 soft celestial backlight, live constellation web, drifting stardust & dainty gold chain
    if (stage === 5 && !lite) {
      if (stage5Glow) {
        const gx = q[10] * 0.56 + q[12] * 0.44;
        const gy = q[11] * 0.56 + q[13] * 0.44;
        const gr = 56 + 6 * Math.sin(t * 2.1 + w.sign);
        c.save();
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.25 + 0.06 * Math.sin(t * 2.4 + w.sign);
        c.drawImage(stage5Glow, gx - gr, gy - gr, gr * 2, gr * 2);
        c.restore();
      }
      c.save();
      const c0x = q[0] * 0.64 + q[2] * 0.36,
        c0y = q[1] * 0.64 + q[3] * 0.36;
      const c1x = q[5] * 0.52 + q[7] * 0.48,
        c1y = q[6] * 0.52 + q[8] * 0.48;
      const c2x = q[10] * 0.56 + q[12] * 0.44,
        c2y = q[11] * 0.56 + q[13] * 0.44;
      const c3x = q[15] * 0.58 + q[17] * 0.42,
        c3y = q[16] * 0.58 + q[18] * 0.42;
      const c4x = q[35] * 0.45 + q[37] * 0.55,
        c4y = q[36] * 0.45 + q[38] * 0.55;
      c.globalCompositeOperation = "lighter";
      c.strokeStyle = "rgba(255, 236, 174, 0.55)";
      c.lineWidth = 0.72;
      c.beginPath();
      c.moveTo(c0x, c0y);
      c.lineTo(c1x, c1y);
      c.lineTo(c2x, c2y);
      c.lineTo(c3x, c3y);
      c.moveTo(c1x, c1y);
      c.lineTo(c4x, c4y);
      c.stroke();
      drawStarNode(c, c0x, c0y, 2.7, 0, t, w.sign);
      drawStarNode(c, c1x, c1y, 3.8, 1, t, w.sign);
      drawStarNode(c, c2x, c2y, 3.0, 2, t, w.sign);
      drawStarNode(c, c3x, c3y, 2.4, 3, t, w.sign);
      drawStarNode(c, c4x, c4y, 2.6, 4, t, w.sign);
      // 4 subtle drifting stardust motes floating softly past the luminous outer feather tips
      for (let i = 0; i < 4; i++) {
        const k = i * 5;
        const phase = (t * 0.42 + i * 0.27 + (w.sign > 0 ? 0.15 : 0)) % 1;
        const lift = phase * 14;
        const drift = Math.sin(t * 2.2 + i * 2.1) * 4;
        const mx = q[k + 2] + (q[k + 2] - q[k]) * (0.04 + phase * 0.14) + drift;
        const my = q[k + 3] - lift;
        c.globalAlpha = Math.sin(phase * Math.PI) * 0.78;
        c.fillStyle = i % 2 === 0 ? "#fff6d2" : "#e6d4ff";
        star4Path(c, mx, my, 1.8 + (i % 2) * 0.7);
        c.fill();
      }
      c.restore();

      // Dainty swaying champagne-gold star-chain & amethyst teardrop tucked below mid-wing
      const aX = q[10] * 0.44 + q[12] * 0.56,
        aY = q[11] * 0.44 + q[13] * 0.56;
      const bX = q[20] * 0.48 + q[22] * 0.52,
        bY = q[21] * 0.48 + q[23] * 0.52;
      const sway = Math.sin(t * 2.7 + w.sign * 1.1) * 2.2;
      const midX = (aX + bX) * 0.5 + sway * 0.55;
      const midY = Math.max(aY, bY) + 9.5;
      c.save();
      c.strokeStyle = "rgba(255, 228, 152, 0.82)";
      c.lineWidth = 0.78;
      c.beginPath();
      c.moveTo(aX, aY);
      c.quadraticCurveTo(midX, midY, bX, bY);
      c.stroke();
      // Two tiny gold pearls along the chain
      c.fillStyle = "#fff1c0";
      c.beginPath();
      c.arc((aX + midX) * 0.5, (aY + midY) * 0.5 + 1.5, 1.0, 0, Math.PI * 2);
      c.arc((bX + midX) * 0.5, (bY + midY) * 0.5 + 1.5, 1.0, 0, Math.PI * 2);
      c.fill();
      // Faceted amethyst crystal drop at lowest curve of chain
      const dropX = midX + sway * 0.42;
      const dropY = midY + 3.6;
      c.fillStyle = "#cc8eff";
      c.strokeStyle = "#fff1c4";
      c.lineWidth = 0.75;
      c.beginPath();
      c.moveTo(dropX, dropY - 3.6);
      c.lineTo(dropX + 2.2, dropY);
      c.lineTo(dropX, dropY + 4.4);
      c.lineTo(dropX - 2.2, dropY);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }
  }
  // Raised leading bone and the reflective cut at the wrist.
  c.beginPath();
  c.moveTo(w.rootX, w.rootY);
  c.quadraticCurveTo((w.rootX + q[0]) / 2, w.rootY - (stage === 5 ? 4.5 : 3), q[0], q[1]);
  c.lineCap = "round";
  if (stage === 5) {
    c.lineWidth = 3.5;
    c.strokeStyle = "rgba(66, 36, 108, 0.72)";
    c.stroke();
    c.lineWidth = 2.2;
    c.strokeStyle = "#ddb266";
    c.stroke();
    c.lineWidth = 0.95;
    c.strokeStyle = "#fff4cc";
    c.stroke();
  } else {
    c.lineWidth = stage < 3 ? 3.6 : 5;
    c.strokeStyle = dark;
    c.stroke();
    c.lineWidth = stage < 3 ? 2.6 : 4;
    c.strokeStyle = light;
    c.stroke();
    c.lineWidth = 1;
    c.strokeStyle = rim;
    c.stroke();
  }
  // SS-rank (Astral Vault Awakening): purple-gold flowing light along live wing bones
  // & subtle twinkling starry nebula shimmer inside the live projected wing span.
  if (styleRank >= 4 && !lite) {
    c.save();
    c.globalCompositeOperation = "lighter";
    const flowPulse = 0.56 + 0.24 * Math.sin(t * 5.2);
    // Flowing violet-gold aura along humerus -> wrist -> primary tip
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(w.rootX, w.rootY);
    c.quadraticCurveTo((w.rootX + q[0]) / 2, w.rootY - 3, q[0], q[1]);
    c.lineTo(q[2], q[3]);
    c.strokeStyle = "rgba(214, 152, 255, " + (0.64 * flowPulse).toFixed(2) + ")";
    c.lineWidth = stage < 3 ? 3.2 : 4.2;
    c.stroke();
    c.strokeStyle = "rgba(255, 228, 148, " + (0.78 * flowPulse).toFixed(2) + ")";
    c.lineWidth = 1.4;
    c.stroke();
    // Moving golden star-bead gliding along the leading bone
    const u = (t * 0.9 + (w.sign > 0 ? 0.5 : 0)) % 1;
    const bx = u < 0.35 ? w.rootX + (q[0] - w.rootX) * (u / 0.35) : q[0] + (q[2] - q[0]) * ((u - 0.35) / 0.65);
    const by = u < 0.35 ? w.rootY + (q[1] - w.rootY) * (u / 0.35) : q[1] + (q[3] - q[1]) * ((u - 0.35) / 0.65);
    c.fillStyle = "#fff4c6";
    c.globalAlpha = Math.sin(u * Math.PI) * 0.92;
    c.beginPath();
    c.arc(bx, by, 2.8, 0, Math.PI * 2);
    c.fill();
    // Subtle twinkling nebula stars inside projected primary feathers (stage >= 3)
    if (stage >= 3) {
      for (let i = 0; i < 6; i++) {
        const k = i * 5;
        const frac = 0.35 + ((i * 0.29 + t * 0.14) % 0.52);
        const sx = q[k] + (q[k + 2] - q[k]) * frac;
        const sy = q[k + 1] + (q[k + 3] - q[k + 1]) * frac;
        const tw = 0.5 + 0.5 * Math.sin(t * 4.4 + i * 2.1);
        c.globalAlpha = tw * 0.72;
        c.fillStyle = i % 2 ? "#ffe89e" : "#e2c8ff";
        c.beginPath();
        c.arc(sx, sy, 1.3 + tw * 1.1, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  }
  if (stage >= 3 && stage < 5) {
    // Overlapping coverts sheath the wrist so the joint stays attached on a bank.
    const reach = q[0] - w.rootX,
      rise = q[1] - w.rootY;
    const mirror = reach > 0 ? 1 : -1;
    for (let j = 0; j < 3; j++) {
      c.save();
      c.translate(w.rootX, w.rootY);
      c.rotate(Math.atan2(rise, reach) + mirror * (0.83 - j * 0.37));
      c.scale(1, mirror);
      c.drawImage(set[8 + j], -2, -9, 27 + j * 4, 19);
      c.restore();
    }
  }
  const leadDx = q[2] - q[0],
    leadDy = q[3] - q[1];
  const leadLen = Math.hypot(leadDx, leadDy);
  c.translate(q[0], q[1]);
  c.rotate(Math.atan2(leadDy, leadDx));
  if (stage === 5) {
    const flip = leadDx < 0 ? -1 : 1;
    c.save();
    c.scale(1, flip);
    // Gracefully tapered sculpted champagne-gold filigree crest along the upper leading edge
    const spurLen = leadLen * 0.48;
    if (spurLen > 6) {
      c.fillStyle = "#e3ba6e";
      c.strokeStyle = "rgba(66, 36, 108, 0.72)";
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(2, -2.5);
      c.quadraticCurveTo(spurLen * 0.42, -5.6, spurLen, -1.6);
      c.quadraticCurveTo(spurLen * 0.44, -2.4, 3, 1.3);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = "#fff5d2";
      c.lineWidth = 0.75;
      c.beginPath();
      c.moveTo(4, -2.1);
      c.quadraticCurveTo(spurLen * 0.42, -4.7, spurLen * 0.88, -1.8);
      c.stroke();
    }
    // Royal sculpted twin-spire champagne-gold dragon-seraph wrist clasp + faceted amethyst gem
    c.fillStyle = "#e7be70";
    c.strokeStyle = "#412360";
    c.lineWidth = 1.05;
    c.beginPath();
    c.moveTo(-8.5, 0.8);
    c.quadraticCurveTo(-3.2, -6.2, 3.2, -8.8);
    c.quadraticCurveTo(1.2, -3.2, 11.5, -1.2);
    c.quadraticCurveTo(3.5, 2.8, -1.8, 4.6);
    c.quadraticCurveTo(-2.8, 1.8, -8.5, 0.8);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = "#fff5d0";
    c.lineWidth = 0.75;
    c.beginPath();
    c.moveTo(-6, -0.1);
    c.quadraticCurveTo(-0.8, -4.4, 8.2, -1.2);
    c.stroke();
    c.fillStyle = "#ce8eff";
    c.strokeStyle = "#fff5d2";
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(-3.2, 0);
    c.lineTo(0.8, -2.7);
    c.lineTo(4.8, 0);
    c.lineTo(0.8, 2.7);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(0.4, -0.5, 0.95, 0, Math.PI * 2);
    c.fill();
    c.restore();
  } else {
    c.fillStyle = dark;
    c.strokeStyle = rim;
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(-6, 0);
    c.lineTo(0, -3);
    c.lineTo(8, 0);
    c.lineTo(0, 3);
    c.closePath();
    c.fill();
    c.stroke();
  }
  if (!lite) {
    const k = (t * 0.46) % 1;
    c.translate(k * Math.hypot(q[2] - q[0], q[3] - q[1]), 0);
    c.rotate(0.55);
    c.globalAlpha *= Math.sin(k * Math.PI);
    c.fillStyle = "#fffef1";
    c.beginPath();
    c.moveTo(-3, 0);
    c.lineTo(-0.6, -0.65);
    c.lineTo(0, -5);
    c.lineTo(0.6, -0.65);
    c.lineTo(3, 0);
    c.lineTo(0.6, 0.65);
    c.lineTo(0, 5);
    c.lineTo(-0.6, 0.65);
    c.fill();
  }
  c.restore();
}

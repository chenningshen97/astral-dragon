import { auroraPlumes, bakeAurora, paintAurora } from "./aurora.js";

// Wing coordinates are relative to the shoulder in world pixels. Each side has a
// humerus, a wrist and a fan of independently projected flight feathers. The
// proximal wing in the painted atlas stays in place under the new outer span.
const palettes = [
  null,
  ["#49326b", "#8860c2", "#c8a0f4", "#f8e8ff"],
  ["#4f286b", "#954ccc", "#d396ff", "#fff0cb"],
  ["#344d93", "#708cd6", "#bdf5ff", "#fbffff"],
  ["#472865", "#9b59bb", "#ffce85", "#fff4d7"],
];
const materials = [];
let starMembrane = null;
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
const sizes = [0, 0.69, 0.82, 0.88, 0.94, 1];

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
  if (!starMembrane && typeof document !== "undefined") {
    starMembrane = makeStarMembrane();
  }
  for (let i = 1; i <= 4; i++) {
    if (materials[i]) continue;
    const art = assets["lumi_aura_stage" + i];
    materials[i] =
      i < 3 ? makeWeb(i) : feathers.map((_, n) => makeVane(i, n, art));
  }
  if (!materials[5]) materials[5] = bakeAurora(assets.lumi_aura_stage5);
}

function sideRig(sign) {
  return {
    sign,
    front: false,
    rootX: 0,
    rootY: 0,
    depth: 0,
    light: 1,
    swing: 0,
    swingVelocity: 0,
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
    this.left.swing = this.right.swing = 0;
    this.left.swingVelocity = this.right.swingVelocity = 0;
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
    if (stage === 5) {
      this.swingDrop(this.left, dt);
      this.swingDrop(this.right, dt);
    }
    this.project(this.left, sp, stage);
    this.project(this.right, sp, stage);
  }
  // A crystal lags the wrist on a bank, streams aft at speed, then settles.
  // Use an implicit damped spring so even a long frame cannot fling the drop.
  swingDrop(wing, dt) {
    const target = -this.yaw * this.speed * .46 - this.bank * .72 +
      wing.sign * ((this.shoulder - this.tip) * .92 + .055 * Math.sin(this.phase - .8));
    const damping = 8.5, stiffness = 123;
    wing.swingVelocity = (wing.swingVelocity + dt * stiffness * (target - wing.swing)) /
      (1 + dt * (damping + dt * stiffness));
    wing.swing = clamp(wing.swing + dt * wing.swingVelocity, -.87, .87);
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
    const aurora = stage === 5;
    const vanes = web ? fan : aurora ? auroraPlumes : feathers;
    const count = vanes.length;
    // The leading quill drives the fan. Shorter coverts trail the primaries
    // through the upstroke and gather closer during the recovery.
    const shear = aurora ? clamp(this.wrist - this.tip, -.25, .25) : 0;
    for (let i = 0; i < count; i++) {
      const spec = vanes[i];
      const mount = web ? 0.83 : spec[3];
      const z = web ? i / 4 : (i % 7) / 6;
      const shaft = spec[0] * open * (web ? 0.72 : 1);
      const flex = aurora ? shear * (.56 - z * .97) - z * bank * .46
        + this.air * .037 * Math.sin(this.phase - i * .67 - 1) : 0;
      const a =
        flex + spec[1] * (1 - 0.42 * this.fold + 0.14 * this.air) +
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
      // Keep the far wing shorter in profile. A high tip fans upward
      // instead of growing longer when the body turns sideways.
      const depth = (u + shaft * (0.9 - 0.25 * z)) * sweep *
        (aurora ? 1 - .17 * Math.max(0, -near) - .10 * this.air * side : 1);
      const k = i * 5;
      q[k] = rootX + scale * (sign * u * lateral - yaw * u * sweep);
      q[k + 1] = rootY - scale * (v + side * u * 0.16 - near * u * 0.28);
      q[k + 2] = rootX + scale * (sign * x * lateral - yaw * depth);
      q[k + 3] =
        rootY - scale * (y + side * depth * 0.06 - near * depth * 0.115);
      q[k + 4] =
        (web ? 1 : spec[2]) *
        scale *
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
  if (stage === 5) return paintAurora(c, w, set, lite, t, styleRank);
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
  }
  // Raised leading bone and the reflective cut at the wrist.
  c.beginPath();
  c.moveTo(w.rootX, w.rootY);
  c.quadraticCurveTo((w.rootX + q[0]) / 2, w.rootY - 3, q[0], q[1]);
  c.lineCap = "round";
  c.lineWidth = stage < 3 ? 3.6 : 5;
  c.strokeStyle = dark;
  c.stroke();
  c.lineWidth = stage < 3 ? 2.6 : 4;
  c.strokeStyle = light;
  c.stroke();
  c.lineWidth = 1;
  c.strokeStyle = rim;
  c.stroke();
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
  if (stage >= 3) {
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
  c.translate(q[0], q[1]);
  c.rotate(Math.atan2(q[3] - q[1], q[2] - q[0]));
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

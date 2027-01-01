import {hand242,motion242} from "./motion242.js";
import {flowCell241,flowPose241,carry244} from "./flowPose241.js";
import {Flow232} from "./living232.js";
import {FINISH_AT, FINISH_CELS, FINISH_LEAN, FINISH_LIFT} from "./forge217.js";
import {Acting,fitActor,drawAtelier,dressFlourish,drawLooseEnds,returnLight,breath} from "./atelier.js";
import {fitBrocade,trainLayer,dressLayer,hatLayer,embroidery,hasWingTrain} from "./brocade21.js";
import {impulse218,gust219} from "./field218.js";
import { costumeSheet, prepareDrops, drawDrops,coutureFit,frostLook,sockets } from "./wardrobe.js";
import { bakeHeldBlades, bladePose, bladeGlint, drawHeldBlade } from "./heldBlade.js";
import {stance222} from "./meleeArt222.js";
import {sampleSword} from "./swordMotion.js";
import { Streamer, drawExpression } from "./silk.js";
import { prepareExpression, blinkEnvelope } from "./expression.js";
import { WingRig, wingsReady, bakeWings } from "./wings.js";
// Atlas-driven character rig for Lumi (v1.5.0 art refactor).
// Primary art: art/lumi.webp (locomotion / idle / action poses) and art/combat.webp
// (five-hit combo, guard, dodge, charge, cast, aerial and victory poses), both 4×4
// transparent sprite sheets. Outer wings articulate around the shoulder roots.
export function prepareLumi(assets) {
  fitActor(assets.lumi);
  fitBrocade(assets.couture21);
  bakeWings(assets);
  bakeHeldBlades();
  prepareSilhouettes();
  prepareExpression();
  prepareDrops();
  for (let stage=1;stage<=5;stage++) getAura(stage);
}

// Follow the hair and blade contours in local atlas coordinates. The baked
// outer wing tips must not appear a second time during a downstroke. Keep
// these vector clip paths separate from the original atlas and its VFX echoes.
const silhouettes = [];
// The authored combat cels already carry a folded pair over hair and cuffs.
// Only the cut-out travel cels have sockets for the extended jointed wings.
export function usesWingRig(sheet,index) {
  return sheet === "lumi" && (index < 12 || index === 15);
}
let trimLeft, trimFlight, frontCurl, standingMask, foot;
const wisps = [];
const roots = [39,37,35,36];
const bare = [], guards = [];
// Trace the outside of each fist, never the face. In the four forward cells
// the illustrated weapon overlaps a curl. Borrow the opposite curl and cuff.
const grips = [
  "M232 178Q244 181 242 189Q234 203 228 199L223 196L215 209",
  "M232 179Q244 183 241 192Q234 203 229 201L223 198L215 211",
  "M231 183Q245 188 242 196Q238 205 234 206L225 205L220 215",
  "M235 190Q248 195 246 202Q243 210 236 213L226 212L219 221",
  "", "", "", "",
  "M223 177Q234 178 232 189Q227 199 222 198L211 193L208 199L219 206",
  "M222 177Q235 179 231 190Q227 200 220 198L210 194L206 200L216 206",
  "M224 177Q236 180 233 189Q229 199 223 198L211 193L208 199L219 206",
  "M226 177Q239 179 235 189Q230 198 223 197L213 192L212 199L222 206",
];
function prepareSilhouettes() {
  if (silhouettes.length) return;
  frontCurl = new Path2D("M0 0H314V314H0Z M97 114L82 96L15 91V146L46 145Q65 122 90 147L104 139Z M223 114L238 96L305 91V146L274 145Q255 122 230 147L216 139Z");
  // The preceding thrust crosses into the next cell in both source sheets.
  trimLeft = new Path2D("M21 0H314V314H21Z");
  // The short curved point sits below the new flying blade's concave edge.
  trimFlight = new Path2D("M21 70H105V0H314V314H21Z M26 78L110 70L149 120L171 129L144 142Q117 125 93 116V103L55 94H26Z M247 110L263 99H310V155H223L240 129Z");
  const cell = "M0 0H314V314H0Z ";
  // Cell 7 has one shoe in mid-stride. Register its grounded partner at
  // the skirt seam for the quiet standing pose. Replace only that foot.
  const leg = "M123 216L155 222V286H126Z";
  standingMask = new Path2D(cell + leg);
  foot = new Path2D(leg);

  for (const y of roots) wisps.push(new Path2D(cell + "M138 0H184V"+y+"H138Z"));
  for (let i = 0; i < 12; i++) {
    const side = i < 4, front = i >= 4 && i < 8;
    const path = front ? "M42 106H93L113 129L134 143L134 174L122 190L117 200L92 200L69 177L46 169Z"
      : grips[i] + (side
        ? "L314 227V111H266L250 153L232 166Z"
        : "L314 216V114H249L227 156L225 165Z");
    bare.push(new Path2D(cell + path));
    guards.push(new Path2D(path));
  }
  for (let i = 0; i < 4; i++) {
    const brow = [142,144,153,145][i];
    silhouettes.push(new Path2D(cell +
      "M8 75H118Q130 102 151 115L" + brow + " 141Q107 153 82 136Q56 127 34 149H8Z"));
  }
  for (let i = 0; i < 4; i++) {
    const sword = [75,74,76,75][i];
    silhouettes.push(new Path2D(cell +
      "M7 91L95 86L108 122L123 141L112 146L" + sword + " 114L74 141L7 143Z " +
      "M223 114L238 96L305 91V146L274 145Q255 122 230 147L216 139Z"));
  }
  for (let i = 0; i < 4; i++) {
    silhouettes.push(new Path2D(cell +
      "M10 86L95 95L112 113L96 146Q76 148 47 162H10Z " +
      "M218 102L214 120L193 144L224 151L270 135L291 135L298 95Z"));
  }
}

// Keep the grip and blade in the same coordinate space for the player and echoes.
// Restore the atlas clip before the extended point leaves its original cell.
export function drawLumiCell(c, image, sheet, index, echo = false, style, player, lite = false, weapon = 0, drawn = player?.drawn) {
  if (!image) return;
  const sw = image.width / SHEET_CELLS;
  const sh = image.height / SHEET_CELLS;
  const sx = (index % SHEET_CELLS) * sw;
  const sy = Math.floor(index / SHEET_CELLS) * sh;
  let clip = !echo && sheet === "lumi" && silhouettes[index];
  if (sheet === "combat" && index === 3) clip = trimLeft;
  if (sheet === "lumi" && index === 15) clip = trimFlight;
  const reveal = clip && sheet === "lumi" && index < 12 && drawn < 1 && bare[index];
  const front = reveal && index >= 4 && index < 8;
  if (clip) {
    c.save();
    c.clip(front ? frontCurl : clip, "evenodd");
  }
  if (reveal && !front) c.clip(reveal, "evenodd");
  c.drawImage(image, sx, sy, sw, sh, 0, 0, CELL_REF, CELL_REF);
  if (front) {
    c.clip(guards[index]);
    c.translate(320, 0);
    c.scale(-1, 1);
    c.drawImage(image, sx, sy, sw, sh, 0, 0, CELL_REF, CELL_REF);
  }
  if (clip) c.restore();
  if (reveal) {
    const f = drawn;
    if (f <= 0) return;
    // Draw the original gem and enhanced blade through one moving edge.
    // The current path survives restore(), so the reveal stays in hand space
    // while the next image uses the original atlas coordinates.
    const b = bladePose(sheet, index);
    const reach = (b.length + 8) * f * f * (3 - 2 * f);
    c.save();
    c.save();
    c.translate(b.x, b.y);
    c.rotate(b.angle);
    c.beginPath();
    c.moveTo(-50, -48);
    c.lineTo(reach - 20, -48);
    c.lineTo(reach - 20, -14);
    c.lineTo(reach, 0);
    c.lineTo(reach - 20, 14);
    c.lineTo(reach - 20, 48);
    c.lineTo(-50, 48);
    c.closePath();
    c.restore();
    c.clip();
    c.globalAlpha *= Math.min(1, f * 2);
    c.save();
    c.clip(clip, "evenodd");
    c.clip(guards[index]);
    c.drawImage(image, sx, sy, sw, sh, 0, 0, CELL_REF, CELL_REF);
    c.restore();
    drawHeldBlade(c, sheet, index, style, player, lite, weapon);
    c.restore();
    bladeGlint(c, b, reach, f, lite);
    if (!lite && !echo && player?.peace >= 3) returnLight(c,b,reach,f);
  } else drawHeldBlade(c, sheet, index, style, player, lite, weapon);
}

// Preserved from the previous rig:
//  - deterministic priority state machine, smoothed pose blending and six clamped
//    spring-damper secondary joints;
//  - ground-synchronised gait phase, shadow, terrain hooks and idle micro-interactions;
//  - 5-stage appearance separation (appearance never changes combat abilities);
//  - the playable Stage-5 Astral Dragon avatar renderer below.
//
// Added in this refactor:
//  - 27 animation states (five combo strikes, charge attack, guard, dodge, perfected
//    counter, hit, knockback, death, flight, aerial raid, landing, cast, victory, rest
//    and nurture interaction);
//  - 8-direction locomotion (side / three-quarter front / three-quarter back);
//  - per-frame ground anchors so feet never float, slide or pop in scale;
//  - natural blink overlay, body sway and breathing layered over the illustrated frames;
//  - five distinct appearance treatments around the same atlas character.

export const RIG_LAYERS = Object.freeze([
  "backHair",
  "tail",
  "wingL",
  "wingR",
  "backSkirt",
  "legL",
  "shoeL",
  "legR",
  "shoeR",
  "armBack",
  "torso",
  "frontSkirt",
  "ribbonL",
  "ribbonR",
  "head",
  "face",
  "eyes",
  "eyelids",
  "mouth",
  "horns",
  "sideHairL",
  "sideHairR",
  "frontHair",
  "armFront",
  "forearmFront",
  "handFront",
  "weapon",
  "charm",
]);

// Keep the original 23 indices stable (Attack1..Attack5 must stay at 8..12) and
// append the refactor's four new states for compatibility with 1.5.0 tests/saves.
export const ANIM_STATES = Object.freeze([
  "Idle",
  "Blink",
  "Walk",
  "Run",
  "Start",
  "Stop",
  "Turn",
  "Dash",
  "Attack1",
  "Attack2",
  "Attack3",
  "Attack4",
  "Attack5",
  "Charge",
  "Guard",
  "Counter",
  "Hit",
  "Knockback",
  "Cast",
  "Fly",
  "Land",
  "Victory",
  "Rest",
  "Aerial",
  "ChargeAttack",
  "Death",
  "Interact",
]);

export const IDLE_INTERACTIONS = Object.freeze([
  "blink",
  "fixHair",
  "yawn",
  "lookPet",
  "flapWings",
  "playStarlight",
  "lookAround",
]);

const FEATURED_GESTURES = ["fixHair","stretch","touchHorn"];
const QUIET_GESTURES = ["rubEyes","catchDrop","sit","chaseStar"];
const idleDuration=name=>name==="blink"?.35:name==="sit"?5.3:name==="chaseStar"?2.55:1.7;
const SOLO_GESTURES = IDLE_INTERACTIONS.filter(name => name !== "lookPet");

// Five-stage appearance looks. These only affect presentation (palette/effects/
// portraits), never chance-to-hit, attributes or unlocked abilities.
export const LUMI_STAGE_LOOKS = Object.freeze({
  1: {
    id: 1,
    key: "hatchling",
    name: "初生幼龙",
    aura: "#cfe4ff",
    accent: "#fff3bd",
    desc: "银白长发与稚嫩龙角，轻盈星屑环绕，动作灵动可爱。",
  },
  2: {
    id: 2,
    key: "starlight",
    name: "星辉觉醒",
    aura: "#d6a2ff",
    accent: "#ffe9a8",
    desc: "紫色星尘自龙角与翼尖散落，眸中星芒初亮。",
  },
  3: {
    id: 3,
    key: "moonwing",
    name: "月华翼龙",
    aura: "#9fe4ff",
    accent: "#dfe9ff",
    desc: "月轮与冷蓝晶辉覆上翼面，银发梢晕开淡紫月色。",
  },
  4: {
    id: 4,
    key: "astral_princess",
    name: "星穹龙姬",
    aura: "#ffd987",
    accent: "#e9b8ff",
    desc: "金色星环缓缓旋转，紫金星辉勾勒龙姬威仪。",
  },
  5: {
    id: 5,
    key: "eternal_star",
    name: "永夜星神",
    aura: "#ffd88a",
    accent: "#b48cff",
    desc: "银河翼辉铺展，神圣光环与星辰深瞳辉映永夜。",
  },
});

// The atlas cell is 313.5 px on a 1254 px sheet. Anchors below are expressed in a
// 314×314 reference cell so we can map any frame's ground contact to world (0, 0).
export const RIG_BASE_CELL = 128; // world px of one 314-cell at scale 1
const CELL_REF = 314;
const SHEET_CELLS = 4;

const FRAME_META = Object.freeze({
  lumi: Object.freeze([
    // r0: side run cycle (native facing right)
    { ax: 176, ay: 291, base: 1 },
    { ax: 178, ay: 292, base: 1 },
    { ax: 164, ay: 290, base: 1 },
    { ax: 178, ay: 291, base: 1 },
    // r1: front idle / talking loop
    { ax: 160, ay: 291, base: 1 },
    { ax: 160, ay: 291, base: 1 },
    { ax: 160, ay: 290, base: 1 },
    { ax: 160, ay: 290, base: 1 },
    // r2: back-view run cycle (moving away from camera)
    { ax: 160, ay: 294, base: 1 },
    { ax: 160, ay: 288, base: 1 },
    { ax: 162, ay: 294, base: 1 },
    { ax: 164, ay: 292, base: 1 },
    // r3: overhead windup / lunge / low thrust / airborne
    { ax: 160, ay: 294, base: 1 },
    { ax: 160, ay: 293, base: 1 },
    { ax: 160, ay: 290, base: 1 },
    { ax: 150, ay: 286, base: 1 },
  ]),
  combat: Object.freeze([
    // r0: guard stance (native left), rush slash, lunge thrust, follow-through
    { ax: 164, ay: 288, base: -1 },
    { ax: 158, ay: 288, base: 1 },
    { ax: 155, ay: 286, base: 1 },
    { ax: 150, ay: 288, base: 1 },
    // r1: ready crouch, rising slash, overhead windup, airborne slash (native left)
    { ax: 160, ay: 294, base: 1 },
    { ax: 160, ay: 295, base: 1 },
    { ax: 160, ay: 294, base: 1 },
    { ax: 160, ay: 276, base: -1 },
    // r2: overhead strike, spin, downward cut, low recovery
    { ax: 164, ay: 290, base: 1 },
    { ax: 150, ay: 290, base: 1 },
    { ax: 150, ay: 290, base: 1 },
    { ax: 160, ay: 288, base: 1 },
    // r3: forward dive (native left), roll/dive right, prayer/cast, victory
    { ax: 160, ay: 278, base: -1 },
    { ax: 160, ay: 286, base: 1 },
    { ax: 160, ay: 288, base: 1 },
    { ax: 156, ay: 294, base: 1 },
  ]),
});

// Locomotion rows mapped to .webp cell indices.
const ROW_FRAMES = Object.freeze({
  side: Object.freeze([0, 1, 2, 3]),
  back: Object.freeze([8, 9, 10, 11]),
  front: Object.freeze([4, 5, 6, 7]),
});

const EMPTY_GAIT = Object.freeze({
  speed: 0,
  phase: 0,
  lean: 0,
  rebound: 0,
  turn: 0,
  amplitude: 0,
  bob: 0,
  stretch: 1,
  shadow: 1,
});

const STAR_SEEDS = Object.freeze([
  [0.15, 0.42, 0.7],
  [0.31, 0.18, 1.15],
  [0.48, 0.55, 0.55],
  [0.66, 0.25, 0.95],
  [0.82, 0.48, 0.8],
  [0.25, 0.7, 0.6],
  [0.58, 0.78, 0.9],
  [0.88, 0.68, 0.75],
  [0.08, 0.82, 0.85],
  [0.73, 0.09, 0.65],
]);

// Stage-3 crystal wing glints (dx, dy, size, rotation). Kept static so the hot loop
// never allocates a fresh decoration table per frame.
const STAGE3_CRYSTALS = Object.freeze([
  [-48, -50, 6.2, 0.78],
  [-32, -36, 4.2, 0.78],
  [-55, -68, 3.6, 0.78],
  [48, -50, 6.2, 0.78],
  [32, -36, 4.2, 0.78],
  [55, -68, 3.6, 0.78],
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

class SpringJoint {
  constructor(stiffness = 140, damping = 16, maxAngle = 0.65) {
    this.value = 0;
    this.vel = 0;
    this.stiffness = stiffness;
    this.damping = damping;
    this.maxAngle = maxAngle;
  }

  step(target, dt) {
    const h = Math.min(0.033, Math.max(0, dt));
    if (h <= 0) return this.value;
    const clampedTarget = clamp(target, -this.maxAngle, this.maxAngle);
    const acc = (clampedTarget - this.value) * this.stiffness - this.vel * this.damping;
    this.vel = clamp(this.vel + acc * h, -8, 8);
    this.value = clamp(this.value + this.vel * h, -this.maxAngle, this.maxAngle);
    return this.value;
  }

  reset() {
    this.value = 0;
    this.vel = 0;
  }
}

// Classify the actual movement vector into 8 directions while preserving the last
// facing when standing still. Side / three-quarter-back / three-quarter-front rows
// cover all eight compass directions without scaling or rotating the character.
export function resolveMoveDirection(p = {}, out = {}) {
  let dx = p.dir && Number.isFinite(p.dir.x) ? p.dir.x : 0;
  let dy = p.dir && Number.isFinite(p.dir.y) ? p.dir.y : 1;
  const vx = Number.isFinite(p.vx) ? p.vx : 0;
  const vy = Number.isFinite(p.vy) ? p.vy : 0;
  if (Math.hypot(vx, vy) > 6) {
    dx = vx;
    dy = vy;
  }
  const len = Math.hypot(dx, dy);
  if (len < 1e-4) {
    dx = 0;
    dy = 1;
  } else {
    dx /= len;
    dy /= len;
  }
  let row = "side";
  if (dy < -0.66) row = "back";
  else if (dy > 0.66) row = "front";
  let face = p.face === -1 ? -1 : 1;
  if (row === "side") {
    if (dx < -0.12) face = -1;
    else if (dx > 0.12) face = 1;
  } else if (Math.abs(dx) > .34) face = Math.sign(dx);
  out.row = row; out.face = face; out.dx = dx; out.dy = dy;
  out.bearing = (Math.round(Math.atan2(dy, dx) * 4 / Math.PI) + 8) % 8;
  return out;
}

function pickFrame(out, sh, idx) {
  const meta = FRAME_META[sh][idx];
  out.sheet = sh;
  out.index = idx;
  out.ax = meta.ax;
  out.ay = meta.ay;
  out.base = meta.base;
}

// Pure animation sampler: state + player fields -> atlas frame + grounding + motion
// accents. Shared by the live renderer, the hero showcase and unit tests. When `out`
// is supplied it is mutated in place, keeping steady-state allocations minimal.
export function sampleLumiFrame(state, p = {}, stateTime = 0, opts = {}, out = null) {
  const o = out || {};
  const t = Number.isFinite(opts.time) ? opts.time : stateTime;
  const g = p.gait || EMPTY_GAIT;
  const appearance = clamp(Number(opts.appearance) || 1, 1, 5);
  const face = p.face === -1 ? -1 : 1;
  const gesture =
    state === "Interact"
      ? opts.gesture || opts.idleAction || "lookAround"
      : opts.idleAction || opts.gesture || null;
  const petSide = opts.petSide === 1 ? 1 : -1;
  const ap = clamp(Number.isFinite(opts.actionProgress) ? opts.actionProgress : 0.5, 0, 1);
  const env = Math.sin(ap * Math.PI);

  let useFace = face;
  let row = "front";
  let lift = 0;
  let tilt = 0;
  let alpha = 1;
  let squashY = 1;
  let blink = false;
  let fx = "";
  let clip = String(state || "Idle").toLowerCase();

  const setActionPose = () => {
    // Nurture / idle micro-interactions are built from existing illustrated poses
    // plus small grounded shifts and light accents; no body parts are invented.
    const name = gesture || "lookAround";
    if (name === "yawn") {
      if (p.drawn < 1) {
        pickFrame(o, "lumi", opts.planted ? 7 : 5);
        blink = true;
        squashY = 1 + .024 * env;
      } else {
        pickFrame(o, "combat", 14);
        lift = 1 + env * 2;
      }
      tilt = 0.02 * env;
      fx = "yawn";
      return true;
    }
    if (name === "fixHair" || name === "stretch" || name === "touchHorn" || QUIET_GESTURES.includes(name)) {
      pickFrame(o, "lumi", opts.planted ? 7 : ap < 0.5 ? 5 : 6);
      tilt = 0.055 * env;
      fx = name==="fixHair"?"hair":name;
      return true;
    }
    if (name === "lookPet") {
      pickFrame(o, "lumi", !opts.planted && ap < 0.5 ? 6 : 7);
      tilt = 0.07 * env * petSide;
      fx = "look";
      return true;
    }
    if (name === "flapWings") {
      pickFrame(o, "lumi", ap < 0.5 ? 4 : 5);
      lift = env * 5;
      tilt = 0.02 * Math.sin(t * 6);
      fx = "wings";
      return true;
    }
    if (name === "playStarlight") {
      pickFrame(o, "lumi", 6);
      lift = env * 1.5;
      tilt = 0.03 * env;
      fx = "starlight";
      return true;
    }
    if (name === "blink") {
      pickFrame(o, "lumi", opts.planted ? 7 : 4);
      blink = true;
      return true;
    }
    if (name === "lookAround") {
      pickFrame(o, "lumi", opts.planted ? 7 : ap < 0.34 ? 4 : ap < 0.68 ? 7 : 4);
      tilt = Math.sin(ap * Math.PI * 2) * 0.07 * env;
      fx = "look";
      return true;
    }
    return false;
  };

  const idleLoop = () => {
    // Live feet are planted. The original four-frame loop remains available
    // to atlas showcases that explicitly cycle through the artwork.
    pickFrame(o, "lumi", opts.planted ? 7 : 4 + (Math.floor(t / 0.52) % 4 + 4) % 4);
    useFace = 1;
    const breath = Math.sin(t * 2.35 - .35 * Math.cos(t * 2.35));
    tilt = Math.sin(t * 1.7) * .012 + .005 * Math.sin(t * 3.1);
    squashY = 1 + .011 * breath + .002 * Math.sin(t * 4.7);
    if (appearance >= 5) {
      // The showcase floats. A grounded traveller keeps both boots planted,
      // even in the fifth form, so that braking doesn't end with a jump.
      if (!p.dir) lift = 6 + Math.sin(t * 2.0) * 2.5;
      tilt += Math.sin(t * 1.2) * 0.012;
    }
    blink = true;
    fx = appearance >= 5 ? "divineIdle" : "";
    clip = "idle";
  };

  if (state === "Death") {
    const u = clamp(stateTime / 0.58, 0, 1);
    const ease = smooth(u);
    if (u < 0.24) {
      pickFrame(o, "combat", 13);
      lift = 10 * (1 - u / 0.24);
      tilt = -0.3 * face;
    } else {
      pickFrame(o, "combat", 14);
      tilt = -1.02 * face * ease;
      alpha = 1 - 0.22 * ease;
      squashY = 1 - 0.06 * ease;
    }
    useFace = face;
    fx = "death";
    clip = "death";
  } else if (state === "Idle" || state === "Blink" || state === "Interact") {
    if (gesture && setActionPose()) {
      useFace = 1;
      row = "front";
      blink = o.sheet === "lumi" && o.index >= 4 && o.index <= 7;
      if (state === "Interact") clip = "interact";
    } else {
      idleLoop();
    }
    row = "front";
  } else if (state === "Walk" || state === "Run" || state === "Start") {
    const dir = resolveMoveDirection(p, opts.direction);
    const frames = ROW_FRAMES[dir.row];
    const cycle = ((((g.phase || 0) * 2) % 4) + 4) % 4;
    const fi = Math.floor(cycle);
    pickFrame(o, "lumi", frames[fi]);
    useFace = dir.face;
    row = dir.row;
    // The world transform rotates *before* it flips the sprite. Lean must
    // retain its sign, even when the player reverses within a single step.
    const speed = clamp(g.speed || 0, 0, 1.2);
    const stride = Math.sin((g.phase || 0) * Math.PI);
    const lean = clamp(g.lean || 0, -.115, .115);
    tilt = dir.dx * (.028 * speed + (state === "Start" ? .037 * Math.exp(-stateTime*20) : 0)) +
      lean * .54 + stride * speed * (row === "side" ? .009 * dir.face : .017);
    // Profile cels 1 and 3 are flat-footed. Lift only through the passing
    // poses and ease down before the next sole touches the ground.
    const passing = Math.max(0, Math.sin(cycle*Math.PI));
    lift = passing * passing * speed * (row === "side" ? 1.9 : .85);
    squashY = 1 + (clamp(g.stretch || 1, 0.9, 1.1) - 1) * 0.55;
    fx = "run";
    clip = state.toLowerCase();
  } else if ((state === "Stop" || state === "Turn") && p.drawn < 1) {
    const dir = resolveMoveDirection(p, opts.direction);
    const turning = state === "Turn";
    row = dir.row;
    useFace = dir.face;
    pickFrame(o, "lumi", ROW_FRAMES[row][row === "front" ? 3 : 1]);
    tilt = (turning ? .064 : -.045) * dir.dx * Math.exp(-stateTime*11);
    squashY = 1 - .042*Math.exp(-stateTime*12);
    fx = turning ? "turn" : "brake";
  } else if (state === "Stop") {
    pickFrame(o, "combat", 4);
    useFace = face;
    tilt = -0.07 * face;
    squashY = 0.98;
    fx = "brake";
    clip = "stop";
  } else if (state === "Turn") {
    pickFrame(o, "combat", 9);
    useFace = face;
    tilt = 0.05 * face;
    fx = "turn";
    clip = "turn";
    row = "back";
  } else if (state === "Dash") {
    useFace = face;
    if (p.art === "pierce") {
      const u = clamp((p.artTime || 0) / 0.365, 0, 1);
      if (u < 0.28) pickFrame(o, "combat", 0);
      else if (u < 0.72) pickFrame(o, "combat", 12);
      else pickFrame(o, "combat", 3);
      tilt = 0.2 * face;
      lift = u > 0.24 && u < 0.8 ? 8 : 0;
      fx = "pierce";
    } else {
      const u = 1 - clamp((p.dash || 0) / 0.165, 0, 1);
      pickFrame(o, "combat", u < 0.2 ? 4 : 13);
      tilt = 0.1 * face;
      lift = u < 0.82 ? 4 : 0;
      fx = "dodge";
    }
    clip = "dash";
  } else if (state === "Attack1" || state === "Attack2" || state === "Attack3" || state === "Attack4" || state === "Attack5") {
    const u = p.attack > 0 ? clamp(1 - p.attack / Math.max(0.05, p.total || 0.25), 0, 1) : 1;
    const k = clamp(p.combo || 0, 0, 4);
    useFace = face;
    if (k === 0) {
      if (u < 0.16) pickFrame(o, "combat", 4);
      else if (u < 0.4) pickFrame(o, "combat", 1);
      else if (u < 0.68) pickFrame(o, "combat", 10);
      else pickFrame(o, "combat", 3);
      tilt = 0.1 + 0.08 * Math.sin(u * Math.PI);
    } else if (k === 1) {
      if (u < 0.16) pickFrame(o, "combat", 4);
      else if (u < 0.42) pickFrame(o, "combat", 5);
      else if (u < 0.68) pickFrame(o, "combat", 6);
      else pickFrame(o, "combat", 4);
      lift = u > 0.16 && u < 0.56 ? 7 * Math.sin(((u - 0.16) / 0.4) * Math.PI) : 0;
      tilt = 0.08 - 0.2 * Math.sin(u * Math.PI);
    } else if (k === 2) {
      if (u < 0.18) pickFrame(o, "combat", 0);
      else if (u < 0.76) pickFrame(o, "combat", 2);
      else pickFrame(o, "combat", 3);
      tilt = 0.16 + 0.06 * Math.sin(u * Math.PI);
    } else if (k === 3) {
      if (u < 0.16) pickFrame(o, "combat", 13);
      else if (u < 0.42) pickFrame(o, "combat", 9);
      else if (u < 0.7) pickFrame(o, "combat", 8);
      else pickFrame(o, "combat", 11);
      tilt = Math.sin(u * Math.PI * 2) * 0.17;
      lift = u > 0.16 && u < 0.72 ? 4 : 0;
    } else if (p.forge217?.hits?.[p.ars?.weapon] >= FINISH_AT) {
      const w=p.ars.weapon;
      const pre=p.hit ?? (u<.455);
      const beat=pre?(u<.20?0:1):u<.62?2:u<.81?3:4;
      pickFrame(o,"combat",FINISH_CELS[w][beat]);
      const arc=Math.sin(Math.PI*clamp((u-.09)/.75,0,1));
      const load=w===5?-.17:w===3?.03:-.095;
      lift=FINISH_LIFT[w]*(w===5?Math.sin(Math.PI*clamp(u/.54,0,1)):arc);
      tilt=(pre?load:FINISH_LEAN[w])*face*arc;
      squashY=w===5?1-.056*Math.sin(Math.PI*clamp((u-.46)/.35,0,1)):1;
    } else {
      if (u < 0.22) pickFrame(o, "lumi", 12);
      else if (p.hit ?? (u < 0.455)) pickFrame(o, "combat", 8);
      else if (u < 0.74) pickFrame(o, "combat", 10);
      else pickFrame(o, "combat", 11);
      tilt = u < 0.22 ? -0.12 : 0.24 * Math.sin(clamp((u - 0.22) / 0.6, 0, 1) * Math.PI);
      lift = u > 0.3 && u < 0.74 ? 8 * Math.sin(((u - 0.3) / 0.44) * Math.PI) : 0;
    }
    fx = "attack";
    clip = state.toLowerCase();
  } else if (state === "ChargeAttack") {
    const u = p.attack > 0 ? clamp(1 - p.attack / Math.max(0.05, p.total || 0.22), 0, 1) : 1;
    useFace = face;
    if (u < 0.22) pickFrame(o, "lumi", 12);
    else if (u < 0.5) pickFrame(o, "combat", 8);
    else if (u < 0.76) pickFrame(o, "combat", 10);
    else pickFrame(o, "combat", 11);
    tilt = u < 0.22 ? -0.14 * face : 0.26 * face * Math.sin(clamp((u - 0.22) / 0.58, 0, 1) * Math.PI);
    lift = u > 0.24 && u < 0.76 ? 9 * Math.sin(((u - 0.24) / 0.52) * Math.PI) : 0;
    fx = "chargeAttack";
    clip = "chargeattack";
  } else if (state === "Charge") {
    pickFrame(o, "combat", 14);
    useFace = 1;
    lift = 4 + Math.sin(t * 5.2) * 1.8;
    tilt = Math.sin(t * 2.1) * 0.022;
    squashY = 1 + Math.sin(t * 6.2) * 0.012;
    fx = "charge";
    clip = "charge";
    row = "front";
  } else if (state === "Guard") {
    pickFrame(o, "combat", 0);
    useFace = face;
    tilt = -0.03 * face + Math.sin(t * 2.4) * 0.012;
    squashY = 1 + Math.sin(t * 2.4) * 0.008;
    fx = "guard";
    clip = "guard";
  } else if (state === "Counter") {
    const u = 1 - clamp((p.counterAnim || 0) / 0.35, 0, 1);
    useFace = face;
    if (u < 0.28) pickFrame(o, "combat", 0);
    else if (u < 0.58) pickFrame(o, "combat", 5);
    else if (u < 0.84) pickFrame(o, "combat", 8);
    else pickFrame(o, "combat", 3);
    tilt = u < 0.28 ? -0.06 : 0.15 * Math.sin(u * Math.PI);
    lift = u >= 0.28 && u < 0.7 ? 5 * Math.sin(((u - 0.28) / 0.42) * Math.PI) : 0;
    fx = "counter";
    clip = "counter";
  } else if (state === "Hit") {
    pickFrame(o, "combat", 0);
    useFace = face;
    tilt = -0.17 * face;
    lift = 2;
    fx = "hit";
    clip = "hit";
  } else if (state === "Knockback") {
    pickFrame(o, "combat", 13);
    useFace = face;
    tilt = -0.3 * face;
    lift = 11;
    alpha = 0.95;
    fx = "knockback";
    clip = "knockback";
  } else if (state === "Cast") {
    pickFrame(o, "combat", 14);
    useFace = 1;
    lift = 5 + Math.sin(t * 5) * 2;
    tilt = Math.sin(t * 2) * 0.02;
    fx = "cast";
    clip = "cast";
    row = "front";
  } else if (state === "Fly") {
    const dir = resolveMoveDirection(p, opts.direction);
    row = Math.hypot(p.vx||0,p.vy||0) > 6 ? dir.row : "front";
    if (row === "side") pickFrame(o, "lumi", 15);
    else pickFrame(o, "lumi", row === "back" ? 10 : 6);
    useFace = dir.face;
    lift = 18 + clamp(p.flyHeight || 0, 0, 40) * 1.15 + Math.sin(t * 3.6) * 3;
    tilt = (row === "side" ? .085*useFace : 0) + Math.sin(t*3.6)*.025;
    fx = "fly";
    clip = "fly";
  } else if (state === "Aerial") {
    const u = 1 - clamp((p.airRaid || 0) / 0.34, 0, 1);
    useFace = face;
    if (u < 0.3) pickFrame(o, "combat", 7);
    else if (u < 0.66) pickFrame(o, "combat", 12);
    else pickFrame(o, "combat", 13);
    lift = 10 + (1 - u) * 26;
    tilt = 0.32 * face;
    fx = "aerial";
    clip = "aerial";
  } else if (state === "Land") {
    useFace = face;
    if ((p.landTimer || 0) > 0.16) {
      pickFrame(o, "combat", 13);
      lift = 4;
      tilt = 0.12 * face;
    } else {
      pickFrame(o, "combat", 4);
      tilt = 0.04 * face;
      squashY = 0.985;
    }
    fx = "land";
    clip = "land";
  } else if (state === "Victory") {
    pickFrame(o, "combat", 15);
    useFace = 1;
    lift = Math.abs(Math.sin(t * 4.5)) * 5;
    tilt = Math.sin(t * 2.2) * 0.03;
    fx = "victory";
    clip = "victory";
    row = "front";
  } else if (state === "Rest") {
    pickFrame(o, "combat", 14);
    useFace = 1;
    lift = 1 + Math.sin(t * 1.9) * 1.2;
    tilt = 0.02 * Math.sin(t * 1.4);
    squashY = 1 + Math.sin(t * 1.9) * 0.01;
    fx = "rest";
    clip = "rest";
    row = "front";
  } else {
    idleLoop();
    row = "front";
  }

  o.face = useFace;
  o.flip = useFace * o.base;
  o.row = row;
  o.clip = clip;
  o.lift = lift;
  o.tilt = tilt;
  o.alpha = alpha;
  o.squashY = squashY;
  o.blink = blink;
  o.fx = fx;
  return o;
}

// ---------------------------------------------------------------------------
// Stage-specific presentation. Every stage reads the same baked atlas frames;
// differences come from light, halos, crystal glints, galaxy wing aura and star
// dust so the illustrated character is never duplicated or repainted.
// ---------------------------------------------------------------------------
const auraCache = new Map();

function getAura(stage) {
  if (typeof document === "undefined") return null;
  if (auraCache.has(stage)) return auraCache.get(stage);
  const cv = document.createElement("canvas");
  cv.width = cv.height = 160;
  const g = cv.getContext("2d");
  const grad = g.createRadialGradient(80, 80, 0, 80, 80, 80);
  const palettes = {
    1: ["rgba(214,236,255,0.72)", "rgba(186,168,255,0.26)", "rgba(186,168,255,0)"],
    2: ["rgba(236,196,255,0.86)", "rgba(140,86,255,0.36)", "rgba(140,86,255,0)"],
    3: ["rgba(196,240,255,0.86)", "rgba(106,164,255,0.34)", "rgba(106,164,255,0)"],
    4: ["rgba(255,236,178,0.9)", "rgba(190,112,255,0.36)", "rgba(190,112,255,0)"],
    5: ["rgba(255,226,160,0.86)", "rgba(150,92,255,0.4)", "rgba(74,52,180,0)"],
  };
  const pal = palettes[stage] || palettes[1];
  grad.addColorStop(0, pal[0]);
  grad.addColorStop(0.46, pal[1]);
  grad.addColorStop(1, pal[2]);
  g.fillStyle = grad;
  g.fillRect(0, 0, 160, 160);
  auraCache.set(stage, cv);
  return cv;
}

function star4(c, x, y, r, color, alpha = 1) {
  if (r <= 0 || alpha <= 0.01) return;
  c.save();
  c.globalAlpha *= alpha;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y);
  c.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r);
  c.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y);
  c.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r);
  c.fill();
  c.restore();
}

function drawCrescent(c, x, y, r, rot, fill, alpha) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.globalAlpha *= alpha;
  c.fillStyle = fill;
  c.beginPath();
  c.arc(0, 0, r, 0.36 * Math.PI, 1.64 * Math.PI, false);
  c.arc(r * 0.4, -r * 0.08, r * 0.82, 1.52 * Math.PI, 0.46 * Math.PI, true);
  c.closePath();
  c.fill();
  c.restore();
}

function drawStageBackdrop(c, stg, s, t, preview, stageAura = null) {
  const aura = getAura(stg);
  // Soft additive aura + drifting stardust. Kept moderate so bright maps (town at
  // noon, golden plaza) do not white-out; the stage-defining shapes below use
  // normal compositing with dark under-strokes so they read on any background.
  c.save();
  c.globalCompositeOperation = "lighter";
  if (aura) {
    c.globalAlpha = preview ? 0.62 : stg >= 4 ? 0.42 : 0.36;
    // Top stays at -150*s and the soft aura ends 10*s below the feet anchor so the
    // stage-5 halo/aura clears both the top and bottom edges of compact showcase
    // canvases; halo, rays and crown star all sit inside this envelope.
    c.drawImage(aura, -94 * s, -150 * s, 188 * s, 160 * s);
  }
  if (stg === 2) {
    for (let i = 0; i < 7; i++) {
      const a = t * 0.62 + i * 0.898;
      const rr = (38 + (i % 3) * 9) * s;
      c.globalAlpha = 0.45 + 0.3 * Math.sin(t * 2.4 + i * 1.7);
      c.fillStyle = i % 2 ? "#f4d7ff" : "#b58bff";
      c.beginPath();
      c.arc(Math.cos(a) * rr - 8 * s, -67 * s + Math.sin(a) * 21 * s, (1.7 + (i % 3) * 0.7) * s, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.restore();

  if (wingsReady(stg)) return;
  // Fallback for renderers without a prepared material cache.
  // Stage 3-5 generated wing-light art (art/lumi_aura_stageN.webp) sits directly behind
  // the atlas character. It uses normal compositing so the illustration keeps its own
  // colours on both dark and bright maps. When a loaded image is available it replaces
  // the procedural moon/crystal, star-ring and galaxy+halo shapes below; a missing,
  // still-loading or zero-width image falls back to those procedural shapes.
  const stageAuraImg = stg >= 3 && stageAura && stageAura.width > 0 ? stageAura : null;
  if (stageAuraImg) {
    c.save();
    c.globalCompositeOperation = "source-over";
    c.globalAlpha *= preview ? 0.96 : 0.9;
    c.drawImage(stageAuraImg, -94 * s, -150 * s, 188 * s, 146.2 * s);
    c.restore();
  } else if (stg === 3) {
    // Cold blue moon halo + crescent + crystal glints along the existing wings.
    c.save();
    c.strokeStyle = "rgba(76,74,164,0.38)";
    c.lineWidth = 5 * s;
    c.beginPath();
    c.arc(-42 * s, -82 * s, 29 * s, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = "rgba(196,240,255,0.66)";
    c.lineWidth = 1.6 * s;
    c.setLineDash([9 * s, 8 * s]);
    c.beginPath();
    c.arc(-42 * s, -82 * s, 29 * s, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    c.restore();
    drawCrescent(c, -44 * s, -83 * s, 23 * s, -0.35 + Math.sin(t * 0.7) * 0.08, "rgba(58,60,142,0.6)", 0.85);
    drawCrescent(c, -45.6 * s, -84.6 * s, 23 * s, -0.35 + Math.sin(t * 0.7) * 0.08, "rgba(210,246,255,0.95)", 0.95);
    for (const [sx, sy, sz, rot] of STAGE3_CRYSTALS) {
      c.save();
      c.translate(sx * s, sy * s);
      c.rotate(rot);
      c.fillStyle = "rgba(52,70,140,0.5)";
      c.beginPath();
      c.moveTo(0, -(sz + 1.6) * s);
      c.lineTo((sz + 1.6) * 0.62 * s, 0);
      c.lineTo(0, (sz + 1.6) * s);
      c.lineTo(-(sz + 1.6) * 0.62 * s, 0);
      c.closePath();
      c.fill();
      c.fillStyle = sz > 5 ? "rgba(226,250,255,0.98)" : "rgba(168,216,255,0.92)";
      c.beginPath();
      c.moveTo(0, -sz * s);
      c.lineTo(sz * 0.62 * s, 0);
      c.lineTo(0, sz * s);
      c.lineTo(-sz * 0.62 * s, 0);
      c.closePath();
      c.fill();
      c.restore();
    }
  } else if (stg === 4) {
    // Rotating golden star ring behind the torso (dark under-stroke keeps it legible
    // over the bright plaza, gold arc + violet inner ring + eight star nodes).
    c.save();
    c.translate(0, -64 * s);
    c.rotate(t * 0.42);
    c.strokeStyle = "rgba(58,34,102,0.5)";
    c.lineWidth = 5 * s;
    c.beginPath();
    c.arc(0, 0, 50 * s, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = "rgba(255,218,126,0.96)";
    c.lineWidth = 2.4 * s;
    c.setLineDash([16 * s, 9 * s]);
    c.beginPath();
    c.arc(0, 0, 50 * s, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    c.strokeStyle = "rgba(70,42,120,0.42)";
    c.lineWidth = 3.6 * s;
    c.beginPath();
    c.arc(0, 0, 39 * s, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = "rgba(212,174,255,0.9)";
    c.lineWidth = 1.5 * s;
    c.beginPath();
    c.arc(0, 0, 39 * s, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const x = Math.cos(a) * 50 * s;
      const y = Math.sin(a) * 50 * s;
      star4(c, x + 1.2 * s, y + 1.2 * s, (i % 2 ? 5.2 : 7) * s, "rgba(64,38,108,0.55)", 0.9);
      star4(c, x, y, (i % 2 ? 4.8 : 6.4) * s, i % 2 ? "#f3d6ff" : "#ffe9a4", 0.98);
    }
    c.restore();
  } else if (stg === 5) {
    // Galaxy wing aura following the existing wing span: deep violet under-glow +
    // cyan/gold aurora filaments. Never a second pair of wings.
    c.save();
    c.translate(0, -66 * s);
    c.lineCap = "round";
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const spread = 26 + k * 13;
        const rise = 18 + k * 10;
        c.strokeStyle = "rgba(58,32,118,0.32)";
        c.lineWidth = (13 - k * 2) * s;
        c.beginPath();
        c.moveTo(side * 8 * s, 10 * s);
        c.quadraticCurveTo(side * spread * 0.8 * s, (rise - 24) * s, side * (spread + 32) * s, (rise - 4) * s);
        c.stroke();
      }
    }
    c.globalCompositeOperation = "lighter";
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const spread = 26 + k * 13;
        const rise = 18 + k * 10;
        c.strokeStyle =
          k % 2 ? "rgba(255,214,128,0.42)" : k === 0 ? "rgba(196,160,255,0.56)" : "rgba(110,216,255,0.44)";
        c.lineWidth = (7 - k * 1.15) * s;
        c.beginPath();
        c.moveTo(side * 8 * s, 10 * s);
        c.quadraticCurveTo(side * spread * 0.8 * s, (rise - 24) * s, side * (spread + 32) * s, (rise - 4) * s);
        c.stroke();
      }
    }
    c.globalCompositeOperation = "source-over";
    for (let i = 0; i < 9; i++) {
      const side = i % 2 ? 1 : -1;
      const a = t * 0.55 + i * 0.67;
      const x = side * (33 + (i % 4) * 12) * s + Math.sin(a) * 4 * s;
      const y = -(42 + (i % 3) * 13) * s + Math.cos(a * 1.3) * 4 * s;
      star4(c, x, y, (2.9 + (i % 3) * 1) * s, i % 3 ? "#fff0b8" : "#e2cfff", 0.95);
    }
    c.restore();
    // Sacred layered halo: dark under-stroke, double gold rings, twelve rays + crown star.
    c.save();
    c.translate(0, -90 * s);
    c.rotate(-t * 0.22);
    c.strokeStyle = "rgba(58,34,102,0.55)";
    c.lineWidth = 5.4 * s;
    c.beginPath();
    c.arc(0, 0, 34 * s, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = "rgba(255,224,148,0.98)";
    c.lineWidth = 2.6 * s;
    c.beginPath();
    c.arc(0, 0, 34 * s, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = "rgba(255,244,208,0.8)";
    c.lineWidth = 1.4 * s;
    c.setLineDash([7 * s, 6 * s]);
    c.beginPath();
    c.arc(0, 0, 41 * s, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      c.strokeStyle = "rgba(58,34,102,0.42)";
      c.lineWidth = 3.4 * s;
      c.beginPath();
      c.moveTo(Math.cos(a) * 35 * s, Math.sin(a) * 35 * s);
      c.lineTo(Math.cos(a) * (i % 2 ? 46 : 42) * s, Math.sin(a) * (i % 2 ? 46 : 42) * s);
      c.stroke();
      c.strokeStyle = "rgba(255,232,168,0.94)";
      c.lineWidth = 1.6 * s;
      c.beginPath();
      c.moveTo(Math.cos(a) * 35 * s, Math.sin(a) * 35 * s);
      c.lineTo(Math.cos(a) * (i % 2 ? 46 : 42) * s, Math.sin(a) * (i % 2 ? 46 : 42) * s);
      c.stroke();
    }
    star4(c, 0, -47 * s, 8.5 * s, "rgba(64,38,108,0.5)", 0.9);
    star4(c, 0, -47 * s, 7 * s, "#fff3bd", 1);
    c.restore();
  } else if (stg === 1 && preview) {
    star4(c, -46 * s, -78 * s, 4.5 * s, "#fff4c9", 0.86);
    star4(c, 40 * s, -38 * s, 3.2 * s, "#d9ecff", 0.72);
  }
}

const magicColors = ["#ffe8a8", "#d9b8ff", "#b7e8ff"];
function drawStageFront(c, stg, s, t, preview, fx, flip) {
  // Floating star motes / stage sparkles in front of the character.
  if (stg >= 2) {
    const count = preview ? 8 : stg >= 4 ? 6 : 4;
    // Normal compositing + a dark under-dot for legibility over bright town sand.
    c.save();
    for (let i = 0; i < count; i++) {
      const seed = STAR_SEEDS[i];
      const phase = t * (0.35 + seed[2] * 0.25) + i * 1.83;
      const x = (seed[0] * 2 - 1) * 56 * s + Math.sin(phase) * 9 * s;
      const y = (-92 + seed[1] * 84) * s + Math.cos(phase * 1.2) * 7 * s;
      const alpha = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(phase * 2.1 + i));
      const color =
        stg === 2 ? (i % 2 ? "#f0c8ff" : "#a679ff")
        : stg === 3 ? (i % 2 ? "#d8f6ff" : "#8fc4ff")
        : stg === 4 ? (i % 2 ? "#fff0b0" : "#dfb5ff")
        : i % 3 === 0 ? "#fff0b4" : i % 2 ? "#d5b7ff" : "#9fe6ff";
      if (i % 2 === 0) {
        star4(c, x + 0.8 * s, y + 0.8 * s, (2.6 + seed[2] * 2.3) * s, "rgba(40,22,86,0.5)", alpha);
        star4(c, x, y, (2.4 + seed[2] * 2.2) * s, color, alpha);
      } else {
        c.globalAlpha = alpha;
        c.fillStyle = "rgba(40,22,86,0.45)";
        c.beginPath();
        c.arc(x + 0.7 * s, y + 0.7 * s, (1.7 + seed[2] * 1.0) * s, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, (1.5 + seed[2] * 0.9) * s, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  }

  // Gesture-specific accents (never extra anatomy).
  if (fx === "starlight") {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 5; i++) {
      const a = t * 2.4 + i * 1.256;
      const rr = (22 + (i % 2) * 8) * s;
      star4(c, Math.cos(a) * rr, -32 * s + Math.sin(a) * rr * 0.55, (3.2 + (i % 2) * 1.4) * s, i % 2 ? "#fff2b0" : "#e4c2ff", 0.9);
    }
    c.restore();
  } else if (fx === "wings") {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a = t * 2.6 + i * 0.8;
        star4(c, side * (31 + i * 8) * s, (-58 + Math.sin(a) * 5) * s, (2.8 + i * 0.8) * s, "#f6e0ff", 0.82);
      }
    }
    c.restore();
  } else if (fx === "hair") {
    c.save();
    c.globalCompositeOperation = "lighter";
    star4(c, 35 * flip * s, -82 * s, 4.2 * s, "#fff0ba", 0.85 + 0.15 * Math.sin(t * 8));
    star4(c, 23 * flip * s, -94 * s, 2.4 * s, "#f4d7ff", 0.75);
    c.restore();
  } else if (fx === "yawn") {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 3; i++) {
      const y = (-98 - i * 10) * s - ((t * 16 + i * 9) % 18) * s;
      star4(c, (32 + i * 7) * flip * s, y, (2.6 - i * 0.4) * s, "#f6e6ff", 0.55 - i * 0.12);
    }
    c.restore();
  } else if (fx === "divineIdle" || fx === "charge" || fx === "cast") {
    c.save();
    c.globalCompositeOperation = "lighter";
    const cols = magicColors;
    for (let i = 0; i < 4; i++) {
      const a = t * (fx === "charge" ? 2.1 : 1.35) + i * 1.571;
      const rr = (37 + Math.sin(t * 2.2 + i) * 4) * s;
      c.globalAlpha = 0.35 + 0.28 * Math.sin(t * 3 + i);
      c.fillStyle = cols[i % 3];
      c.beginPath();
      c.arc(Math.cos(a) * rr, -42 * s + Math.sin(a) * rr * 0.5, (1.7 + (i % 2) * 0.8) * s, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  } else if (fx === "victory") {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.39;
      const rr = (48 + ((t * 22 + i * 13) % 26)) * s;
      star4(c, Math.cos(a) * rr, -48 * s + Math.sin(a) * rr * 0.72, (2.8 + (i % 3) * 0.9) * s, i % 2 ? "#ffe9a0" : "#e7c2ff", 0.85);
    }
    c.restore();
  }
}

export class LumiRig {
  constructor() {
    this.lagX=this.lagY=this.dragX=this.dragY=0;
    this.state = "Idle";
    this.open244 = 0;
    this.prevState = "Idle";
    this.stateTime = 0;
    this.time = 0;
    this.shelter = 0;
    this.blinkTimer = 2.6;
    this.blinkProgress = 0;
    this.blinkDuration = .18;
    this.blinkAmount = 0;
    this.idleAction = null;
    this.idleActionTimer = 0;
    this.stillTime = 0;
    this.headingTime = 0;
    this.lastRow = "front";
    this.lastFace = 1;
    this.contact = 1;
    this.smile = 0;
    this.nextIdleAt = 3.6;
    this.lastIdleAction = "";
    this.manualGesture = null;
    this.manualGestureTimer = 0;
    this.dead = false;
    this.appearance = 1;
    this.turnBank=0;
    this.acting = new Acting();
    this.flow232 = new Flow232();
    this.wings = new WingRig();
    this.silkLeft = new Streamer(-1);
    this.silkRight = new Streamer(1);
    this.action241={};this.cel241={};this.stroke242={};this.cutting242=false;
    this.sprite = {
      sheet: "lumi",
      index: 4,
      ax: 160,
      ay: 291,
      base: 1,
      face: 1,
      flip: 1,
      row: "front",
      clip: "idle",
      lift: 0,
      tilt: 0,
      alpha: 1,
      squashY: 1,
      blink: false,
      fx: "",
    };
    this._sampleOpts = { direction: {}, planted: true, gesture: null, idleAction: null, time: 0, appearance: 1, petSide: -1, actionProgress: 0.5 };

    // Smoothed pose parameters kept for secondary physics, ghost trails & 1.5.0 tests.
    this.pose = {
      bodyY: 0,
      bodyTilt: 0,
      headTilt: 0,
      legLAngle: 0,
      legRAngle: 0,
      legLLift: 0,
      legRLift: 0,
      armBackAngle: 0.15,
      armFrontAngle: -0.25,
      forearmAngle: -0.2,
      weaponAngle: -0.35,
      wingFlap: 0,
      tailWag: 0,
      squashY: 1,
      eyeOpen: 1,
      mouthMode: "smile",
      lookX: 0,
      starPlayAlpha: 0,
    };

    // Clamped spring-damper joints: hair, tail, wing, skirt, ribbon and weapon charm.
    this.springs = {
      hair: new SpringJoint(115, 13, 0.55),
      tail: new SpringJoint(95, 11, 0.72),
      wing: new SpringJoint(135, 14, 0.65),
      skirt: new SpringJoint(145, 15, 0.42),
      ribbon: new SpringJoint(100, 11, 0.75),
      charm: new SpringJoint(160, 13, 0.8),
    };
  }

  reset() {
    this.cutting242=false;
    this.state = "Idle";
    this.open244 = 0;
    this.prevState = "Idle";
    this.stateTime = 0;
    this.time = 0;
    this.shelter = 0;
    this.stillTime = this.headingTime = this.smile = 0;
    this.lastRow = "front";
    this.lastFace = this.contact = 1;
    this.lastIdleAction = "";
    this.nextIdleAt = 3.6;
    this.blinkTimer = 2.6;
    this.blinkDuration = .18;
    this.blinkProgress = 0;
    this.blinkAmount = 0;
    this.idleAction = null;
    this.idleActionTimer = 0;
    this.manualGesture = null;
    this.manualGestureTimer = 0;
    this.dead = false;
    this.turnBank=0;
    this.lagX=this.lagY=this.dragX=this.dragY=0;
    this.acting.reset();
    this.flow232.reset();
    this.wings.reset();
    this.silkLeft.reset();
    this.silkRight.reset();
    for (const sp of Object.values(this.springs)) sp.reset();
  }

  dressReveal() { this.acting.reveal=1.46; }
  setFeel(low,request="") {
    this.acting.wind=!!low;
    this.acting.request=request;
  }
  lookAt(dx,dy) { this.acting.lookAt(dx,dy); }

  triggerGesture(name = null) {
    const pool = ["fixHair", "flapWings", "playStarlight", "lookPet", "yawn", "lookAround"];
    const pick =
      name && (IDLE_INTERACTIONS.includes(name) || name==="stretch" || name==="touchHorn" || QUIET_GESTURES.includes(name))
        ? name
        : pool[Math.floor(Math.random() * pool.length)];
    this.idleActionTimer = 0;
    this.manualGesture = pick;
    this.manualGestureTimer = 1.65;
    if (pick === "blink") {
      this.blinkProgress = 0.16;
      this.blinkDuration = 0.16;
    }
    return pick;
  }

  // Deterministic priority state machine covering all 27 animation states.
  resolveState(p, dead = false) {
    const g = p.gait || EMPTY_GAIT;
    if (dead) return "Death";
    if (p.knockbackTimer > 0) return "Knockback";
    if (p.hitTimer > 0) return "Hit";
    if (p.airRaid > 0) return "Aerial";
    if (p.cast > 0 || (p.art && p.art !== "guard" && p.art !== "pierce")) return "Cast";
    if (p.counterAnim > 0) return "Counter";
    if ((p.shield > 0 && !p.attack) || p.art === "guard") return "Guard";
    if (p.dash > 0 || p.art === "pierce") return "Dash";
    if (p.charging) return "Charge";
    if (p.attack > 0) {
      if (p.chargeRelease > 0) return "ChargeAttack";
      const k = clamp(p.combo || 0, 0, 4);
      return ANIM_STATES[8 + k]; // Attack1..Attack5
    }
    if (p.flying) return "Fly";
    if (p.landTimer > 0) return "Land";
    if (p.victory > 0) return "Victory";
    if (p.restTimer > 0) return "Rest";

    // Locomotion states with Start / Turn / Stop transitions
    if (Math.abs(g.turn || 0) > 0.35 && (g.speed || 0) > 0.1) return "Turn";
    if (p.brake > 0 && (g.speed || 0) < 0.32) return "Stop";
    if ((g.speed || 0) > 0.06 && (g.rebound || 0) > 0.22 &&
        (this.state === "Idle" || this.state === "Blink" || this.state === "Start")) return "Start";
    if ((g.speed || 0) >= 0.58) return "Run";
    if ((g.speed || 0) > 0.04) return "Walk";

    // Idle & Blink
    if (this.manualGestureTimer > 0) return "Interact";
    if (this.blinkProgress > 0) return "Blink";
    return "Idle";
  }

  update(p, dt, appearance = 1, hasPet = false, petSide = -1, dead = false, climate = null) {
    const h = Math.min(0.05, Math.max(0, dt));
    this.time += h;
    this.appearance = clamp(Number(appearance) || 1, 1, 5);
    this.dead = !!dead;

    // Natural blink scheduler (varied intervals 2.4s ~ 5.2s)
    this.blinkTimer -= h;
    if (this.blinkTimer <= 0) {
      this.blinkProgress = this.blinkDuration = 0.18;
      const jitter = (Math.sin(this.time * 13.7) + 1) * 0.5 * 2.8;
      this.blinkTimer = 2.4 + jitter;
    }
    if (this.blinkProgress > 0) {
      this.blinkProgress = Math.max(0, this.blinkProgress - h);
    }
    this.blinkAmount = blinkEnvelope(this.blinkDuration-this.blinkProgress, this.blinkDuration);

    const nextState = this.resolveState(p, dead);
    if (nextState !== this.state) {
      this.prevState = this.state;
      this.state = nextState;
      this.stateTime = 0;
    } else {
      this.stateTime += h;
    }

    // Idle micro-interactions: cancel immediately on any non-idle action.
    const isQuietIdle = this.state === "Idle" || this.state === "Blink" || this.state === "Interact";
    // The engine's idleSec is cumulative. Keep our own clock between
    // gestures so a blink doesn't reset the wait and a long rest doesn't
    // queue a gesture every frame. This also works in the wardrobe.
    this.stillTime = isQuietIdle && !this.manualGestureTimer && !this.idleActionTimer &&
      !this.acting.wind && !this.acting.reveal
      ? this.stillTime + h : 0;
    if (!isQuietIdle) {
      this.idleAction = null;
      this.idleActionTimer = 0;
      this.manualGesture = null;
      this.manualGestureTimer = 0;
      this.nextIdleAt = 3.2 + (Math.cos(this.time * 7.3) + 1) * 0.5 * 3.4;
    } else if (this.manualGestureTimer > 0) {
      this.manualGestureTimer = Math.max(0, this.manualGestureTimer - h);
      this.idleAction = this.manualGesture;
      if (this.manualGestureTimer <= 0) {
        this.manualGesture = null;
        this.idleAction = null;
      }
    } else if (this.idleActionTimer > 0) {
      this.idleActionTimer = Math.max(0, this.idleActionTimer - h);
      if (this.idleActionTimer <= 0) {
        this.idleAction = null;
        this.nextIdleAt = 3.4 + (Math.sin(this.time * 9.1) + 1) * 0.5 * 3.8;
      }
    } else if (this.state !== "Interact" && this.stillTime >= this.nextIdleAt) {
      const pool = hasPet ? IDLE_INTERACTIONS : SOLO_GESTURES;
      const index = Math.floor(Math.abs(Math.sin(this.time * 31.3)) * pool.length) % pool.length;
      const pick = pool[index] !== this.lastIdleAction ? pool[index] : pool[(index+1)%pool.length];
      // Alternate the featured unarmed gestures with the classic set.
      const beat=this.acting.variant++;
      const precip=climate?.weather==="rain"||climate?.weather==="storm"||climate?.weather==="snow";
      // Keep a regular spacing between gestures. Stretch, yawn, get
      // sleepy, then sit down for a moment after the last full cycle.
      this.idleAction = p.drawn!==0 ? pick :
        precip && beat%3===0 ? "catchDrop" :
        !precip&&climate?.night&&beat%4===0 ? "chaseStar" :
        beat%8===1 ? "yawn" : beat%8===3 ? "rubEyes" : beat%8===5&&!precip ? "sit" :
        beat%2===0 ? FEATURED_GESTURES[beat/2%3] : pick;
      this.lastIdleAction = this.idleAction;
      this.idleActionTimer = idleDuration(this.idleAction);
      if (this.idleAction === "blink") {
        this.blinkProgress = 0.22;
        this.blinkDuration = 0.22;
      }
    }

    // Progress inside the current idle gesture for smooth envelopes.
    let actionProgress = 0.5;
    if (this.manualGestureTimer > 0) {
      actionProgress = 1 - this.manualGestureTimer / 1.65;
    } else if (this.idleActionTimer > 0) {
      const total = idleDuration(this.idleAction);
      actionProgress = 1 - this.idleActionTimer / total;
    }

    const gesture = this.manualGesture || this.idleAction || null;
    const so = this._sampleOpts;
    so.gesture = gesture;
    so.idleAction = this.idleAction;
    so.time = this.time;
    so.appearance = this.appearance;
    so.petSide = petSide;
    so.actionProgress = actionProgress;
    sampleLumiFrame(this.state, p, this.stateTime, so, this.sprite);
    const sp = this.sprite;
    if (this.hasFollowAtlas) sampleSword(sp,p,this.state);
    else { sp.motion = -1; sp.shift = 0; }
    const travel = sp.sheet === "lumi" && (sp.fx === "run" || sp.fx === "brake" || sp.fx === "turn");
    const quiet = isQuietIdle && !gesture && sp.motion < 0;
    if (travel && p.dir) {
      this.lastRow = sp.row;
      this.lastFace = sp.face;
      this.headingTime = sp.row === "front" ? 0 : sp.row === "back" ? .29 : .14;
    } else if (quiet && this.headingTime > 0) {
      // Ease out of the previous stride before facing the camera. A
      // northbound stop passes through profile, never back -> front.
      this.headingTime = Math.max(0,this.headingTime-h);
      sp.row = this.headingTime < .14 ? "side" : this.lastRow;
      sp.face = this.lastFace;
      pickFrame(sp,"lumi",ROW_FRAMES[sp.row][1]);
      sp.flip = sp.face*sp.base;
      sp.blink = false;
      sp.tilt += sp.face * .025 * Math.sin(Math.min(1,this.headingTime/.2)*Math.PI);
    } else this.headingTime = 0;
    this.acting.weather=climate?.weather||"clear";
    this.acting.sun=climate?.phase==="day"&&this.acting.weather==="clear";
    stance222(p,sp,this.time,quiet,!!climate?.lite);
    this.cutting242=this.hasFollowAtlas&&motion242(sp,p,this.stroke242);
    this.acting.update(p,sp,h,this.time,this.state,isQuietIdle && sp.motion<0,gesture,actionProgress);
    this.flow232.step(p,h,travel,isQuietIdle,climate,this.time);
    this.flow232.perform(p,sp,this.acting,this.time,quiet&&sp.row==="front"&&!p.drawn);
    const stepShadow = travel ? clamp(p.gait?.shadow ?? 1,.79,1.07) : 1;
    this.contact += (stepShadow-this.contact) * (1-Math.exp(-h*46));
    const relaxed = quiet || (isQuietIdle && (gesture === "blink" || gesture === "lookAround" || gesture === "fixHair"));
    this.smile += ((relaxed ? 1 : 0)-this.smile) * (1-Math.exp(-h*14));

    // ---- Compatibility pose targets + secondary spring physics ----
    const g = p.gait || EMPTY_GAIT;
    const t = this.time;
    const face = p.face || 1;
    const amp = clamp(g.amplitude || 0, 0, 1.2);
    let bodyY = Math.sin(t * 2.6) * 1.2;
    let bodyTilt = 0;
    let headTilt = Math.sin(t * 1.8) * 0.03;
    let legLAngle = 0;
    let legRAngle = 0;
    let legLLift = 0;
    let legRLift = 0;
    let armBackAngle = 0.16 + Math.sin(t * 2.6) * 0.04;
    let armFrontAngle = -0.22 - Math.sin(t * 2.6) * 0.04;
    let forearmAngle = -0.18;
    let weaponAngle = -0.35;
    let wingFlap = Math.sin(t * 3.1) * 0.14;
    let tailWag = Math.sin(t * 2.4) * 0.2;
    let squashY = 1 + Math.sin(t * 2.6) * 0.015;
    let mouthMode = "smile";
    let lookX = 0;
    let starPlayAlpha = 0;
    const st = this.state;

    if (this.appearance >= 5 && (st === "Idle" || st === "Blink" || st === "Interact")) {
      if (!p.dir) bodyY -= 8 + Math.sin(t * 2.4) * 3.2;
      wingFlap = Math.sin(t * 2.2) * 0.24;
    }
    if (st === "Walk" || st === "Run" || st === "Start") {
      const strideSin = Math.sin((g.phase || 0) * Math.PI);
      const strideScale = st === "Run" ? 0.62 : 0.42;
      legLAngle = strideSin * strideScale * amp;
      legRAngle = -strideSin * strideScale * amp;
      legLLift = Math.max(0, Math.cos((g.phase || 0) * Math.PI)) * 6.5 * amp;
      legRLift = Math.max(0, -Math.cos((g.phase || 0) * Math.PI)) * 6.5 * amp;
      bodyY = -(g.bob || 0);
      bodyTilt = (st === "Start" ? 0.16 : 0.09) * amp;
      headTilt = -bodyTilt * 0.35;
      armBackAngle = -strideSin * 0.48 * amp;
      armFrontAngle = strideSin * 0.42 * amp - 0.15;
      forearmAngle = -0.32 - Math.abs(strideSin) * 0.18;
      weaponAngle = -0.55 + strideSin * 0.18;
      wingFlap = Math.sin((g.phase || 0) * Math.PI * 2) * 0.16 * amp - 0.1;
      tailWag = Math.sin((g.phase || 0) * Math.PI) * 0.34 * amp;
      squashY = g.stretch || 1;
    } else if (st === "Stop") {
      bodyTilt = -0.1;
      legLAngle = 0.26;
      legRAngle = -0.22;
      armBackAngle = -0.3;
      armFrontAngle = 0.25;
      squashY = 0.94;
    } else if (st === "Turn") {
      bodyTilt = -0.08 * Math.sign(g.turn || 1);
      headTilt = 0.12;
      squashY = 0.96;
    } else if (st === "Dash") {
      bodyY = -10;
      bodyTilt = 0.32;
      legLAngle = -0.55;
      legRAngle = 0.32;
      armBackAngle = -0.7;
      armFrontAngle = -0.5;
      weaponAngle = -1.1;
      wingFlap = -0.45;
      squashY = 0.92;
      mouthMode = "grit";
    } else if (st.startsWith("Attack") || st === "ChargeAttack") {
      const u = p.attack > 0 ? clamp(1 - p.attack / Math.max(0.05, p.total || 0.25), 0, 1) : 0;
      const swingCurve = u < 0.32 ? -u / 0.32 : u < 0.66 ? -1 + ((u - 0.32) / 0.34) * 2.4 : 1.4 - ((u - 0.66) / 0.34) * 0.6;
      bodyTilt = 0.14 * swingCurve;
      armFrontAngle = -1.1 + swingCurve * 1.45;
      weaponAngle = -0.9 + swingCurve * 1.65;
      legLAngle = 0.35;
      legRAngle = -0.35;
      if (st === "Attack2") bodyY = -Math.sin(u * Math.PI) * 14;
      if (st === "Attack4") bodyY = -Math.sin(u * Math.PI) * 16;
      if (st === "Attack5" || st === "ChargeAttack") {
        bodyY = -Math.sin(u * Math.PI) * (st === "ChargeAttack" ? 26 : 22);
        bodyTilt = u < 0.42 ? -0.22 : 0.3;
        armFrontAngle = u < 0.42 ? -2.1 : 1.1;
        weaponAngle = u < 0.42 ? -1.8 : 1.3;
        wingFlap = u < 0.42 ? 0.62 : -0.38;
        squashY = u > 0.72 ? 0.9 : 1.04;
      }
      mouthMode = u > 0.25 && u < 0.7 ? "open" : "grit";
    } else if (st === "Charge") {
      bodyTilt = -0.15;
      bodyY = 2 + Math.sin(t * 22) * 1.2;
      armFrontAngle = -1.65;
      forearmAngle = -0.4;
      weaponAngle = -1.35;
      wingFlap = 0.35 + Math.sin(t * 14) * 0.1;
      mouthMode = "grit";
    } else if (st === "Guard") {
      bodyTilt = -0.06;
      armFrontAngle = -0.85;
      forearmAngle = -0.95;
      weaponAngle = -1.55;
      wingFlap = -0.25;
      legLAngle = 0.22;
      legRAngle = -0.22;
      mouthMode = "grit";
    } else if (st === "Counter") {
      bodyY = -8;
      bodyTilt = 0.22;
      armFrontAngle = 0.9;
      weaponAngle = 1.1;
      wingFlap = 0.55;
      mouthMode = "open";
    } else if (st === "Hit" || st === "Knockback") {
      bodyTilt = st === "Knockback" ? -0.34 : -0.18;
      bodyY = st === "Knockback" ? -10 : -3;
      headTilt = -0.22;
      armFrontAngle = -0.9;
      armBackAngle = -0.7;
      wingFlap = -0.35;
      mouthMode = "o";
    } else if (st === "Cast") {
      bodyY = -16 - Math.sin(t * 8) * 5;
      armFrontAngle = -1.75;
      armBackAngle = -1.4;
      weaponAngle = -1.5;
      wingFlap = 0.55 + Math.sin(t * 11) * 0.18;
      mouthMode = "open";
    } else if (st === "Fly") {
      const flap = Math.sin(t * 9.2);
      bodyY = -(p.flyHeight || 28) + Math.sin(t * 4.5) * 4;
      bodyTilt = 0.18 * clamp(g.speed || 0, 0, 1);
      legLAngle = -0.28 + Math.sin(t * 4) * 0.08;
      legRAngle = -0.12 - Math.sin(t * 4) * 0.08;
      wingFlap = flap * 0.62;
      tailWag = Math.sin(t * 5.2) * 0.32;
      armFrontAngle = -0.35 + flap * 0.12;
      armBackAngle = 0.28 - flap * 0.12;
    } else if (st === "Aerial") {
      bodyY = -14;
      bodyTilt = 0.3 * face;
      wingFlap = 0.5;
      legLAngle = -0.4;
      legRAngle = 0.25;
      mouthMode = "grit";
    } else if (st === "Land") {
      bodyY = 4;
      squashY = 0.86;
      legLAngle = 0.28;
      legRAngle = -0.28;
      wingFlap = 0.35;
    } else if (st === "Victory") {
      bodyY = -Math.abs(Math.sin(t * 8)) * 12;
      armFrontAngle = -1.9 + Math.sin(t * 10) * 0.18;
      armBackAngle = -1.45;
      wingFlap = 0.45 + Math.sin(t * 8) * 0.22;
      mouthMode = "open";
    } else if (st === "Rest") {
      bodyY = 8;
      squashY = 0.92;
      wingFlap = -0.15;
      headTilt = 0.12 + Math.sin(t * 1.4) * 0.05;
    } else if (st === "Death") {
      bodyY = 0;
      bodyTilt = -0.4 * face;
      wingFlap = -0.2;
    } else if (this.idleAction) {
      const phase = Math.sin(actionProgress * Math.PI);
      if (this.idleAction === "fixHair") {
        armBackAngle = -1.35 * phase;
        headTilt = 0.14 * phase;
      } else if (this.idleAction === "yawn") {
        mouthMode = phase > 0.3 ? "yawn" : "smile";
        headTilt = -0.12 * phase;
        armBackAngle = -0.85 * phase;
      } else if (this.idleAction === "lookPet") {
        lookX = petSide * face * 0.8 * phase;
        headTilt = 0.12 * petSide * face * phase;
        tailWag = Math.sin(t * 8) * 0.42;
      } else if (this.idleAction === "flapWings") {
        wingFlap = Math.sin(t * 14) * 0.56 * phase;
        bodyY -= 4 * phase;
      } else if (this.idleAction === "playStarlight") {
        armFrontAngle = -0.95 * phase;
        forearmAngle = -0.55 * phase;
        headTilt = 0.1 * phase;
        starPlayAlpha = phase;
      } else if (this.idleAction === "lookAround") {
        lookX = Math.sin(t * 3.5) * 0.85 * phase;
        headTilt = Math.sin(t * 3.5) * 0.1 * phase;
      }
    }

    // A slight hunch and higher wing carriage in showers. Animate the
    // existing wing bones and the single idle cel, never a second wing pair.
    const idle = st === "Idle" || st === "Blink";
    const wet = climate?.weather === "rain" || climate?.weather === "storm";
    this.shelter += ((idle && wet ? 1 : 0) - this.shelter) * (1 - Math.exp(-6*h));
    if (idle && this.shelter > .001) {
      const shelter = this.shelter;
      wingFlap += shelter * (.51+.05*Math.sin(t*5));
      this.sprite.squashY *= 1 - shelter*.032;
      this.sprite.tilt -= shelter*.042;
    } else if (idle && climate?.weather === "snow") {
      const shiver = Math.max(0, Math.cos(t*1.8)) ** 10 * Math.sin(t*31);
      this.sprite.tilt += shiver*.018;
      wingFlap += shiver*.06;
    }
    // Carry the stride into each diagonal, keeping both feet on the pivot.
    const moving=st==="Walk"||st==="Start"||st==="Run"||st==="Fly";
    const signedX=moving?this._sampleOpts.direction.dx:0,signedY=moving?this._sampleOpts.direction.dy:0;
    this.sprite.bearing=moving?this._sampleOpts.direction.bearing:null;
    const bank=signedX*signedY*2;
    this.turnBank=lerp(this.turnBank,bank,1-Math.exp(-h*16));
    this.sprite.tilt+=this.turnBank*.049;
    this.sprite.squashY*=1-Math.abs(this.turnBank)*.024;
    this.sprite.shift=(this.sprite.shift||0)+this.turnBank*1.8;
    // Foreshorten the receding shoulder when traversing a diagonal.
    if(moving)this.sprite.tilt+=signedX*Math.abs(signedY)*.035;
    // Fast snap for combat states, smooth blend for locomotion/idle.
    const snap = st.startsWith("Attack") || st === "ChargeAttack" || st === "Dash" || st === "Guard" || st === "Hit" || st === "Knockback" || st === "Aerial";
    const alpha = snap ? 1 - Math.exp(-h * 38) : 1 - Math.exp(-h * 18);
    const P = this.pose;
    P.bodyY = lerp(P.bodyY, bodyY, alpha);
    P.bodyTilt = lerp(P.bodyTilt, bodyTilt, alpha);
    P.headTilt = lerp(P.headTilt, headTilt, alpha);
    P.legLAngle = lerp(P.legLAngle, legLAngle, alpha);
    P.legRAngle = lerp(P.legRAngle, legRAngle, alpha);
    P.legLLift = lerp(P.legLLift, legLLift, alpha);
    P.legRLift = lerp(P.legRLift, legRLift, alpha);
    P.armBackAngle = lerp(P.armBackAngle, armBackAngle, alpha);
    P.armFrontAngle = lerp(P.armFrontAngle, armFrontAngle, alpha);
    P.forearmAngle = lerp(P.forearmAngle, forearmAngle, alpha);
    P.weaponAngle = lerp(P.weaponAngle, weaponAngle, alpha);
    P.wingFlap = lerp(P.wingFlap, wingFlap, alpha);
    P.tailWag = lerp(P.tailWag, tailWag, alpha);
    P.squashY = lerp(P.squashY, squashY, alpha);
    P.eyeOpen = 1 - this.blinkAmount;
    P.mouthMode = mouthMode;
    P.lookX = lerp(P.lookX, lookX, alpha);
    P.starPlayAlpha = lerp(P.starPlayAlpha, starPlayAlpha, alpha);

    // Secondary physics springs driven by actual velocity and stride.
    const vxNorm = clamp((p.vx || 0) / 260, -1.4, 1.4) * face;
    const speedNorm = clamp(g.speed || 0, 0, 1.3);
    const gust=gust219(t,p.x||0,p.y||0,climate?.weather)*face;
    const breeze = Math.sin(t * 2.3) * 0.05 + gust*.123;
    // The shoulders decelerate first. Loose hair, hems and the heavier
    // tail lag behind different points of the step even in a straight run.
    const weave = Math.sin((g.phase || 0)*Math.PI-.46)*speedNorm;
    impulse218(this,p,h);
    const inertial = this.acting.pivot*face+.94*this.dragX+.31*this.dragY;
    this.springs.hair.step(-vxNorm * 0.38 - P.bodyTilt * 0.45 + breeze + .10*weave + .09*inertial + this.flow232.pull, h);
    this.springs.tail.step(P.tailWag - vxNorm * 0.25 - .16*weave + .11*inertial, h);
    this.springs.wing.step(P.wingFlap + this.open244 - speedNorm * 0.14 + this.dragY*.11 + this.dragX*.036+gust*.046, h);
    this.wings.shelter = this.shelter;
    this.wings.gesture = this.acting.kind;
    this.wings.effort = this.acting.effort;
    this.wings.update(p, this.sprite, this.state, h, this.springs.wing.value, this.appearance);
    this.silkLeft.update(p, this.sprite, t, h);
    this.silkRight.update(p, this.sprite, t, h);
    this.springs.skirt.step(-vxNorm * 0.26 + Math.sin((g.phase || 0) * Math.PI) * 0.12 * speedNorm + breeze * 0.6 + .09*inertial + .071*weave + this.flow232.hem, h);
    // Pendants answer the sword's follow-through without altering any
    // sword transform or timing. Carry inertia across a braking step.
    const slash = sp.motion >= 0 ? Math.sin(sp.frame*.55)*.42 : 0;
    const step = Math.sin((g.phase || 0)*Math.PI)*speedNorm;
    const pinFlick = gesture === "fixHair" || gesture === "touchHorn" ? .28*Math.sin(actionProgress*Math.PI*4)*Math.sin(actionProgress*Math.PI) : 0;
    const wind = gust*.18+vxNorm*.5 - this.dragX*.24 + slash - sp.tilt*face*.76 + pinFlick;
    this.springs.ribbon.step(wind + Math.sin(t*3.8)*.15 + step*.14, h);
    this.springs.charm.step(wind*.81 + Math.sin(t*4.5)*.20 - step*.11, h);
  }

  // Draw the baked atlas frame grounded at (x, y) and layer appearance / gesture
  // effects. The player's actual hitbox, combat timings and VFX are untouched.
  draw(c, x, y, opts = {}) {
    const {
      face = 1,
      scale = 1,
      appearance = 1,
      weaponStyle = null,
      flash = 0,
      buff = false,
      lowHp = false,
      drawShadow = true,
      preview = false,
      atlas = null,
      stageAura = null,
      lite = false,
      styleRank = -1,
    } = opts;
    // Pose into a render-only copy, never feed a technique frame back to
    // locomotion, aerial follow-through or the original K/execute sampler.
    const flow=opts.flow241,tech=!!(flow?.cast&&atlas?.combat&&!this.dead);
    const carry=flow?.extreme&&!this.dead&&!preview&&(flow.weapon===2||flow.weapon===3||flow.extreme.cosmetic);
    const sp=tech||carry?Object.assign(this.cel241,this.sprite):this.sprite;
    const cue=tech&&flowPose241(flow,this.time,this.action241);
    if(tech){
      pickFrame(sp,"combat",cue.index);
      sp.base=1;sp.motion=cue.index;sp.fx="technique";sp.blink=false;
      sp.lift=cue.rise*scale;sp.shift=cue.dx*face*scale;sp.tilt=cue.tilt*face;
      sp.squashY=cue.sy;sp.alpha=1;sp.row="side";
    }
    // Only drive the existing wing joints; combat artwork includes its own wings.
    this.open244=carry?carry244(sp,flow,opts.player,this.time,face,scale,this.stillTime):0;
    const image = atlas && costumeSheet(sp.sheet, atlas[sp.sheet], opts.outfit);
    if (!image || !image.width) return;
    const stg = clamp(Number(appearance) || 1, 1, 5);
    const s = Math.max(0.08, Number(scale) || 1);
    const desiredFace = face === -1 ? -1 : 1;
    const flip = sp.sheet === "lumi" && (sp.index<4 || sp.row==="back" || sp.fx==="run" || sp.fx==="fly")
      ? sp.flip : desiredFace * sp.base;
    const t = this.time;

    c.save();
    c.translate(x, y);

    // Grounded contact shadow: tracks the exact feet anchor at (0,0), shrinks and
    // fades smoothly with flight/hover lift. Never floats or pops.
    if (drawShadow) {
      const liftN = clamp(sp.lift / 62, 0, 0.9);
      c.save();
      c.globalAlpha *= (preview ? 0.42 : 0.34) * (1 - liftN * 0.62);
      c.fillStyle = "rgba(24, 15, 48, 0.95)";
      c.beginPath();
      c.ellipse(0, 1.5, 28 * s * this.contact * (1 - liftN * 0.24), 7.4 * s * this.contact * (1 - liftN * 0.22), 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // The resting cel already contains a pair of folded wings, hands,
    // shoes and tail. Never draw the standing rig over the seated pose.
    if(this.acting.sit>.76 && atlas?.hearthPose?.width && !preview && !opts.player?.drawn && sp.motion<0){
      const plate=atlas.resting||atlas.hearthPose;
      c.save();c.scale(desiredFace*s,s);
      if(!lite)c.rotate(.012*Math.sin(t*2.48));
      const size=105,breath=lite?0:Math.sin(2.5*t)*.8;
      c.drawImage(plate,0,plate.height/2,plate.width/2,plate.height/2,-size*.5,-size+breath,size,size);
      c.restore();c.restore();return;
    }

    // S-rank+: occasional translucent golden-violet star crest underfoot (purely visual).
    if (styleRank >= 3 && !lite && !preview) {
      const crestPulse = Math.sin(t * 1.85);
      if (crestPulse > 0.32) {
        const ca = clamp((crestPulse - 0.32) / 0.68, 0, 1) * (styleRank >= 5 ? 0.62 : 0.46);
        const cr = (38 + (styleRank >= 4 ? 6 : 0)) * s;
        c.save();
        c.scale(1, 0.34);
        c.rotate(t * 0.48);
        c.globalCompositeOperation = "lighter";
        c.globalAlpha *= ca;
        c.strokeStyle = styleRank >= 5 ? "#e6c6ff" : "#ffe08e";
        c.lineWidth = 1.6 * s;
        c.beginPath();
        c.arc(0, 0, cr, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const r = i % 2 === 0 ? cr * 0.96 : cr * 0.38;
          if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        c.closePath();
        c.strokeStyle = "#fff2c2";
        c.lineWidth = 1.2 * s;
        c.stroke();
        c.restore();
      }
    }

    // Everything below follows the character's lift (hover / flight / aerial).
    c.save();
    c.translate(sp.shift || 0, -sp.lift);

    drawStageBackdrop(c, stg, s, t, preview, stageAura);

    c.save();
    c.rotate(sp.tilt);
    c.scale(s, s);
    c.globalAlpha *= sp.alpha;
    const fit=coutureFit(opts.outfit),socket=sockets(sp);
    if (preview && !lite) this.acting.setOutfit(opts.outfit,fit);
    this.acting.wind = !!(lowHp && !preview && !lite);
    const pendant=fit?.ornament>=5?0:opts.outfit?.hair;
    // Decorated wing mantles replace the articulated wing pair, never stack.
    const eclipse=fit?.battle?.eclipse?.worn;
    const iceMantle=frostLook(opts.outfit);
    const wingStyle=iceMantle ? 7 : eclipse ? 6 : fit?.mirror ? 5 : opts.outfit?.wings;
    const extended=usesWingRig(sp.sheet,sp.index)&&(!hasWingTrain(fit)||eclipse||iceMantle);
    if(!iceMantle && !eclipse && fit?.cape>=6 && (fit.cape===6||!hasWingTrain(fit)||usesWingRig(sp.sheet,sp.index)))trainLayer(c,this,fit,lite);
    if (extended) this.wings.draw(c, stg, false, lite, t, styleRank, wingStyle);
    if (!lite && !this.dead && wingsReady(stg) && !(fit?.cape>=6)) {
      this.silkLeft.draw(c, t, stg, sp.motion >= 0, opts.outfit?.dress);
      this.silkRight.draw(c, t, stg, sp.motion >= 0, opts.outfit?.dress);
    }
    c.restore();
    c.save();
    c.rotate(sp.tilt);
    c.scale(flip * s * (tech?cue.sx:1) * (RIG_BASE_CELL / CELL_REF), s * sp.squashY * (RIG_BASE_CELL / CELL_REF));
    c.translate(-sp.ax, -sp.ay);
    if (flash > 0.04) c.globalAlpha *= 0.72;
    if (sp.alpha < 1) c.globalAlpha *= sp.alpha;
    const lock = sp.sheet === "lumi" ? sp.index - 4 : -1;
    // Unfurl the costume with free hands, then return the blade in the
    // same travelling highlight used for real draws. Never edit player.
    const showing = preview && !lite && lock === 3 && sp.blink && this.acting.reveal > 0;
    const drawn = showing ? (opts.player?.drawn || 0) * clamp(1-this.acting.reveal/.23,0,1) : opts.player?.drawn;
    const living = !lite && lock === 3 && sp.blink && drawn === 0 &&
      drawAtelier(c,image,this,sp,drawDrops,pendant,t,fit,socket);
    if (!living) {
      const curl = !lite && wisps[lock];
      if (curl) { c.save(); c.clip(curl, "evenodd"); }
      const planted = standingMask && lock === 3 &&
        (this.state === "Idle" || this.state === "Blink" || this.state === "Stop" || this.state === "Interact");
      if (planted) { c.save(); c.clip(standingMask, "evenodd"); }
      const loose = !lite && drawLooseEnds(c,image,this,sp,silhouettes[sp.index]);
      const weaponLite = opts.weaponLite ?? lite;
      if(tech)flowCell241(c,image,sp,flow,cue,weaponLite,opts.player);
      else if(this.cutting242)hand242(c,image,sp,opts.player,this.stroke242,weaponLite,weaponStyle,opts.outfit?.weapon,flow?.extreme?.cosmetic);
      else drawLumiCell(c, image, sp.sheet, sp.index, false, weaponStyle, opts.player, weaponLite, opts.outfit?.weapon, drawn);
      if (loose) c.restore();
      if (planted) {
        c.restore(); c.save(); c.clip(foot);
        c.translate(310,0); c.scale(-1,1);
        const w = image.width / 4, h = image.height / 4;
        c.drawImage(image, (3+154/314)*w, (1+215/314)*h, 35*w/314, 75*h/314, 154,215,35,75);
        c.restore();
      }
      if (curl) {
        c.restore();
        const y0 = roots[lock];
        c.save();
        c.translate(151, y0 + 1);
        c.rotate(.052 * Math.sin(t * 3.6) + this.springs.hair.value*.38);
        const w = image.width / 4, h = image.height / 4;
        c.drawImage(image, (lock+138/314)*w, h, 46*w/314, y0*h/314, -13, -y0, 46, y0);
        c.restore();
      }
      dressLayer(c,sp,fit,socket,lite?0:this.springs.skirt.value,lite?0:this.springs.tail.value);
      drawDrops(c,sp,pendant,this.springs.charm.value,this.springs.ribbon.value,lite);
      if (sp.blink && lock >= 0 && lock <= 3) {
        const shut = sp.fx === "yawn" ? Math.sin(this._sampleOpts.actionProgress * Math.PI) : 0;
        const tired = this.acting.fatigue * (.65+.33*this.acting.chest);
        drawExpression(c, sp.index, Math.max(this.blinkAmount, shut), t, this.smile, Math.max(shut,tired), this.pose.lookX);
      }
    }
    hatLayer(c,sp,fit,socket,this,living,lite);
    if (!lite && lowHp && sp.blink) breath(c,this.acting,t);
    c.restore();

    c.save();
    c.rotate(sp.tilt);
    c.scale(s, s);
    c.globalAlpha *= sp.alpha;
    if (extended) this.wings.draw(c, stg, true, lite, t, styleRank, wingStyle);
    if(!lite && !this.dead)embroidery(c,sp,fit,t);
    c.restore();
    drawStageFront(c, stg, s, t, preview, sp.fx, flip);
    if (!lite && preview && this.acting.reveal > 0)
      dressFlourish(c,this.acting,s,opts.outfit?.dress);

    if (buff) {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.strokeStyle = "rgba(255, 232, 128, 0.72)";
      c.lineWidth = 2.2 * s;
      c.beginPath();
      c.ellipse(0, -58 * s, 38 * s, 50 * s, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
    // Keep the equipped weapon mote on the projected point of the longer blade.
    if (!this.cutting242 && weaponStyle && (sp.fx === "attack" || sp.fx === "chargeAttack" || sp.fx === "counter")) {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha *= 0.45;
      c.fillStyle = weaponStyle.hue || "#fff2b8";
      c.beginPath();
      c.arc((sp.motion>=0 ? sp.tx : 28 * desiredFace) * s, (sp.motion>=0 ? sp.ty : -48) * s, 2.4 * s, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    c.restore();
    c.restore();
  }
}

// Stage 5 Playable Astral Dragon Avatar Renderer (TRUE dragon silhouette + art/lumi_dragon.webp when loaded;
// NEVER a scaled-up human Lumi sprite!).
export function drawDragonAvatar(c, x, y, t, p, dragonImg = null) {
  const face = p.face || 1;
  const hover = 22 + Math.sin(t * 4.5) * 6;
  const wing = Math.sin(t * 7.5);
  const atkPulse = p.attack > 0 ? 1 + Math.sin((1 - p.attack / Math.max(0.1, p.total || 0.35)) * Math.PI) * 0.14 : 1;

  c.save();
  c.translate(x, y);

  // Moving Dragon Soul Domain Ring beneath avatar
  c.save();
  c.strokeStyle = "rgba(208, 146, 255, 0.55)";
  c.fillStyle = "rgba(116, 62, 224, 0.14)";
  c.lineWidth = 2.6;
  c.beginPath();
  c.ellipse(0, 0, 145, 58, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.setLineDash([10, 8]);
  c.strokeStyle = "rgba(255, 224, 132, 0.65)";
  c.beginPath();
  c.ellipse(0, 0, 112, 44, 0, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
  c.restore();

  // Ground shadow
  c.fillStyle = "rgba(20, 10, 44, 0.42)";
  c.beginPath();
  c.ellipse(0, 0, 56, 16, 0, 0, Math.PI * 2);
  c.fill();

  c.translate(0, -hover);
  c.scale(face * atkPulse, atkPulse);

  if (dragonImg && dragonImg.complete && dragonImg.naturalWidth > 0) {
    // Dedicated true Astral Dragon art (art/lumi_dragon.webp, 560×440): the 232×182 rect
    // preserves the art's 560:440 ratio, keeps the feet/tail anchor near the ground line y
    // and faces right. The domain ring, ground shadow, hover, wingbeat sway and atk pulse
    // stay layered exactly as before; only the drawn image rect changes.
    c.rotate(wing * 0.045);
    c.drawImage(dragonImg, -116, -176, 232, 182);
  } else {
    // High-detail procedural Celestial Astral Dragon fallback (distinct winged dragon anatomy)
    // Back Wing
    c.save();
    c.translate(-12, -74);
    c.rotate(-0.35 + wing * 0.45);
    c.fillStyle = "rgba(86, 48, 178, 0.85)";
    c.strokeStyle = "#ffe28a";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-55, -72, -104, -30);
    c.quadraticCurveTo(-76, -8, -80, 16);
    c.quadraticCurveTo(-40, 2, 0, 18);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();

    // Sweeping Astral Dragon Tail
    c.save();
    c.strokeStyle = "#b88cff";
    c.lineWidth = 14;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-18, -42);
    c.bezierCurveTo(-58, -32, -88, -6 + Math.sin(t * 6) * 12, -108, -22);
    c.stroke();
    c.fillStyle = "#ffe68a";
    c.beginPath();
    c.moveTo(-108, -22);
    c.lineTo(-124, -30);
    c.lineTo(-118, -12);
    c.closePath();
    c.fill();
    c.restore();

    // Serpentine Dragon Torso & Neck
    const bodyGrad = c.createLinearGradient(-28, -90, 46, -24);
    bodyGrad.addColorStop(0, "#47258c");
    bodyGrad.addColorStop(0.55, "#8b5cf6");
    bodyGrad.addColorStop(1, "#e5d4ff");
    c.fillStyle = bodyGrad;
    c.strokeStyle = "#ffe599";
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(0, -52, 36, 22, -0.2, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Neck & Horned Astral Dragon Head
    c.beginPath();
    c.moveTo(20, -64);
    c.quadraticCurveTo(42, -98, 56, -94);
    c.lineTo(74, -84);
    c.lineTo(54, -74);
    c.quadraticCurveTo(38, -68, 28, -48);
    c.closePath();
    c.fill();
    c.stroke();
    // Dragon Horns & Glowing Eye
    c.strokeStyle = "#ffe58a";
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(46, -94);
    c.quadraticCurveTo(30, -118, 18, -114);
    c.stroke();
    c.fillStyle = "#fff4a8";
    c.beginPath();
    c.arc(58, -86, 3.2, 0, Math.PI * 2);
    c.fill();

    // Front Wing
    c.save();
    c.translate(4, -68);
    c.rotate(0.2 + wing * 0.55);
    const wg = c.createLinearGradient(0, -60, 88, 12);
    wg.addColorStop(0, "#5e33b8");
    wg.addColorStop(0.65, "#a678ff");
    wg.addColorStop(1, "#f2ddff");
    c.fillStyle = wg;
    c.strokeStyle = "#ffe28a";
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-30, -78, -90, -48);
    c.quadraticCurveTo(-60, -14, -66, 16);
    c.quadraticCurveTo(-28, 4, 0, 14);
    c.closePath();
    c.fill();
    c.stroke();
    // Constellation stars on wing
    c.fillStyle = "#fff6b8";
    for (const [sx, sy] of [[-26, -34], [-48, -38], [-64, -24], [-40, -14]]) {
      c.beginPath();
      c.arc(sx, sy, 2.2, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  c.restore();
}

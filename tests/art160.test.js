import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  LumiRig,
  ANIM_STATES,
  IDLE_INTERACTIONS,
  LUMI_STAGE_LOOKS,
  RIG_LAYERS,
  RIG_BASE_CELL,
  resolveMoveDirection,
  sampleLumiFrame,
  drawDragonAvatar,
} from "../js/rig.js";
import { fresh, parseSave, needsMigration, key, backupKey, stats } from "../js/story.js";
import {
  DRAGON_STAGES,
  dragonAbilities,
  setDragonAppearance,
  sanitizeDragonState,
} from "../js/dragon.js";
import { Game } from "../js/engine.js";
import { FIXED_DT } from "../js/perf.js";
import { newGait } from "../js/motion.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function makePlayer(extra = {}) {
  return {
    vx: 0,
    vy: 0,
    face: 1,
    dir: { x: 0, y: 1 },
    gait: newGait(),
    attack: 0,
    total: 0.3,
    combo: 0,
    dash: 0,
    art: null,
    artTime: 0,
    cast: 0,
    shield: 0,
    charging: false,
    charge: 0,
    chargeTier: 0,
    chargeRelease: 0,
    flying: false,
    flyHeight: 0,
    airRaid: 0,
    landTimer: 0,
    victory: 0,
    brake: 0,
    hitTimer: 0,
    knockbackTimer: 0,
    counterAnim: 0,
    restTimer: 0,
    idleSec: 0,
    ...extra,
  };
}

// Minimal deterministic 2D context used to prove the rig draws exactly one baked
// atlas character and never throws or emits NaN across every state and appearance.
class FakeCtx {
  constructor() {
    this.ops = [];
    this.draws = [];
    this.fillStyle = "";
    this.strokeStyle = "";
    this.lineWidth = 1;
    this.lineCap = "butt";
    this.globalAlpha = 1;
    this.globalCompositeOperation = "source-over";
    this._stateStack = [];
  }
  _op(name, args) {
    for (const a of args) {
      if (typeof a === "number" && !Number.isFinite(a)) {
        throw new Error(`Non-finite argument to ${name}: ${args.join(",")}`);
      }
    }
    this.ops.push([name, args]);
  }
  save() {
    this._op("save", []);
    this._stateStack.push({ alpha: this.globalAlpha, comp: this.globalCompositeOperation });
  }
  restore() {
    this._op("restore", []);
    const prev = this._stateStack.pop();
    if (prev) {
      this.globalAlpha = prev.alpha;
      this.globalCompositeOperation = prev.comp;
    }
  }
  translate(x, y) { this._op("translate", [x, y]); }
  rotate(a) { this._op("rotate", [a]); }
  scale(x, y) { this._op("scale", [x, y]); }
  beginPath() { this._op("beginPath", []); }
  closePath() { this._op("closePath", []); }
  moveTo(x, y) { this._op("moveTo", [x, y]); }
  lineTo(x, y) { this._op("lineTo", [x, y]); }
  quadraticCurveTo(a, b, c, d) { this._op("quadraticCurveTo", [a, b, c, d]); }
  bezierCurveTo(a, b, c, d, e, f) { this._op("bezierCurveTo", [a, b, c, d, e, f]); }
  arc(x, y, r, a0, a1, dir) { this._op("arc", [x, y, r, a0, a1, dir]); }
  ellipse(x, y, rx, ry, rot, a0, a1) { this._op("ellipse", [x, y, rx, ry, rot, a0, a1]); }
  fill() { this._op("fill", []); }
  stroke() { this._op("stroke", []); }
  setLineDash(v) { this._op("setLineDash", [v.length]); }
  createLinearGradient() { return { addColorStop() {} }; }
  createRadialGradient() { return { addColorStop() {} }; }
  drawImage(img, ...args) {
    for (const a of args) {
      if (typeof a === "number" && !Number.isFinite(a)) throw new Error("Non-finite drawImage coordinate");
    }
    // Record the blend state at draw time so tests can prove the generated stage aura
    // uses normal compositing at the intended opacity without touching the atlas.
    this.draws.push({
      img,
      args,
      alpha: this.globalAlpha,
      comp: this.globalCompositeOperation,
    });
  }
}

function webpInfo(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString("ascii", 0, 4), "RIFF", `${file} is RIFF`);
  assert.equal(b.toString("ascii", 8, 12), "WEBP", `${file} is WEBP`);
  let off = 12;
  while (off + 8 <= b.length) {
    const fourcc = b.toString("ascii", off, off + 4);
    const size = b.readUInt32LE(off + 4);
    const d = off + 8;
    if (fourcc === "VP8X") {
      return {
        width: 1 + b.readUIntLE(d + 4, 3),
        height: 1 + b.readUIntLE(d + 7, 3),
        alpha: !!(b[d] & 0x10),
        bytes: b.length,
      };
    }
    if (fourcc === "VP8L") {
      return { width: 1 + ((b[d + 1] | (b[d + 2] << 8)) & 0x3fff), height: 1 + ((b[d + 2] >> 6 | (b[d + 3] << 2)) & 0x3fff), alpha: true, bytes: b.length };
    }
    if (fourcc === "VP8 ") {
      return { width: b.readUInt16LE(d + 6) & 0x3fff, height: b.readUInt16LE(d + 8) & 0x3fff, alpha: false, bytes: b.length };
    }
    off = d + size + (size % 2);
  }
  throw new Error(`No WebP chunk in ${file}`);
}

test("Art 160: both source atlases are 4×4 transparent sheets; every state samples a grounded, finite frame", () => {
  assert.equal(RIG_BASE_CELL, 128);
  assert.equal(RIG_LAYERS.length, 28);
  for (const f of ["art/lumi.webp", "art/combat.webp"]) {
    const info = webpInfo(path.join(ROOT, f));
    assert.equal(info.width, 1254, `${f} width`);
    assert.equal(info.height, 1254, `${f} height`);
    assert.equal(info.alpha, true, `${f} has an alpha channel`);
    assert.ok(info.bytes > 300_000, `${f} is the original high-detail artwork`);
  }

  // Legacy 20-part semantic layer list remains for save/UI documentation, while the
  // renderer draws the single baked atlas frame (no second procedural character).
  assert.equal(ANIM_STATES.length, 27);
  assert.equal(new Set(ANIM_STATES).size, 27);
  assert.equal(IDLE_INTERACTIONS.length, 7);
  assert.equal(Object.keys(LUMI_STAGE_LOOKS).length, 5);
  for (const def of DRAGON_STAGES) {
    assert.equal(LUMI_STAGE_LOOKS[def.id].name, def.name, `Stage ${def.id} look matches progression name`);
    assert.match(LUMI_STAGE_LOOKS[def.id].aura, /^#[0-9a-f]{6}$/i);
  }

  const cases = [
    ["Idle", {}, {}],
    ["Blink", {}, {}],
    ["Walk", { gait: { ...newGait(), speed: 0.3, phase: 0.55, amplitude: 0.3 }, vx: 120, dir: { x: 1, y: 0 } }, {}],
    ["Run", { gait: { ...newGait(), speed: 0.9, phase: 1.05, amplitude: 0.9 }, vx: 250, dir: { x: 1, y: 0 } }, {}],
    ["Start", { gait: { ...newGait(), speed: 0.25, rebound: 0.4, phase: 0.1 }, vx: 80, dir: { x: 1, y: 0 } }, {}],
    ["Stop", { brake: 0.1, gait: { ...newGait(), speed: 0.1 }, vx: 20 }, {}],
    ["Turn", { gait: { ...newGait(), speed: 0.5, turn: 0.8 }, vx: 100 }, {}],
    ["Dash", { dash: 0.1, vx: 250, dir: { x: 1, y: 0 } }, {}],
    ["Attack1", { attack: 0.1, total: 0.23, combo: 0 }, {}],
    ["Attack2", { attack: 0.15, total: 0.27, combo: 1 }, {}],
    ["Attack3", { attack: 0.15, total: 0.29, combo: 2 }, {}],
    ["Attack4", { attack: 0.2, total: 0.34, combo: 3 }, {}],
    ["Attack5", { attack: 0.25, total: 0.44, combo: 4 }, {}],
    ["Charge", { charging: true, charge: 0.8, chargeTier: 2 }, {}],
    ["ChargeAttack", { attack: 0.1, total: 0.22, chargeRelease: 0.25 }, {}],
    ["Guard", { shield: 0.8, art: "guard" }, {}],
    ["Counter", { counterAnim: 0.25 }, {}],
    ["Hit", { hitTimer: 0.18 }, {}],
    ["Knockback", { knockbackTimer: 0.22 }, {}],
    ["Cast", { cast: 0.3 }, {}],
    ["Fly", { flying: true, flyHeight: 30 }, {}],
    ["Aerial", { airRaid: 0.3, attack: 0.2, total: 0.24 }, {}],
    ["Land", { landTimer: 0.18 }, {}],
    ["Victory", { victory: 1.0 }, {}],
    ["Rest", { restTimer: 1.0 }, {}],
    ["Death", { hitTimer: 0.2 }, {}],
    ["Interact", {}, { gesture: "flapWings" }],
  ];
  assert.equal(cases.length, 27, "Every animation state is sampled by this test");
  const seenClips = new Set();
  for (const [state, extra, opts] of cases) {
    const out = sampleLumiFrame(state, makePlayer(extra), 0.35, { time: 0.35, appearance: 3, actionProgress: 0.5, ...opts });
    assert.ok(out.sheet === "lumi" || out.sheet === "combat", `${state} uses a real atlas sheet`);
    assert.ok(Number.isInteger(out.index) && out.index >= 0 && out.index < 16, `${state} cell index valid`);
    assert.ok(out.ax > 0 && out.ax < 314, `${state} x anchor inside cell`);
    assert.ok(out.ay > 250 && out.ay <= 300, `${state} y anchor is near the ground line`);
    assert.ok(Number.isFinite(out.ax) && Number.isFinite(out.ay), `${state} anchors finite`);
    assert.ok(Math.abs(out.base) === 1, `${state} base facing valid`);
    assert.ok(Math.abs(out.tilt) < 1.1, `${state} tilt bounded`);
    assert.ok(Math.abs(out.squashY - 1) < 0.08, `${state} never pops in scale`);
    assert.ok(out.lift >= 0 && out.lift < 60, `${state} lift bounded`);
    assert.ok(out.alpha > 0.7 && out.alpha <= 1, `${state} opacity valid`);
    seenClips.add(out.clip);
  }
  assert.ok(seenClips.size >= 20, "Sampler produces distinct state clips");
});

test("Art 160: five-hit combo + charged strike map onto distinct illustrated combat sequences", () => {
  const combos = [];
  for (let k = 0; k < 5; k++) {
    const total = [0.23, 0.27, 0.29, 0.34, 0.44][k];
    const seq = [];
    for (const u of [0.02, 0.2, 0.5, 0.85]) {
      const p = makePlayer({ attack: total * (1 - u), total, combo: k });
      const out = sampleLumiFrame(`Attack${k + 1}`, p, 0, { time: 0 });
      seq.push(`${out.sheet}:${out.index}`);
    }
    assert.ok(new Set(seq).size >= 3, `Attack${k + 1} is a multi-frame sequence, not a rocking single image`);
    combos.push(seq);
  }
  // Distinct attack identities
  for (let a = 0; a < combos.length; a++) {
    for (let b = a + 1; b < combos.length; b++) {
      assert.notDeepEqual(combos[a], combos[b], `Attack${a + 1} and Attack${b + 1} differ`);
    }
  }
  // Attack 5 opens with the overhead Lumi windup frame and finishes on a combat recovery.
  assert.equal(combos[4][0], "lumi:12");
  assert.ok(combos[4].includes("combat:8") || combos[4].includes("combat:10"));
  // Charged release uses its own heavy sequence (windup -> overhead -> cut -> low recovery)
  const heavy = [];
  for (const u of [0.05, 0.35, 0.6, 0.9]) {
    const p = makePlayer({ attack: 0.22 * (1 - u), total: 0.22, chargeRelease: 0.3, combo: 4 });
    heavy.push(sampleLumiFrame("ChargeAttack", p, 0, { time: 0 }).index);
  }
  assert.deepEqual(heavy, [12, 8, 10, 11]);
  // Guard, cast, charge, victory and death have dedicated readable poses
  assert.equal(sampleLumiFrame("Guard", makePlayer({ shield: 0.8 }), 0.1).index, 0);
  assert.equal(sampleLumiFrame("Cast", makePlayer({ cast: 0.3 }), 0.1).index, 14);
  assert.equal(sampleLumiFrame("Charge", makePlayer({ charging: true }), 0.1).index, 14);
  assert.equal(sampleLumiFrame("Victory", makePlayer({ victory: 1 }), 0.1).index, 15);
  assert.equal(sampleLumiFrame("Death", makePlayer(), 0.5).index, 14);
  assert.ok(sampleLumiFrame("Death", makePlayer(), 0.5).tilt < -0.5, "Death collapses into a grounded fall pose");
  // Counter progresses through brace -> rising slash -> overhead strike
  const counterFrames = [0.34, 0.18, 0.12, 0.02].map(
    (remaining) => sampleLumiFrame("Counter", makePlayer({ counterAnim: remaining }), 0.1).index,
  );
  assert.deepEqual(counterFrames, [0, 5, 8, 3], "Counter flows through brace -> rising slash -> overhead strike -> recovery");
  // Aerial raid dives before landing
  const aerialFrames = [0.3, 0.18, 0.06].map(
    (airRaid) => sampleLumiFrame("Aerial", makePlayer({ airRaid, attack: 0.2, total: 0.24 }), 0.1).index,
  );
  assert.ok(new Set(aerialFrames).size >= 2, "Aerial raid changes pose during the dive");
});

test("Art 160: 8-direction locomotion picks side/back/front rows with distance-synced frames and stable ground anchors", () => {
  const cases = [
    [[1, 0], "side", 1, 0],
    [[-1, 0], "side", -1, 0],
    [[0, -1], "back", 1, 8],
    [[0, 1], "front", 1, 4],
    [[1, -1], "back", 1, 8],
    [[-1, -1], "back", -1, 8],
    [[1, 1], "front", 1, 4],
    [[-1, 1], "front", -1, 4],
  ];
  for (const [[dx, dy], row, face, baseIndex] of cases) {
    const p = makePlayer({
      vx: dx * 220,
      vy: dy * 220,
      dir: { x: dx, y: dy },
      face: dx < 0 ? -1 : 1,
      gait: { ...newGait(), speed: 0.9, phase: 0.55, amplitude: 0.9 },
    });
    const dir = resolveMoveDirection(p);
    assert.equal(dir.row, row, `row for (${dx},${dy})`);
    assert.equal(dir.face, face, `face for (${dx},${dy})`);
    const f1 = sampleLumiFrame("Run", p, 0.2, { time: 0.2 });
    assert.equal(f1.row, row);
    assert.equal(f1.face, face);
    assert.equal(f1.sheet, "lumi");
    assert.equal(f1.index, baseIndex + 1, `phase 0.55 selects second frame of ${row} row`);
  }
  // Four phase steps form the 4-frame loop for side, back and front rows.
  const phaseSteps = [0.55, 1.05, 1.55, 2.05];
  for (const [row, base] of [["side", 0], ["back", 8], ["front", 4]]) {
    const dir = row === "side" ? { x: 1, y: 0 } : row === "back" ? { x: 0, y: -1 } : { x: 0, y: 1 };
    const frames = phaseSteps.map((phase) => {
      const p = makePlayer({
        vx: dir.x * 220,
        vy: dir.y * 220,
        dir,
        gait: { ...newGait(), speed: 0.9, phase, amplitude: 0.9 },
      });
      return sampleLumiFrame("Run", p, 0.2, { time: 0.2 }).index;
    });
    assert.deepEqual(frames, [base + 1, base + 2, base + 3, base], `${row} cycles all four illustrated frames`);
  }
  // Ground anchors are consistent inside each grounded row, so feet never slide
  // vertically between frames. Back row has one illustrated flight phase (larger
  // lift), which is why its spread is slightly wider.
  for (const [row, indices] of [["side", [0, 1, 2, 3]], ["front", [4, 5, 6, 7]], ["back", [8, 9, 10, 11]]]) {
    // Read anchors for each illustrated frame through the sampler by forcing phase.
    const dir = row === "side" ? { x: 1, y: 0 } : row === "back" ? { x: 0, y: -1 } : { x: 0, y: 1 };
    const anchors = [];
    for (const idx of indices) {
      const p = makePlayer({
        gait: { ...newGait(), speed: 0.9, phase: 0.55 },
        vx: dir.x * 220,
        vy: dir.y * 220,
        dir,
      });
      p.gait.phase = [0, 0.5, 1, 1.5][idx - indices[0]] + 0.05;
      anchors.push(sampleLumiFrame("Run", p, 0.2, { time: 0.2 }).ay);
    }
    const spread = Math.max(...anchors) - Math.min(...anchors);
    assert.ok(spread <= 8, `${row} foot anchor spread ${spread}px stays grounded`);
    assert.ok(anchors.every((v) => v >= 285 && v <= 297), `${row} foot line near cell ground`);
  }
  // No step ever alters scale or the atlas base cell.
  const sizeSamples = ["Idle", "Run", "Attack5", "Aerial", "Victory", "Land"].map((st) =>
    sampleLumiFrame(st, makePlayer({ attack: 0.2, total: 0.44, combo: 4, airRaid: 0.2, victory: 1, landTimer: 0.2 }), 0.2, { time: 0.2 }),
  );
  for (const s of sizeSamples) {
    assert.ok(Math.abs(s.squashY - 1) <= 0.03, "Presentation never pops character size");
  }
});

test("Art 160: blink and idle interactions are natural layered accents, not whole-sprite shaking", () => {
  // Idle cycles four illustrated frames while breathing/swaying around a fixed anchor.
  const frames = new Set();
  let maxTilt = 0;
  for (const time of [0.1, 0.7, 1.3, 1.9, 2.5]) {
    const out = sampleLumiFrame("Idle", makePlayer(), 0.2, { time });
    frames.add(out.index);
    maxTilt = Math.max(maxTilt, Math.abs(out.tilt));
    assert.ok(out.ay === 290 || out.ay === 291, "front idle anchors share the same ground line within 1px");
    assert.equal(out.ax, 160);
  }
  assert.ok(frames.size >= 4, "Idle loops through all four front illustrated frames");
  assert.ok(maxTilt > 0.005 && maxTilt < 0.08, "Idle sway is subtle and grounded");

  const rig = new LumiRig();
  const atlas = { lumi: { width: 1254, height: 1254 }, combat: { width: 1254, height: 1254 } };
  // Blink closes the eyelids over the front idle frame and opens again.
  rig.blinkProgress = 0.1;
  rig.blinkDuration = 0.16;
  rig.update(makePlayer({ idleSec: 0 }), FIXED_DT, 1, true, -1);
  assert.equal(rig.state, "Blink");
  assert.equal(rig.sprite.blink, true);
  assert.ok(rig.blinkAmount > 0.5, "Eyes are closed mid-blink");
  const ctx = new FakeCtx();
  rig.draw(ctx, 100, 200, { atlas, scale: 1.5, appearance: 2, drawShadow: true });
  assert.equal(ctx.draws.length, 1, "Only the baked atlas character is drawn");
  assert.equal(ctx.draws[0].img, atlas.lumi);
  assert.ok(ctx.ops.some(([name, args]) => name === "ellipse" && args[2] > 8), "Blink overlay is an eyelid accent");
  // A moving character never gets the idle blink overlay.
  rig.reset();
  rig.blinkProgress = 0.1;
  rig.update(
    makePlayer({ gait: { ...newGait(), speed: 0.9, phase: 0.55, amplitude: 0.9 }, vx: 240, dir: { x: 1, y: 0 } }),
    FIXED_DT,
    1,
    true,
    -1,
  );
  assert.equal(rig.state, "Run");
  assert.equal(rig.sprite.blink, false);

  // Every idle interaction maps to a distinct Interact pose/envelope and cleanly ends.
  const gestures = ["fixHair", "yawn", "lookPet", "flapWings", "playStarlight", "lookAround"];
  const signatures = new Set();
  for (const g of gestures) {
    rig.reset();
    assert.equal(rig.triggerGesture(g), g);
    rig.update(makePlayer({ idleSec: 0 }), FIXED_DT, 2, true, -1);
    assert.equal(rig.state, "Interact");
    assert.equal(rig.sprite.clip, "interact");
    assert.equal(rig.idleAction, g);
    signatures.add(`${rig.sprite.sheet}:${rig.sprite.index}:${rig.sprite.fx}`);
    for (let i = 0; i < 40; i++) rig.update(makePlayer({ idleSec: 0 }), FIXED_DT, 2, true, -1);
    for (let i = 0; i < 220; i++) rig.update(makePlayer({ idleSec: 0 }), FIXED_DT, 2, true, -1);
    assert.notEqual(rig.state, "Interact", `${g} ends cleanly`);
    assert.equal(rig.manualGesture, null);
  }
  assert.ok(signatures.size >= 5, "Interactions use visibly distinct pose/effect combinations");
  // triggerGesture("blink") is allowed explicitly and never breaks the state machine.
  rig.reset();
  rig.triggerGesture("blink");
  rig.update(makePlayer({ idleSec: 0 }), FIXED_DT, 1, true, -1);
  assert.equal(rig.state, "Interact");
  assert.ok(rig.blinkProgress > 0);
});

test("Art 160: rig draw composes exactly one atlas character for all states and all five appearances", () => {
  const rig = new LumiRig();
  const atlas = { lumi: { width: 1254, height: 1254 }, combat: { width: 1254, height: 1254 } };
  const cases = [
    ["Idle", {}, false],
    ["Run", { vx: 250, dir: { x: 1, y: 0 }, gait: { ...newGait(), speed: 0.9, phase: 0.55, amplitude: 0.9 } }, false],
    ["Dash", { dash: 0.1 }, false],
    ["Attack1", { attack: 0.1, total: 0.23, combo: 0 }, false],
    ["Attack2", { attack: 0.15, total: 0.27, combo: 1 }, false],
    ["Attack3", { attack: 0.15, total: 0.29, combo: 2 }, false],
    ["Attack4", { attack: 0.2, total: 0.34, combo: 3 }, false],
    ["Attack5", { attack: 0.25, total: 0.44, combo: 4 }, false],
    ["Charge", { charging: true, chargeTier: 2 }, false],
    ["ChargeAttack", { attack: 0.1, total: 0.22, chargeRelease: 0.2 }, false],
    ["Guard", { shield: 0.8 }, false],
    ["Counter", { counterAnim: 0.25 }, false],
    ["Hit", { hitTimer: 0.18 }, false],
    ["Knockback", { knockbackTimer: 0.22 }, false],
    ["Cast", { cast: 0.3 }, false],
    ["Fly", { flying: true, flyHeight: 30 }, false],
    ["Aerial", { airRaid: 0.3, attack: 0.2, total: 0.24 }, false],
    ["Land", { landTimer: 0.18 }, false],
    ["Victory", { victory: 1 }, false],
    ["Rest", { restTimer: 1 }, false],
    ["Death", { hitTimer: 0.2 }, true],
  ];
  for (const appearance of [1, 2, 3, 4, 5]) {
    for (const [state, extra, dead] of cases) {
      rig.reset();
      rig.update(makePlayer(extra), FIXED_DT, appearance, true, -1, dead);
      const ctx = new FakeCtx();
      rig.draw(ctx, 200, 300, {
        atlas,
        scale: 1.08,
        appearance,
        weaponStyle: { hue: "#7de4ff", edge: "#dff8ff" },
        flash: 0.1,
        buff: state === "Guard",
        lowHp: state === "Hit",
        drawShadow: true,
      });
      assert.equal(ctx.draws.length, 1, `${state}/stage${appearance} draws exactly one baked character`);
      const d = ctx.draws[0];
      assert.equal(d.img, rig.sprite.sheet === "combat" ? atlas.combat : atlas.lumi);
      const [, , srcW, srcH, dstX, dstY, dstW, dstH] = d.args;
      assert.ok(Math.abs(srcW - 313.5) < 1e-6 && Math.abs(srcH - 313.5) < 1e-6, "source is one 1254/4 atlas cell");
      assert.equal(dstX, 0);
      assert.equal(dstY, 0);
      assert.equal(dstW, 314);
      assert.equal(dstH, 314);
      assert.ok(ctx.ops.some(([name, args]) => name === "translate" && args[0] === -rig.sprite.ax && args[1] === -rig.sprite.ay), "feet anchor is translated to world origin");
    }
  }
  // Existing Stage-5 Astral Dragon avatar renderer remains intact and callable.
  const ctx = new FakeCtx();
  drawDragonAvatar(ctx, 100, 200, 1.2, { face: 1, attack: 0, total: 0.35 }, null);
  assert.ok(ctx.ops.length > 20, "Astral Dragon avatar renderer still draws its full form");
  assert.ok(ctx.draws.length === 0, "No atlas human sprite is used as the dragon avatar");
  // Missing atlas never throws (safe preload fallback).
  const empty = new FakeCtx();
  rig.reset();
  rig.update(makePlayer(), FIXED_DT, 1, true, -1);
  rig.draw(empty, 0, 0, { atlas: null });
  assert.equal(empty.draws.length, 0);
});

test("Art 160: loaded stage-3/4/5 wing aura replaces procedural backdrop; stages 1-2 and missing images keep fallbacks", () => {
  const rig = new LumiRig();
  const atlas = { lumi: { width: 1254, height: 1254 }, combat: { width: 1254, height: 1254 } };
  const aura = { width: 900, height: 700 }; // art/lumi_aura_stageN.webp (loaded)
  const scale = 1.08;

  // Stage 3-5: generated aura is painted behind the character, the atlas is still drawn
  // exactly once, and the procedural moon/crystal, star-ring and galaxy/halo blocks are
  // skipped (they are the only setLineDash users in the rig draw path).
  for (const appearance of [3, 4, 5]) {
    rig.reset();
    rig.update(makePlayer(), FIXED_DT, appearance, true, -1);
    const ctx = new FakeCtx();
    rig.draw(ctx, 200, 300, { atlas, scale, appearance, stageAura: aura });
    const auraDraws = ctx.draws.filter((d) => d.img === aura);
    assert.equal(auraDraws.length, 1, `stage${appearance} draws the wing aura exactly once`);
    assert.equal(ctx.draws.length, 2, `stage${appearance} draws aura + one baked atlas character`);
    assert.equal(ctx.draws[0].img, aura, `stage${appearance} aura sits behind the character`);
    assert.equal(ctx.draws[1].img, atlas.lumi, `stage${appearance} atlas character is drawn exactly once`);
    const [dx, dy, dw, dh] = auraDraws[0].args;
    assert.ok(Math.abs(dx - -94 * scale) < 1e-9, "aura left edge");
    assert.ok(Math.abs(dy - -150 * scale) < 1e-9, "aura top edge");
    assert.ok(Math.abs(dw - 188 * scale) < 1e-9, "aura width");
    assert.ok(Math.abs(dh - 146.2 * scale) < 1e-9, "aura height");
    assert.equal(auraDraws[0].alpha, 0.9, "battle aura opacity");
    assert.equal(auraDraws[0].comp, "source-over", "aura keeps true colours over bright maps");
    assert.equal(
      ctx.ops.some(([name]) => name === "setLineDash"),
      false,
      `stage${appearance} procedural moon/crystal/star-ring/galaxy blocks are skipped`,
    );
    assert.ok(
      ctx.ops.filter(([name]) => name === "arc").length >= 2,
      `stage${appearance} drawStageFront star motes are still painted in front`,
    );
    // Preview (hero showcase) uses the slightly stronger opacity on the same rect.
    rig.reset();
    rig.update(makePlayer(), FIXED_DT, appearance, true, -1);
    const preview = new FakeCtx();
    rig.draw(preview, 200, 300, { atlas, scale, appearance, stageAura: aura, preview: true });
    const previewAura = preview.draws.filter((d) => d.img === aura);
    assert.equal(previewAura.length, 1, `stage${appearance} preview draws the aura once`);
    assert.equal(previewAura[0].alpha, 0.96, "preview aura opacity");
    assert.equal(previewAura[0].comp, "source-over");
    assert.equal(preview.draws.length, 2);
  }

  // Stage 1-2: supplying a stageAura image must not change the existing look at all.
  for (const appearance of [1, 2]) {
    for (const withAura of [false, true]) {
      rig.reset();
      rig.update(makePlayer(), FIXED_DT, appearance, true, -1);
      const ctx = new FakeCtx();
      rig.draw(ctx, 200, 300, {
        atlas,
        scale,
        appearance,
        stageAura: withAura ? aura : null,
      });
      assert.equal(ctx.draws.length, 1, `stage${appearance} draws only the atlas character`);
      assert.equal(ctx.draws[0].img, atlas.lumi);
      assert.equal(ctx.draws.some((d) => d.img === aura), false, `stage${appearance} never draws the wing aura`);
      assert.equal(ctx.ops.some(([name]) => name === "setLineDash"), false, `stage${appearance} uses no procedural backdrop`);
    }
  }

  // Missing / still-loading / zero-width images fall back to the procedural stage 3-5 art.
  for (const appearance of [3, 4, 5]) {
    for (const badAura of [null, { width: 0, height: 0 }]) {
      rig.reset();
      rig.update(makePlayer(), FIXED_DT, appearance, true, -1);
      const ctx = new FakeCtx();
      rig.draw(ctx, 200, 300, { atlas, scale, appearance, stageAura: badAura });
      assert.equal(ctx.draws.length, 1, `stage${appearance} fallback draws only the atlas character`);
      assert.equal(ctx.draws[0].img, atlas.lumi);
      assert.ok(
        ctx.ops.some(([name]) => name === "setLineDash"),
        `stage${appearance} procedural backdrop remains when no aura image is loaded`,
      );
    }
  }
});

test("Art 160: stage-5 astral dragon avatar uses the 560×440 true-dragon art and keeps the procedural fallback", () => {
  const dragonImg = { complete: true, naturalWidth: 560, naturalHeight: 440, width: 560, height: 440 };
  const player = { face: 1, attack: 0, total: 0.35 };

  // Loaded image: exactly one dragon draw, grounded rect and finite coordinates.
  const ctx = new FakeCtx();
  drawDragonAvatar(ctx, 100, 200, 1.2, player, dragonImg);
  assert.equal(ctx.draws.length, 1, "True-dragon avatar is the only image drawn");
  assert.equal(ctx.draws[0].img, dragonImg, "Uses art/lumi_dragon.webp, never an atlas human sprite");
  const [dx, dy, dw, dh] = ctx.draws[0].args;
  assert.equal(dx, -116, "dragon rect left");
  assert.equal(dy, -176, "dragon rect top");
  assert.equal(dw, 232, "dragon rect width");
  assert.equal(dh, 182, "dragon rect height");
  assert.ok(Math.abs(dw / dh - 560 / 440) < 0.005, "dragon draw rect preserves the 560:440 art ratio");
  assert.ok(dy + dh > 0 && dy + dh <= 12, "image feet/tail anchor remains near the ground line y");
  for (const a of ctx.draws[0].args) assert.ok(Number.isFinite(a), "dragon draw coordinates are finite");
  // Domain ring, ground shadow, hover lift and blend state stay layered around the image.
  assert.ok(ctx.ops.some(([name, args]) => name === "ellipse" && args[2] === 145), "Dragon Soul Domain Ring kept");
  assert.ok(ctx.ops.some(([name, args]) => name === "ellipse" && args[2] === 56), "Ground shadow kept");
  assert.ok(
    ctx.ops.some(([name, args]) => name === "translate" && args[0] === 0 && Math.abs(args[1] - -(22 + Math.sin(1.2 * 4.5) * 6)) < 1e-9),
    "Hover lift still applied before the dragon draw",
  );

  // Face flip + attack pulse are applied as transforms around the same art rect.
  const flipped = new FakeCtx();
  drawDragonAvatar(flipped, 100, 200, 1.2, { face: -1, attack: 0.2, total: 0.4 }, dragonImg);
  assert.equal(flipped.draws.length, 1);
  assert.equal(flipped.draws[0].img, dragonImg);
  assert.ok(
    flipped.ops.some(([name, args]) => name === "scale" && args[0] < -1 && args[1] > 1),
    "Facing flip and attack pulse are still applied to the dragon art",
  );

  // No image / not yet decoded: full procedural dragon fallback, zero image draws.
  for (const fallbackImg of [
    null,
    { complete: false, naturalWidth: 0, width: 560, height: 440 },
    { complete: true, naturalWidth: 0, width: 560, height: 440 },
    { width: 560, height: 440 },
  ]) {
    const fb = new FakeCtx();
    drawDragonAvatar(fb, 100, 200, 1.2, player, fallbackImg);
    assert.equal(fb.draws.length, 0, "Procedural dragon fallback draws no image");
    assert.ok(fb.ops.length > 20, "Procedural dragon fallback still renders its full form");
  }
});

test("Art 160: engine wires aerial raid, charged release and death into the new animation states without touching combat numbers", () => {
  // --- Aerial raid: flight attack enters Aerial before Land/Idle ---
  {
    const s = fresh();
    s.dragon.stage = 3;
    const g = new Game(s);
    assert.equal(g.command("fly"), true);
    for (let i = 0; i < 24; i++) g.tick(FIXED_DT);
    g.spawn(0, g.p.x + 110, g.p.y);
    g.mobs[0].hp = 5000;
    g.mobs[0].speed = 0;
    const hp0 = g.mobs[0].hp;
    assert.equal(g.command("attack"), true);
    assert.equal(g.p.flying, false);
    assert.ok(g.p.airRaid > 0, "Aerial raid arms its presentation timer");
    assert.ok(g.mobs[0].hp < hp0, "Aerial raid damage is unchanged");
    const rig = new LumiRig();
    rig.update(g.p, FIXED_DT, s.dragon.appearance, true, -1, g.s.hp <= 0);
    assert.equal(rig.state, "Aerial");
    for (let i = 0; i < 18; i++) g.tick(FIXED_DT);
    rig.update(g.p, FIXED_DT, s.dragon.appearance, true, -1, g.s.hp <= 0);
    assert.equal(rig.state, "Aerial", "Dive state persists through the 0.34s aerial window");
    for (let i = 0; i < 36; i++) g.tick(FIXED_DT);
    assert.equal(g.p.airRaid, 0, "Aerial timer is part of PLAYER_TIMERS and expires cleanly");
    rig.update(g.p, FIXED_DT, s.dragon.appearance, true, -1, g.s.hp <= 0);
    assert.notEqual(rig.state, "Aerial");
  }

  // --- Charged release: enters ChargeAttack while keeping combo-5 damage fields ---
  {
    const s = fresh();
    const g = new Game(s);
    g.p.charging = true;
    g.p.charge = 0.85;
    assert.equal(g.command("chargeRelease", { x: 1, y: 0 }), true);
    assert.ok(g.p.chargeRelease > 0, "Charge release exposes a presentation timer");
    assert.equal(g.p.attack, g.p.total);
    const rig = new LumiRig();
    rig.update(g.p, FIXED_DT, 1, false, -1, false);
    assert.equal(rig.state, "ChargeAttack");
    assert.ok(rig.sprite.sheet === "lumi" || rig.sprite.sheet === "combat");
    let safety = 0;
    while (g.p.chargeRelease > 0 && safety++ < 80) g.tick(FIXED_DT);
    assert.equal(g.p.chargeRelease, 0);
    rig.update(g.p, FIXED_DT, 1, false, -1, false);
    assert.notEqual(rig.state, "ChargeAttack");
  }

  // --- Death: lethal hurt keeps the KO flow, rig renders Death with top priority ---
  {
    const s = fresh();
    const g = new Game(s);
    s.hp = 5;
    g.hurt(999);
    assert.equal(s.hp, 0);
    assert.equal(g.ko, true);
    const rig = new LumiRig();
    rig.update(g.p, FIXED_DT, 1, false, -1, s.hp <= 0);
    assert.equal(rig.state, "Death");
    for (let i = 0; i < 70; i++) {
      g.tick(FIXED_DT);
      rig.update(g.p, FIXED_DT, 1, false, -1, s.hp <= 0);
    }
    assert.equal(rig.state, "Death");
    assert.ok(rig.sprite.tilt < -0.5, "Death finishes in a collapsed pose");
    assert.ok(rig.sprite.alpha < 1);
  }
});

test("Art 160: appearance switching is cosmetic only, persists, and old saves migrate to Stage-1 appearance", () => {
  // Five looks: switch freely among unlocked forms; stage, abilities and stats never move.
  const s = fresh();
  s.level = 50;
  s.stage = 11;
  s.dragon.stage = 5;
  s.dragon.unlockedAppearances = [1, 2, 3, 4, 5];
  s.dragon.appearance = 5;
  const baseStats = JSON.stringify(stats(s));
  const baseAbilities = JSON.stringify(dragonAbilities(s));
  for (const id of [1, 2, 3, 4, 5]) {
    const res = setDragonAppearance(s, id);
    assert.equal(res.ok, true, `Stage ${id} appearance switch allowed`);
    assert.equal(s.dragon.appearance, id);
    assert.equal(s.dragon.stage, 5, "Appearance never changes evolution stage");
    assert.equal(JSON.stringify(stats(s)), baseStats, "Appearance never changes combat stats");
    assert.equal(JSON.stringify(dragonAbilities(s)), baseAbilities, "Appearance never changes unlocked abilities");
    const reloaded = parseSave(JSON.stringify(s));
    assert.equal(reloaded.dragon.appearance, id, "Appearance persists through save/reload");
    assert.deepEqual(reloaded.dragon.unlockedAppearances, [1, 2, 3, 4, 5]);
  }
  // Locked appearance is rejected and leaves current look untouched.
  const s2 = fresh();
  s2.dragon.stage = 2;
  s2.dragon.unlockedAppearances = [1, 2];
  s2.dragon.appearance = 1;
  assert.equal(setDragonAppearance(s2, 5).ok, false);
  assert.equal(s2.dragon.appearance, 1);
  assert.equal(s2.dragon.stage, 2);

  // Sanitizer clamps stale / out-of-stage previews and never drops the current stage unlock.
  const clamped = sanitizeDragonState({ stage: 4, appearance: 5, unlockedAppearances: [1, 2, 5] });
  assert.equal(clamped.stage, 4);
  assert.equal(clamped.appearance, 4, "Preview above current stage falls back to current stage");
  assert.deepEqual(clamped.unlockedAppearances, [1, 2, 3, 4]);
  const kept = sanitizeDragonState({ stage: 4, appearance: 2, unlockedAppearances: [1, 2] });
  assert.equal(kept.appearance, 2);
  assert.deepEqual(kept.unlockedAppearances, [1, 2, 3, 4]);

  // Legacy 1.4 save (no dragon/talentTree/etc.) preserves progress, gets Stage 1 look
  // and leaves the raw data intact for the pre-1.5 backup copy.
  const legacy = fresh();
  delete legacy.dragon;
  delete legacy.talentTree;
  delete legacy.companion;
  delete legacy.awakening;
  delete legacy.soundscape;
  legacy.level = 27;
  legacy.coins = 1234;
  legacy.sword = 7;
  legacy.ending = 0;
  legacy.stage = 11;
  legacy.talents = [2, 1, 1];
  const raw = JSON.stringify(legacy);
  assert.equal(needsMigration(raw), true);
  const migrated = parseSave(raw);
  assert.equal(JSON.stringify(legacy), raw, "Migration never mutates the raw save");
  assert.equal(migrated.level, 27);
  assert.equal(migrated.coins, 1234);
  assert.equal(migrated.sword, 7);
  assert.equal(migrated.dragon.stage, 1);
  assert.equal(migrated.dragon.appearance, 1);
  assert.deepEqual(migrated.dragon.unlockedAppearances, [1]);
  assert.equal(needsMigration(JSON.stringify(migrated)), false);

  // Saves even older than the 1.1 array schema (missing pages/talents/bonds) also
  // migrate additively without losing existing fields; corrupt arrays still throw.
  const ultra = JSON.parse(raw);
  delete ultra.pages;
  delete ultra.talents;
  delete ultra.bonds;
  delete ultra.fish;
  ultra.fish = [0, 0, 0, 0, 0];
  const ultraRaw = JSON.stringify(ultra);
  assert.equal(needsMigration(ultraRaw), true);
  const ultraMigrated = parseSave(ultraRaw);
  assert.equal(ultraMigrated.level, 27);
  assert.equal(ultraMigrated.coins, 1234);
  assert.deepEqual(ultraMigrated.pages, [false, false, false]);
  assert.deepEqual(ultraMigrated.talents, [0, 0, 0]);
  assert.deepEqual(ultraMigrated.bonds, [0, 0]);
  assert.equal(JSON.stringify(ultra), ultraRaw, "Ultra-legacy migration keeps raw input intact");
  assert.throws(() => parseSave(JSON.stringify({ ...JSON.parse(ultraRaw), bonds: "bad" })), "Corrupt array still rejected");
  // Save keys & backup keys stay namespaced per slot (no cross-slot clobbering).
  assert.equal(key(1), "bellvale.story.1.1");
  assert.equal(backupKey(3), "bellvale.backup.1.3");
  assert.notEqual(key(1), backupKey(1));
});

test("Art 160: hero showcase renders the current appearance, all unlocked switches and locked states", async () => {
  const { renderHeroHub } = await import("../js/ui150.js");
  const ui = {
    heroTab: "overview",
    talentTreeTab: "sword",
    selectedTalent: "sw_mastery",
    petTab: 0,
    pokeLine: "",
    pokeAppearance: 0,
  };
  const s = fresh();
  s.level = 50;
  s.stage = 11;
  s.ending = 0;
  s.dragon.stage = 5;
  s.dragon.unlockedAppearances = [1, 2, 3, 4, 5];
  s.bonds = [12, 12];
  // Current appearance (not the evolution stage) drives badge, title, active pill and dialogue.
  for (const id of [1, 2, 3, 4, 5]) {
    s.dragon.appearance = id;
    const html = renderHeroHub(s, ui);
    const def = DRAGON_STAGES[id - 1];
    assert.ok(html.includes(`阶外观 · ${def.name}`), `Overview badge follows appearance ${id}`);
    assert.ok(html.includes(`露弥 · ${def.title}`), `Overview title follows appearance ${id}`);
    assert.equal(html.includes(`data-appearance="${id}" aria-pressed="true"`), true, `Pill ${id} marked active`);
    assert.ok(html.includes(`data-action="app:${id}"`), `Unlocked appearance ${id} is switchable`);
    assert.ok(html.includes(`当前「${def.name}」`), "Switch section names current appearance");
    assert.ok(html.includes("进化阶位 Ⅴ · 永夜星神"), "Evolution stage remains visible separately");
    assert.ok(html.includes("不改变战斗能力"), "UI explains appearance/ability separation");
    assert.ok(html.includes("已解锁 5/5 形态"), "Unlock count shown");
  }
  // Evolution tab exposes all five portraits and lets unlocked forms switch from the rail.
  s.dragon.appearance = 2;
  const evo = renderHeroHub(s, { ...ui, heroTab: "evolve" });
  assert.equal((evo.match(/evo-step-thumb/g) || []).length, 5, "Five-stage rail uses all five portraits");
  assert.equal((evo.match(/data-action="app:\d"/g) || []).length >= 5, true, "All unlocked forms switchable in rail");
  assert.ok(evo.includes("当前「星辉觉醒」"));
  // Locked appearance: only unlocked forms get actions, locked pills remain disabled.
  const lockedState = fresh();
  lockedState.level = 15;
  lockedState.stage = 5;
  lockedState.dragon.stage = 2;
  lockedState.dragon.appearance = 1;
  lockedState.dragon.unlockedAppearances = [1, 2];
  const locked = renderHeroHub(lockedState, ui);
  assert.ok(locked.includes("阶外观 · 初生幼龙"));
  assert.ok(locked.includes('data-action="app:2"'), "Unlocked Stage 2 is switchable");
  assert.equal(locked.includes('data-action="app:3"'), false, "Locked Stage 3 has no switch action");
  assert.equal(locked.includes('data-action="app:4"'), false);
  assert.equal(locked.includes('data-action="app:5"'), false);
  const lockedEvo = renderHeroHub(lockedState, { ...ui, heroTab: "evolve" });
  assert.ok(lockedEvo.includes('data-action="app:2"'));
  assert.equal(lockedEvo.includes('data-action="app:5"'), false);
  // Every stage portrait referenced by the showcase exists on disk.
  for (const id of [1, 2, 3, 4, 5]) {
    assert.ok(fs.existsSync(path.join(ROOT, stagePortraitFor(id))), `Stage ${id} showcase art exists`);
  }
});

function stagePortraitFor(id) {
  return ["art/portrait.webp", "art/lumi_stage2.webp", "art/lumi_stage3.webp", "art/lumi_stage4.webp", "art/lumi_stage5.webp"][id - 1];
}

test("Art 160: five stage portraits are distinct transparent WebPs and registry resolves them without 404", async () => {
  const { ASSET_REGISTRY, stagePortraitUrl, readyCanvasAssetEntries } = await import("../js/assets150.js");
  const urls = [1, 2, 3, 4, 5].map((i) => stagePortraitUrl(i));
  const hashes = new Set();
  for (let i = 1; i <= 5; i++) {
    const rel = urls[i - 1];
    const abs = path.join(ROOT, rel);
    assert.ok(fs.existsSync(abs), `Stage ${i} portrait exists at ${rel}`);
    const info = webpInfo(abs);
    assert.equal(info.alpha, true, `Stage ${i} portrait has alpha`);
    if (i >= 3) {
      assert.equal(info.width, 700, `Stage ${i} portrait width 700`);
      assert.equal(info.height, 700, `Stage ${i} portrait height 700`);
      assert.ok(info.bytes > 120_000, `Stage ${i} portrait carries real effects, not a stub`);
      assert.equal(ASSET_REGISTRY[`lumi_stage${i}`].available, true, `Stage ${i} registered available`);
      assert.equal(ASSET_REGISTRY[`lumi_stage${i}`].file, rel);
    }
    hashes.add(crypto.createHash("sha256").update(fs.readFileSync(abs)).digest("hex"));
  }
  assert.equal(hashes.size, 5, "All five stage portraits are visually distinct files");
  for (const entry of readyCanvasAssetEntries()) {
    assert.ok(fs.existsSync(path.join(ROOT, entry.file)), `${entry.file} exists for canvas preload`);
  }
});

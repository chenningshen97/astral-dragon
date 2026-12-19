import test from "node:test";
import assert from "node:assert/strict";
import { LumiRig, RIG_LAYERS, ANIM_STATES, IDLE_INTERACTIONS } from "../js/rig.js";
import { newGait, advanceGait } from "../js/motion.js";
import { getSurfaceType } from "../js/world.js";
import { FIXED_DT } from "../js/perf.js";

function makePlayer(extra = {}) {
  return {
    vx: 0,
    vy: 0,
    face: 1,
    gait: newGait(),
    attack: 0,
    total: 0.3,
    combo: 0,
    dash: 0,
    cast: 0,
    art: null,
    shield: 0,
    charging: false,
    flying: false,
    flyHeight: 0,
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

test("Stage 3 Rig: atlas-driven 27-state animation machine and priority resolution", () => {
  for (const part of [
    "backHair",
    "frontHair",
    "sideHairL",
    "sideHairR",
    "face",
    "eyes",
    "eyelids",
    "mouth",
    "horns",
    "torso",
    "armFront",
    "forearmFront",
    "handFront",
    "legL",
    "legR",
    "shoeL",
    "shoeR",
    "backSkirt",
    "frontSkirt",
    "ribbonL",
    "ribbonR",
    "weapon",
    "wingL",
    "wingR",
    "tail",
  ]) {
    assert.ok(RIG_LAYERS.includes(part), `Rig includes ${part}`);
  }
  assert.equal(ANIM_STATES.length, 27);
  for (const added of ["Aerial", "ChargeAttack", "Death", "Interact"]) {
    assert.ok(ANIM_STATES.includes(added), `Refactor adds ${added} state`);
  }

  const rig = new LumiRig();
  const cases = [
    ["Idle", {}],
    ["Walk", { gait: { ...newGait(), speed: 0.3, amplitude: 0.3 } }],
    ["Run", { gait: { ...newGait(), speed: 0.9, amplitude: 0.9 } }],
    ["Stop", { brake: 0.1, gait: { ...newGait(), speed: 0.1 } }],
    ["Turn", { gait: { ...newGait(), speed: 0.5, turn: 0.8 } }],
    ["Dash", { dash: 0.12 }],
    ["Attack1", { attack: 0.15, combo: 0 }],
    ["Attack2", { attack: 0.15, combo: 1 }],
    ["Attack3", { attack: 0.15, combo: 2 }],
    ["Attack4", { attack: 0.15, combo: 3 }],
    ["Attack5", { attack: 0.15, combo: 4 }],
    ["Charge", { charging: true }],
    ["Guard", { shield: 0.8 }],
    ["Counter", { counterAnim: 0.25 }],
    ["Hit", { hitTimer: 0.18 }],
    ["Knockback", { knockbackTimer: 0.22 }],
    ["Cast", { cast: 0.3 }],
    ["Fly", { flying: true, flyHeight: 30 }],
    ["Land", { landTimer: 0.18 }],
    ["Victory", { victory: 1.0 }],
    ["Rest", { restTimer: 1.0 }],
    ["Aerial", { airRaid: 0.3, attack: 0.2, total: 0.24 }],
    ["ChargeAttack", { attack: 0.2, total: 0.22, chargeRelease: 0.3 }],
  ];
  for (const [expected, overrides] of cases) {
    const p = makePlayer(overrides);
    rig.blinkProgress = 0;
    rig.update(p, FIXED_DT, 1, true, -1);
    assert.equal(rig.state, expected, `Expected state ${expected}`);
  }
  // Death has top priority even while other timers are active
  rig.update(makePlayer({ hitTimer: 0.2, attack: 0.2 }), FIXED_DT, 1, true, -1, true);
  assert.equal(rig.state, "Death");
  assert.equal(rig.sprite.clip, "death");

  // Nurture interaction state is entered from the hero showcase gesture, then exits cleanly
  rig.reset();
  rig.triggerGesture("flapWings");
  rig.update(makePlayer(), FIXED_DT, 1, true, -1);
  assert.equal(rig.state, "Interact");
  assert.equal(rig.idleAction, "flapWings");
  for (let i = 0; i < 230; i++) rig.update(makePlayer({ idleSec: 0 }), FIXED_DT, 1, true, -1);
  assert.notEqual(rig.state, "Interact");
  assert.equal(rig.manualGesture, null);

  // Verify Start & Blink states
  rig.reset();
  rig.prevState = "Idle";
  rig.update(makePlayer({ gait: { ...newGait(), speed: 0.25, rebound: 0.4 } }), FIXED_DT);
  assert.equal(rig.state, "Start");
  rig.blinkProgress = 0.1;
  rig.update(makePlayer(), FIXED_DT);
  assert.equal(rig.state, "Blink");
  assert.ok(rig.blinkAmount > 0.2, "Blink overlay amount rises during the closed phase");
});

test("Stage 3 Rig: ground-synced alternating stride, clamped springs, surface feedback & idle interactions", () => {
  const rig = new LumiRig();
  const p = makePlayer({ vx: 258 });
  for (let i = 0; i < 45; i++) {
    advanceGait(p.gait, 258 * FIXED_DT, 0, FIXED_DT);
    rig.update(p, FIXED_DT, 3, true, -1);
  }
  // Alternating legs must be strictly opposite in sign while running
  assert.ok(rig.pose.legLAngle * rig.pose.legRAngle < 0, "Left and right legs alternate cleanly");

  // All 6 secondary spring joints remain strictly bounded & finite
  for (const [name, sp] of Object.entries(rig.springs)) {
    assert.ok(Number.isFinite(sp.value), `spring ${name} finite`);
    assert.ok(Math.abs(sp.value) <= sp.maxAngle + 1e-6, `spring ${name} clamped`);
  }

  // Terrain-aware surfaces across all 4 zones cover grass, stone, snow, water
  const surfaces = new Set([
    getSurfaceType(0, 746, 560), // stone
    getSurfaceType(0, 705, 828), // grass
    getSurfaceType(2, 750, 320), // snow
    getSurfaceType(3, 860, 460), // water
  ]);
  for (const s of ["grass", "stone", "snow", "water"]) {
    assert.ok(surfaces.has(s), `Surface ${s} supported`);
  }

  // Idle interactions trigger during standstill and cancel immediately on player input
  assert.equal(IDLE_INTERACTIONS.length, 7);
  const idleP = makePlayer({ idleSec: 10 });
  rig.reset();
  rig.nextIdleAt = 0.5;
  for (let i = 0; i < 80 && !rig.idleAction; i++) {
    rig.update(idleP, FIXED_DT, 1, true, -1);
  }
  assert.ok(IDLE_INTERACTIONS.includes(rig.idleAction), "Triggers idle micro-interaction");

  // Player starts moving -> immediately exits idle interaction
  idleP.gait.speed = 0.8;
  idleP.gait.amplitude = 0.8;
  rig.update(idleP, FIXED_DT, 1, true, -1);
  assert.equal(rig.idleAction, null, "Cancels idle micro-interaction immediately on input");
});

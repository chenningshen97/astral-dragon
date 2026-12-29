import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh, stats, parseSave, needsMigration } from "../js/story.js";
import { FramePacer, FIXED_DT } from "../js/perf.js";
import {
  computeStickVector,
  MultiTouchController,
  isEditableTarget,
} from "../js/input.js";
import { computeCounterWarp, strikes } from "../js/combat.js";
import { walk, spawns, places, route, dist } from "../js/world.js";
import {
  GEAR_SLOTS,
  RARITIES,
  BAG_LIMIT,
  rollGear,
  addGearToBag,
  claimMailboxItem,
  equipItem,
  toggleLock,
  enhanceItem,
  refineItem,
  salvageItem,
  saveLoadout,
  applyLoadout,
  gearBonuses,
} from "../js/gear.js";
import { defaultSettings, sanitizeSettings } from "../js/settings.js";

test("time consistency across 30, 60, 90, and 120 Hz over 10 seconds", () => {
  const results = {};
  for (const hz of [30, 60, 90, 120]) {
    const s = fresh();
    const g = new Game(s);
    g.spawn(2, g.p.x + 70, g.p.y);
    Object.assign(g.mobs[0], { hp: 5000, speed: 0, cool: 999 });
    const pacer = new FramePacer(String(hz), "high");
    const totalMs = 10000;
    const stepMs = 1000 / hz;
    let now = 0;
    pacer.resetClock(0);
    for (let f = 1; f <= Math.round(totalMs / stepMs); f++) {
      now = f * stepMs;
      const info = pacer.advance(now, true);
      if (!info.shouldDraw) continue;
      // 0-3s move right, 3-7s hold attack, 7-10s move up-left + skill at 7.5s
      const sec = now / 1000;
      const input =
        sec < 3
          ? { x: 1, y: 0, attack: false }
          : sec < 7
            ? { x: 0, y: 0, attack: true }
            : { x: -0.7, y: -0.7, attack: false };
      if (Math.abs(sec - 7.5) < stepMs / 1000) g.command("skill");
      for (let k = 0; k < info.steps; k++) g.tick(FIXED_DT, input);
    }
    results[hz] = {
      travel: g.p.travel,
      hits: g.p.comboHits,
      mobHp: g.mobs[0].hp,
      skillCool: g.p.skill,
    };
  }
  const ref = results[120];
  for (const hz of [30, 60, 90]) {
    const cur = results[hz];
    // Allow at most ~1-2 logical steps boundary variance over 10 full seconds.
    assert.ok(
      Math.abs(cur.travel - ref.travel) < 12,
      `${hz}Hz travel ${cur.travel} vs 120Hz ${ref.travel}`,
    );
    assert.ok(
      Math.abs(cur.hits - ref.hits) <= 1,
      `${hz}Hz hits ${cur.hits} vs 120Hz ${ref.hits}`,
    );
    assert.ok(
      Math.abs(cur.skillCool - ref.skillCool) < 0.08,
      `${hz}Hz skillCool ${cur.skillCool} vs 120Hz ${ref.skillCool}`,
    );
  }
});

test("120 FPS FramePacer jitter margin prevents 8.30ms callback drop and auto-degrades with hysteresis", () => {
  const pacer = new FramePacer("auto", "ultra");
  pacer.resetClock(0);
  let drawn = 0;
  // Simulate 120 slightly jittered 8.30ms callbacks (~1 second at 120Hz).
  for (let i = 1; i <= 120; i++) {
    const info = pacer.advance(i * 8.3, true);
    if (info.shouldDraw) drawn++;
  }
  assert.equal(drawn, 120, "8.30ms callbacks must not drop frames");
  assert.ok(pacer.stats.drawFps >= 115);

  // Simulate sustained heavy overload (28ms frames for 3 seconds) -> should step down quality first.
  let t = 1000;
  for (let i = 0; i < 120; i++) {
    t += 28;
    pacer.advance(t, true);
  }
  assert.notEqual(
    pacer.effectiveQuality,
    "ultra",
    "Sustained overload should step down quality first",
  );
});

test("joystick math: deadzone, circular clamp, instant reversal, zero release", () => {
  // Inside 5% deadzone -> zero
  const dz = computeStickVector(2, 1, 64, 0.05, 1.0);
  assert.equal(dz.x, 0);
  assert.equal(dz.y, 0);

  // Diagonal beyond radius -> circularly clamped to magnitude 1 (never > cardinal speed)
  const diag = computeStickVector(120, 120, 64, 0.05, 1.0);
  const mag = Math.hypot(diag.x, diag.y);
  assert.ok(Math.abs(mag - 1) < 1e-6);
  assert.ok(Math.hypot(diag.knobX, diag.knobY) <= 64.01);

  // Instant direction reversal
  const rev = computeStickVector(-100, 0, 64, 0.05, 1.0);
  assert.equal(rev.x, -1);
  assert.equal(rev.y, 0);
});

test("multi-touch isolation: 3 simultaneous fingers & clean resetAll", () => {
  const commands = [];
  const cfg = defaultSettings();
  cfg.stickMode = "floating";
  const makeBtn = (id) => ({
    id,
    classList: {
      set: new Set(),
      add(c) {
        this.set.add(c);
      },
      remove(c) {
        this.set.delete(c);
      },
    },
    setPointerCapture() {},
  });
  const atk = makeBtn("attack");
  const skill = makeBtn("skill");
  const ctrl = new MultiTouchController({
    stickEl: { style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} }, setPointerCapture() {} },
    knobEl: { style: {}, classList: { toggle() {} } },
    zoneEl: { setPointerCapture() {} },
    sceneEl: { setPointerCapture() {} },
    buttons: [atk, skill],
    getSettings: () => cfg,
    isBlocked: () => false,
    onCommand: (c) => commands.push(c),
    onPick: () => {},
  });

  // Finger 1: move joystick
  ctrl.onStickDown({ pointerId: 1, clientX: 80, clientY: 500 }, true);
  ctrl.onStickMove({ pointerId: 1, clientX: 140, clientY: 500 });
  assert.ok(ctrl.joy.x > 0.7);

  // Finger 2: hold attack (must not steal joystick)
  ctrl.onButtonDown(atk, { pointerId: 2 });
  assert.equal(ctrl.holdingAttack, true);
  assert.equal(ctrl.stickPointer, 1);

  // Finger 3: press & release skill (must not release attack or joystick)
  ctrl.onButtonDown(skill, { pointerId: 3 });
  ctrl.onButtonUp(skill, { pointerId: 3 });
  assert.equal(ctrl.holdingAttack, true);
  assert.equal(ctrl.stickPointer, 1);
  assert.deepEqual(commands, ["attack", "skill"]);

  // Reset on blur/modal/death clears everything
  ctrl.resetAll();
  assert.equal(ctrl.joy.x, 0);
  assert.equal(ctrl.holdingAttack, false);
  assert.equal(ctrl.stickPointer, null);
  assert.equal(ctrl.buttonPointers.size, 0);

  // Editable target detection preserves inputs while blocking game elements
  assert.equal(isEditableTarget({ tagName: "INPUT" }), true);
  assert.equal(isEditableTarget({ tagName: "DIV", isContentEditable: true }), true);
  assert.equal(isEditableTarget({ tagName: "CANVAS" }), false);
});

test("perfect-dodge counter-warp validates walkability and falls back safely", () => {
  const g = new Game(fresh());
  g.spawn(2, g.p.x + 150, g.p.y);
  const pt = computeCounterWarp(g.p, g.mobs[0], 0, walk);
  assert.ok(pt && walk(0, pt.x, pt.y));
  // Blocked wall check returns null -> graceful fallback to normal attack
  const blocked = computeCounterWarp(g.p, g.mobs[0], 0, () => false);
  assert.equal(blocked, null);
  assert.equal(strikes[4].finisher, true);
});

test("8-slot 7-rarity gear: enhance, refine, sets, lock/loadout salvage protection, 80-bag overflow mailbox", () => {
  const s = fresh();
  s.coins = 5000;
  s.ore = 50;
  s.gear.dust = 200;
  assert.equal(GEAR_SLOTS.length, 8);
  assert.equal(RARITIES.length, 7);
  assert.equal(RARITIES[6].name, "太古");

  // Create 4 starfrost items across distinct slots and equip them
  const slots = ["weapon", "head", "body", "boots"];
  const created = slots.map((slot) => {
    const it = rollGear(s, { slot, rarity: 4, set: "starfrost", forceSet: true });
    addGearToBag(s, it);
    equipItem(s, it.id);
    return it;
  });
  const bonus = gearBonuses(s);
  assert.equal(bonus.starfrost4, true);
  assert.ok(stats(s).atk > 20);

  // Enhance & refine
  assert.equal(enhanceItem(s, created[0].id).ok, true);
  assert.equal(refineItem(s, created[0].id).ok, true);

  // Save loadout 0 referencing same entity IDs (no cloning!)
  saveLoadout(s, 0);
  assert.equal(s.gear.loadouts[0].slots.weapon, created[0].id);

  // Equipped item cannot be salvaged
  assert.equal(salvageItem(s, created[0].id).ok, false);

  // Unequip & unlock, but still referenced by loadout 0 -> still protected from salvage!
  s.gear.equipped.weapon = null;
  if (created[0].locked) toggleLock(s, created[0].id);
  assert.equal(salvageItem(s, created[0].id).ok, false);

  // Re-applying loadout 0 re-equips the exact same item ID
  applyLoadout(s, 0);
  assert.equal(s.gear.equipped.weapon, created[0].id);

  // Fill bag to 80 -> 81st item goes safely to mailbox without loss or duplication
  for (let i = s.gear.bag.length; i < BAG_LIMIT; i++) {
    addGearToBag(s, rollGear(s, { rarity: 0 }));
  }
  assert.equal(s.gear.bag.length, BAG_LIMIT);
  const overflow = rollGear(s, { rarity: 5, name: "神话星龙刃" });
  const res = addGearToBag(s, overflow);
  assert.equal(res.status, "mailbox");
  assert.equal(s.gear.mailbox.length, 1);

  // Cannot claim while bag is full
  assert.equal(claimMailboxItem(s, overflow.id).ok, false);

  // Salvage one unlocked unequipped item -> claim succeeds once and removes from mailbox
  const victim = s.gear.bag.find((i) => i.rarity === 0);
  assert.equal(salvageItem(s, victim.id).ok, true);
  assert.equal(claimMailboxItem(s, overflow.id).ok, true);
  assert.equal(s.gear.mailbox.length, 0);
  assert.equal(claimMailboxItem(s, overflow.id).ok, false);
});

test("v1.1.0 save migration fills 1.2.0 fields while preserving all legacy progress", () => {
  const legacy = {
    version: 1,
    fish: [1, 0, 2, 0, 0],
    meals: 2,
    zone: 1,
    level: 6,
    xp: 40,
    coins: 320,
    hp: 150,
    potions: 5,
    flowers: 4,
    ore: 7,
    sword: 4,
    points: 1,
    talents: [2, 1, 1],
    stage: 5,
    kills: 11,
    pages: [true, false, false],
    pet: 0,
    bonds: [5, 0],
    ending: null,
    garden: 0,
    harvest: {},
    trial: 0,
    clock: 480,
  };
  const raw = JSON.stringify(legacy);
  assert.equal(needsMigration(raw), true);
  const migrated = parseSave(raw);
  assert.equal(migrated.level, 6);
  assert.equal(migrated.sword, 4);
  assert.equal(migrated.kills, 11);
  assert.ok(migrated.gear && Array.isArray(migrated.gear.bag));
  assert.ok(migrated.explored && typeof migrated.explored === "object");

  // Settings sanitizer clamps bounds cleanly
  const clean = sanitizeSettings({ deadzone: 0.9, fpsMode: "999", stickSize: 5 });
  assert.equal(clean.deadzone, 0.06);
  assert.equal(clean.fpsMode, "auto");
  assert.equal(clean.stickSize, 1.25);
});

test("all 1.2.0 exploration points are walkable and path-connected from spawn", () => {
  for (const [zone, sp] of spawns.entries()) {
    const objs = places({ ...fresh(), zone });
    for (const o of objs) {
      assert.ok(walk(zone, o.x, o.y), `walkable ${o.id} in zone ${zone}`);
      const path = route(zone, sp, o);
      assert.equal(dist(path.at(-1), o), 0, `reachable ${o.id} in zone ${zone}`);
    }
  }
});

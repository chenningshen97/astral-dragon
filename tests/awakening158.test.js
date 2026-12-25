import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Game } from "../js/engine.js";
import {
  fresh,
  parseSave,
  needsMigration,
  HINT_KEYS,
  HINT_TEXTS,
  stats,
} from "../js/story.js";
import {
  executable,
  pursueTarget,
  actionable,
  BOSS_IMPACT,
  BOSS_EXECUTE,
} from "../js/impact.js";
import { arts } from "../js/combat.js";
import {
  newRating,
  rate,
  ranks,
  tickRating,
  interruptRating,
  formatRatingFeed,
} from "../js/resonance.js";
import { StageFX, bakeEffects } from "../js/vfx.js";
import { WingRig, bakeWings } from "../js/wings.js";
import { prepareLumi, drawLumiCell, LumiRig } from "../js/rig.js";
import { MultiTouchController, combatKeys } from "../js/input.js";
import { awardLesson, passed } from "../js/trials.js";
import { ASSET_REGISTRY } from "../js/assets150.js";
import { FramePacer, FIXED_DT } from "../js/perf.js";

const dt = FIXED_DT;

function makeArena(type = 3, dist = 82, style = "night") {
  const fxEvents = [];
  const panels = [];
  const hints = [];
  const talks = [];
  const g = new Game(fresh(), (ev, a, b, c) => {
    if (ev === "fx") fxEvents.push({ kind: a, target: b, val: c });
    if (ev === "panel") panels.push({ name: a, arg: b });
    if (ev === "hint") hints.push({ id: a, text: b });
    if (ev === "talk") talks.push({ lines: a, after: b });
  });
  g.spar();
  g.arena.preview = { vfxStyle: style, rarity: 4 };
  g.onWeaponChange();
  g.mobs.length = 0;
  const p = g.p;
  const m = g.spawn(type, p.x + dist, p.y);
  m.max = m.hp = 60000;
  m.speed = 0;
  m.cool = 999;
  p.inv = 0;
  return {
    g,
    p,
    m,
    fxEvents,
    panels,
    hints,
    talks,
    step(n = 1, attack = false) {
      for (let i = 0; i < n; i++) g.tick(dt, { x: 0, y: 0, attack });
    },
  };
}

function makeMockCtx() {
  const empty = () => {};
  const grad = { addColorStop: empty };
  const calls = { drawImage: 0, pathCreated: 0, canvasCreated: 0 };
  const ctx = new Proxy(
    {
      save: empty,
      restore: empty,
      drawImage() {
        calls.drawImage++;
      },
      createLinearGradient: () => grad,
      createRadialGradient: () => grad,
    },
    { get: (o, k) => o[k] ?? empty },
  );
  return { ctx, calls };
}

test("1.5.8-1: rapid tapping normal attack NEVER accidentally triggers Boss or Elite execute", () => {
  for (const type of [3, 5]) {
    const { g, p, m, step } = makeArena(type, 82);
    m.poise = 1;
    g.damage(m, 5, false, "sword");
    assert.ok(m.broken > 0);
    assert.equal(executable(g), m);
    assert.equal(pursueTarget(g), null);
    for (let i = 0; i < 6; i++) {
      g.command("attack");
      step(4, false);
    }
    assert.notEqual(p.follow, "execute");
    assert.equal(p.bossDive, false);
    assert.equal(m.executionReserved, false);
  }
});

test("1.5.8-2: holding normal attack through a full combo NEVER auto-consumes poise break", () => {
  const { g, p, m, step } = makeArena(3, 82);
  m.poise = 1;
  g.damage(m, 5, false, "sword");
  assert.ok(m.broken > 0);
  step(95, true);
  assert.notEqual(p.follow, "execute");
  assert.equal(p.bossDive, false);
  assert.equal(m.executionReserved, false);
});

test("1.5.8-3: KeyY mapping and dedicated execute command launch Star Vault Slash", () => {
  assert.equal(combatKeys.KeyY, "execute");
  const { g, p, m, fxEvents, step } = makeArena(3, 82);
  m.poise = 1;
  g.damage(m, 5, false, "sword");
  assert.equal(executable(g), m);
  g.command("execute");
  assert.equal(p.follow, "execute");
  assert.equal(p.bossDive, true);
  assert.equal(m.executionReserved, true);
  assert.equal(p.total, BOSS_EXECUTE);
  assert.ok(fxEvents.some((e) => e.kind === "ascend"));
  step(Math.ceil(BOSS_IMPACT / dt) + 2);
  assert.ok(fxEvents.some((e) => e.kind === "diveImpact"));
  assert.equal(m.broken, 0);
});

test("1.5.8-4: mobile #execute button ignores hidden state, blocks double-finger re-trigger, and cleans pointerId on hide", () => {
  const cmds = [];
  const makeBtn = (id, hidden = false) => {
    const classes = new Set();
    return {
      id,
      hidden,
      classList: {
        add: (...xs) => xs.forEach((x) => classes.add(x)),
        remove: (...xs) => xs.forEach((x) => classes.delete(x)),
        contains: (x) => classes.has(x),
      },
      setPointerCapture() {},
      addEventListener() {},
    };
  };
  const execBtn = makeBtn("execute", true);
  const atkBtn = makeBtn("attack", false);
  const ctrl = new MultiTouchController({
    buttons: [atkBtn, execBtn],
    getSettings: () => ({ stickMode: "floating", deadzone: 0.05, sensitivity: 1, stickSize: 1, btnSize: 1 }),
    isBlocked: () => false,
    onCommand: (cmd) => cmds.push(cmd),
  });
  ctrl.onButtonDown(execBtn, { pointerId: 11, clientY: 100 });
  assert.equal(cmds.length, 0, "hidden execute button must not fire");
  execBtn.hidden = false;
  ctrl.onButtonDown(execBtn, { pointerId: 11, clientY: 100 });
  ctrl.onButtonDown(execBtn, { pointerId: 12, clientY: 100 });
  assert.deepEqual(cmds, ["execute"]);
  assert.equal(ctrl.buttonPointers.size, 1);
  // Hiding button immediately releases its pointerId and pressed visual state
  execBtn.hidden = true;
  ctrl.releaseButton("execute");
  assert.equal(ctrl.buttonPointers.size, 0);
  assert.equal(execBtn.classList.contains("pressed"), false);
});

test("1.5.8-5: execute target prefers locked p.focus, then nearest; handles death, range, invuln, shield and phase transition", () => {
  const { g, p, m, step } = makeArena(5, 80);
  const m2 = g.spawn(5, p.x + 120, p.y);
  m.poise = m2.poise = 1;
  g.damage(m, 2, false, "sword");
  g.damage(m2, 2, false, "sword");
  assert.ok(m.broken > 0 && m2.broken > 0);
  p.focus = m2;
  assert.equal(executable(g), m2, "must prefer locked focus target when valid");
  // Out of range (>155px)
  m2.x = p.x + 220;
  assert.equal(executable(g), m, "falls back to nearest valid broken target");
  // Shielded / phaseInv / dead target rejected
  m.coreShield = true;
  assert.equal(executable(g), null);
  m.coreShield = false;
  m.phaseInv = 0.5;
  assert.equal(executable(g), null);
  m.phaseInv = 0;
  m.hp = 0;
  assert.equal(executable(g), null);
  // Anti double-execute & mid-air phase cancel
  const b = g.spawn(3, p.x + 85, p.y);
  b.poise = 1;
  g.damage(b, 2, false, "sword");
  g.command("execute");
  assert.equal(executable(g), null, "cannot double-execute while already executing");
  step(6);
  b.phaseInv = 0.5;
  step(2);
  assert.equal(p.follow, null, "phase invulnerability cancels execute cleanly before damage");
  assert.equal(b.executionReserved, false);
});

test("1.5.8-6: normal mob aerial launcher chase (2nd hit -> pursue -> extra cuts -> slam) remains 100% intact", () => {
  const { g, p, m, step } = makeArena(0, 76);
  g.damage(m, 10, false, "sword", 18, { beat: 1 });
  p.combo = 1;
  p.attack = 0;
  p.hit = false;
  p.timed = false;
  assert.equal(pursueTarget(g), m);
  assert.equal(actionable(g), m);
  assert.equal(executable(g), null);
  g.command("attack");
  assert.equal(p.follow, "air");
  step(12);
  g.command("attack");
  assert.equal(p.airExtra, 1);
  step(115);
  assert.equal(p.follow, null);
});

test("1.5.8-7: Break Star (断星) sword trial clears with dedicated execute command and awards first-clear once", () => {
  const s = fresh();
  const g = new Game(s, () => {});
  g.spar();
  assert.equal(g.startLesson("star"), true);
  const m = g.mobs[0];
  // Build S rank with varied actions
  for (let i = 0; i < 6; i++) rate(g.p.rating, i % 2 ? "parry" : "precision", i + 100);
  assert.ok(g.p.rating.rank >= 3);
  // Break tutor poise and execute via dedicated execute command
  m.poise = 1;
  g.damage(m, 5, false, "sword");
  assert.equal(executable(g), m);
  g.command("execute");
  for (let i = 0; i < Math.ceil(BOSS_EXECUTE / dt) + 4; i++) {
    g.tick(dt, { x: 0, y: 0, attack: false });
  }
  assert.equal(passed(g.arena.lesson), true);
  const coins0 = s.coins, ore0 = s.ore;
  assert.equal(awardLesson(s, g.arena), true);
  assert.equal(s.swordTrials.star, true);
  assert.equal(s.coins, coins0 + 80);
  assert.equal(s.ore, ore0 + 3);
  // Second award attempt cannot double-pay
  assert.equal(awardLesson(s, g.arena), false);
  assert.equal(s.coins, coins0 + 80);
});

test("1.5.8-8: Boss poise-break triggers slow-mo ONCE on >0->0 transition with 16 directional shards, vignette and gold banner", () => {
  const { g, m } = makeArena(3, 82);
  const fx = new StageFX();
  const view = { freeze: 0 };
  let ruptureCount = 0;
  const origEmit = g.emit;
  g.emit = (ev, kind, obj, d, crit) => {
    if (ev === "fx" && kind === "rupture") {
      ruptureCount++;
      fx.event(view, "rupture", obj, d, crit);
    }
    origEmit?.(ev, kind, obj, d, crit);
  };
  m.poise = 1;
  g.damage(m, 5, false, "sword");
  assert.equal(ruptureCount, 1);
  assert.ok(m.breakFlash > 0.35);
  assert.ok(fx.breakSlow >= 0.16 && fx.breakSlow <= 0.22);
  assert.ok(fx.timeScale >= 0.3 && fx.timeScale <= 0.4);
  assert.ok(fx.breakVignette > 0.1);
  assert.ok(fx.breakBanner && fx.breakBanner.timer > 0.5);
  const shards = fx.pool.filter((p) => p.left > 0 && p.shape === "shard");
  assert.ok(shards.length >= 12 && shards.length <= 20, `expected 12..20 shards, got ${shards.length}`);
  // Additional hits during broken window NEVER re-trigger break slow-mo
  fx.update(0.25);
  assert.equal(fx.breakSlow, 0);
  g.damage(m, 5, false, "sword");
  assert.equal(ruptureCount, 1);
  assert.equal(fx.breakSlow, 0);
});

test("1.5.8-9: prioritized timeScale stack resolves Nightfall > BossKill > BreakSlow > DodgeSlow > Normal and pauses cleanly", () => {
  const fx = new StageFX();
  const view = { freeze: 0 };
  assert.equal(fx.timeScale, 1);
  // Perfect dodge sets dodgeSlow (0.36)
  fx.event(view, "perfect", { x: 100, y: 100, face: 1, leap: { x: 1, y: 0 } });
  assert.equal(fx.timeScale, 0.36);
  // Concurrent Boss break takes higher priority (0.34) without clobbering dodgeSlow
  fx.event(view, "rupture", { x: 100, y: 100, type: 3, size: 150, angle: 0 });
  assert.equal(fx.timeScale, 0.34);
  // Pause (dt = 0) holds both timers stably
  const beforeBreak = fx.breakSlow;
  const beforeDodge = fx.dodgeSlow;
  fx.update(0);
  assert.equal(fx.breakSlow, beforeBreak);
  assert.equal(fx.dodgeSlow, beforeDodge);
  // Boss kill overrides both at 0.25
  fx.event(view, "pop", { x: 100, y: 100, type: 3, size: 150, face: 1 });
  assert.equal(fx.timeScale, 0.25);
  // After all timers elapse, timeScale returns cleanly to 1.0
  fx.update(0.5);
  assert.equal(fx.timeScale, 1);
});

test("1.5.8-10: rating feed computes exact real applied score, tags variety/clean streak, merges rapid basics, and tracks rank events", () => {
  const r = newRating();
  rate(r, "sword", 1);
  assert.equal(r.feed.label, "连斩");
  assert.equal(r.feed.delta, 4);
  assert.equal(r.feed.count, 1);
  assert.equal(r.rankDelta, 1);
  const ev1 = r.rankEventId;
  // Consecutive basic attack merges instead of spamming
  rate(r, "sword", 2);
  assert.equal(r.feed.move, "sword");
  assert.equal(r.feed.count, 2);
  assert.equal(r.feed.delta, Math.round((4 + 4 * 0.8) * 10) / 10);
  // Varied skill gets real variety bonus and exact applied delta
  const before = r.points;
  rate(r, "parry", 3);
  const expectedDelta = Math.round((r.points - before) * 10) / 10;
  assert.equal(r.feed.label, "星反");
  assert.equal(r.feed.delta, expectedDelta);
  assert.ok(r.feed.tags.includes("招式变化"));
  assert.ok(formatRatingFeed(r.feed).includes(`+${expectedDelta}`));
  assert.ok(r.rankEventId > ev1);
  // Multi-target same action still only counts once
  const ptsBefore = r.points;
  rate(r, "parry", 3);
  assert.equal(r.points, ptsBefore);
  // Taking a hit emits negative real delta and rank-down event
  for (let i = 4; i < 14; i++) rate(r, i % 2 ? "execute" : "counter", i);
  assert.equal(r.rank, 5);
  interruptRating(r);
  assert.ok(r.rank < 5);
  assert.equal(r.rankDelta, -1);
  assert.ok(r.feed.delta < 0);
  tickRating(r, 2.0);
  assert.equal(r.rank, -1);
  assert.equal(r.feed, null);
});

test("1.5.8-11: S / SS / SSS visual awakening never buffs damage (purely cosmetic)", () => {
  const a1 = makeArena(0, 82, "frost");
  const a2 = makeArena(0, 82, "frost");
  // Push a2 to SSS
  for (let i = 0; i < 12; i++) rate(a2.p.rating, i % 2 ? "parry" : "precision", i + 1);
  assert.equal(a1.p.rating.rank, -1);
  assert.equal(a2.p.rating.rank, 5);
  const st1 = stats(a1.g.s);
  const st2 = stats(a2.g.s);
  assert.equal(st1.atk, st2.atk);
  assert.equal(st1.power, st2.power);
  assert.equal(st1.critRate, st2.critRate);
  a1.g.damage(a1.m, 100, false, "sword");
  a2.g.damage(a2.m, 100, false, "sword");
  assert.equal(a1.m.hp, a2.m.hp);
});

test("1.5.8-12: SSS Astral Dragon Spirit manifests for 0.8s, sweeps with >=1.2s cooldown, and clears on rank drop / death / low quality", () => {
  const fx = new StageFX();
  const p = { x: 400, y: 300, face: 1, airLift: 0, dragonForm: 0 };
  fx.syncStyleRank(5, p, 0.016, false, false);
  assert.equal(fx.dragonSpirit.mode, "summon");
  assert.ok(fx.dragonSpirit.timer > 0.7 && fx.dragonSpirit.timer <= 0.8);
  // After 0.85s transitions to ambient stardust companion
  fx.syncStyleRank(5, p, 0.85, false, false);
  assert.equal(fx.dragonSpirit.mode, "none");
  fx.syncStyleRank(5, p, 0.3, false, false);
  assert.ok(fx.dragonSpirit.ambientAlpha > 0.4);
  // Attack sweep fires once and enforces >=1.2s throttle
  assert.equal(fx.triggerDragonSweep(400, 260, 0.4), true);
  assert.equal(fx.dragonSpirit.mode, "sweep");
  assert.ok(fx.dragonSpirit.cooldown >= 1.2);
  assert.equal(fx.triggerDragonSweep(400, 260, 0.4), false, "throttled within 1.2s cooldown");
  fx.syncStyleRank(5, p, 1.3, false, false);
  assert.equal(fx.triggerDragonSweep(400, 260, 0.4), true);
  // Low quality disables dragon spirit
  fx.syncStyleRank(5, p, 0.3, true, false);
  assert.equal(fx.dragonSpirit.mode, "none");
  assert.equal(fx.dragonSpirit.ambientAlpha, 0);
  // Reset clears everything cleanly (zone change / exit)
  fx.syncStyleRank(5, p, 0.016, false, false);
  fx.reset();
  assert.equal(fx.dragonSpirit.mode, "none");
  assert.equal(fx.dragonSpirit.lastRank, -1);
});

test("1.5.8-13: original art/dragon_spirit.webp exists, is RGBA transparent WebP, registered in ASSET_REGISTRY, and synced to sw.js", () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const file = path.join(root, "art", "dragon_spirit.webp");
  assert.ok(fs.existsSync(file), "art/dragon_spirit.webp must exist");
  const buf = fs.readFileSync(file);
  assert.equal(buf.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(buf.subarray(8, 12).toString("ascii"), "WEBP");
  assert.ok(buf.length > 5000 && buf.length < 180000);
  assert.equal(ASSET_REGISTRY.dragon_spirit.available, true);
  assert.equal(ASSET_REGISTRY.dragon_spirit.file, "art/dragon_spirit.webp");
  const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  assert.ok(sw.includes("./art/dragon_spirit.webp"));
});

test("1.5.8-14: S-rank held blade shimmer & SS-rank dynamic wing rig perform zero runtime canvas/Path2D allocations", () => {
  const { ctx } = makeMockCtx();
  const oldDoc = globalThis.document;
  const oldPath = globalThis.Path2D;
  try {
    globalThis.document = {
      createElement() {
        const cv = { getContext: () => ((ctx.canvas = cv), ctx) };
        return cv;
      },
    };
    globalThis.Path2D = class {
      constructor(p) {
        this.p = p;
      }
    };
    prepareLumi({});
    bakeWings({});
    bakeEffects();
    // Lock down runtime allocations
    globalThis.document.createElement = () => assert.fail("runtime canvas alloc");
    globalThis.Path2D = class {
      constructor() {
        assert.fail("runtime Path2D alloc");
      }
    };
    const atlas = { width: 1256, height: 1256 };
    const pS = { drawn: 1, starAngle: 1.2, rating: { rank: 3 } };
    drawLumiCell(ctx, atlas, "combat", 1, false, "frost", pS, false);
    const rig = new LumiRig();
    const pSS = { x: 200, y: 200, vx: 180, vy: 0, face: 1, drawn: 1, rating: { rank: 4 }, gait: { speed: 0.8, phase: 1, amplitude: 0.9 } };
    rig.update(pSS, dt, 4, false, -1, false);
    rig.draw(ctx, 200, 200, { atlas: { lumi: atlas, combat: atlas }, styleRank: 4, appearance: 4, player: pSS });
    const wr = new WingRig();
    wr.update(pSS, rig.sprite, "Run", dt, 0, 4);
    wr.draw(ctx, 4, false, false, 1.5, 4);
    wr.draw(ctx, 4, true, false, 1.5, 4);
  } finally {
    globalThis.document = oldDoc;
    globalThis.Path2D = oldPath;
  }
});

test("1.5.8-15: SS-rank dash emits 2 crystal afterimages and heavy hit emits starArc within bounded pool", () => {
  const fx = new StageFX();
  const view = { freeze: 0 };
  fx.styleRank = 4;
  fx.event(view, "dash", { x: 200, y: 200, face: 1, leap: { x: 1, y: 0 }, rating: { rank: 4 } });
  const ghosts = fx.items.filter((e) => e.kind === "ghost" && e.violet);
  assert.equal(ghosts.length, 2);
  fx.event(view, "hit", { x: 240, y: 200, size: 90, source: "sword", angle: 0, hitMeta: { finisher: true, swingSerial: 9 } }, 120, true);
  assert.ok(fx.items.some((e) => e.kind === "starArc"));
  assert.equal(fx.items.length + fx.free.length, 110);
});

test("1.5.8-16: perfect dodge spawns local refraction wave, origin purple ghost & 2-3 filaments (no full-screen tint); warp draws fading trail", () => {
  const fx = new StageFX();
  const view = { freeze: 0 };
  fx.event(view, "perfect", { x: 300, y: 250, face: 1, leap: { x: 1, y: 0 } });
  assert.equal(fx.refract, 0, "must not apply persistent full-screen tint");
  assert.equal(fx.items.filter((e) => e.kind === "refractWave").length, 1);
  assert.equal(fx.items.filter((e) => e.kind === "ghost" && e.violet).length, 1);
  const fils = fx.items.filter((e) => e.kind === "filament");
  assert.ok(fils.length >= 2 && fils.length <= 3);
  // Low quality disables high-cost spatial refraction wave
  const fxLow = new StageFX();
  fxLow.lowQuality = true;
  fxLow.event(view, "perfect", { x: 300, y: 250, face: 1, leap: { x: 1, y: 0 } });
  assert.equal(fxLow.items.filter((e) => e.kind === "refractWave").length, 0);
  // Counter-warp keeps exact ghost count and spawns warpTrail
  const fxW = new StageFX();
  fxW.event(view, "warp", { x: 100, y: 120, face: 1 }, { x: 240, y: 120 });
  assert.equal(fxW.items.filter((e) => e.kind === "ghost" && e.violet).length, 3);
  assert.equal(fxW.items.filter((e) => e.kind === "warpTrail").length, 1);
  assert.equal(fxW.items.length + fxW.free.length, 110);
});

test("1.5.8-17: Boss battle summary counts ONLY real damage (excluding overkill & invuln), tracks all stats and noHit badge", () => {
  const panels = [];
  const s = fresh();
  s.stage = 8;
  s.level = 20;
  const g = new Game(s, (ev, a, b) => {
    if (ev === "panel") panels.push({ name: a, arg: b });
  });
  g.load(2);
  const boss = g.mobs.find((m) => m.type === 3);
  assert.ok(boss && g.bossReport);
  boss.hp = boss.max = 1000;
  // Invuln phase damage MUST be ignored
  boss.phaseInv = 0.5;
  g.damage(boss, 500, true, "sword");
  assert.equal(g.bossReport.damage, 0);
  boss.phaseInv = 0;
  // Perfect dodge & star parry counted
  g.p.inv = 0.2;
  g.p.dash = 0.1;
  g.hurt(20, boss);
  assert.equal(g.bossReport.perfectDodges, 1);
  g.p.inv = 0;
  g.p.shield = arts.guard.duration;
  g.hurt(20, boss);
  assert.equal(g.bossReport.parries, 1);
  // Poise break & execution counted
  boss.poise = 1;
  g.damage(boss, 200, false, "sword");
  assert.equal(g.bossReport.breaks, 1);
  // Advance past Star Core gate so final killing blow tests real overkill clamping (999999 -> remaining HP)
  boss.phase2Done = boss.phase3Done = true;
  boss.phase = 4;
  boss.coreShield = false;
  boss.phaseInv = 0;
  const remaining = boss.hp;
  g.damage(boss, 999999, true, "execute");
  const summary = panels.find((x) => x.name === "bossSummary");
  assert.ok(summary && summary.arg);
  const rep = summary.arg;
  assert.equal(rep.damage, 1000, `real damage must equal exact Boss HP dealt (remaining=${remaining})`);
  assert.equal(rep.perfectDodges, 1);
  assert.equal(rep.parries, 1);
  assert.equal(rep.breaks, 1);
  assert.equal(rep.executions, 1);
  assert.equal(rep.hitsTaken, 0);
  assert.equal(rep.noHit, true);
  assert.ok(rep.rewards.length >= 3);
});

test("1.5.8-18: Boss summary clears on player KO/retry/zone change, never double-pays rewards, and respects Awakening story dialogue priority", () => {
  const s = fresh();
  s.stage = 11;
  s.level = 30;
  const talks = [];
  const panels = [];
  const g = new Game(s, (ev, a, b) => {
    if (ev === "talk") talks.push({ lines: a, after: b });
    if (ev === "panel") panels.push({ name: a, arg: b });
  });
  g.load(2);
  const boss = g.spawn(3, g.p.x + 80, g.p.y);
  g.damage(boss, 50, false, "sword");
  assert.ok(g.bossReport.damage > 0);
  // Dying clears bossReport so next fight starts fresh
  g.p.inv = g.p.shield = 0;
  g.hurt(999999, boss);
  assert.equal(g.bossReport, null);
  g.revive();
  assert.equal(g.bossReport, null);
  // Awakening Boss step 18: story talk fires BEFORE bossSummary panel!
  s.awakening.unlocked = true;
  s.awakening.step = 18;
  g.load(2);
  const mb = g.spawn(8, g.p.x + 80, g.p.y);
  mb.hp = 50;
  g.damage(mb, 500, true, "sword");
  assert.equal(talks.length, 1, "story dialogue must run first");
  assert.equal(panels.filter((p) => p.name === "bossSummary").length, 0, "summary waits for story dialogue");
  const coinsAfterKill = s.coins;
  talks[0].after();
  assert.equal(panels.filter((p) => p.name === "bossSummary").length, 1);
  const coinsAfterStory = s.coins;
  assert.ok(coinsAfterStory > coinsAfterKill, "story node reward paid once");
  // Re-finalizing cannot pay duplicate rewards
  const rep2 = g.finalizeBossReport(["fake"]);
  assert.equal(rep2.rewards.includes("fake"), false);
  assert.equal(s.coins, coinsAfterStory, "boss summary never grants duplicate coins");
});

test("1.5.8-19: all 6 first-time mechanic hints trigger once each with exact copy and never repeat", () => {
  const { g, p, m, hints } = makeArena(0, 78);
  // 1. Air launch hint
  g.damage(m, 10, false, "sword", 18, { beat: 1 });
  // 2. Rating hint already triggered from sword hit above
  // 3. Perfect dodge hint
  p.inv = 0.2;
  p.dash = 0.1;
  g.hurt(10, m);
  // 4. Break hint on poise-bearing target
  const guard = g.spawn(5, p.x + 70, p.y);
  guard.poise = 1;
  g.damage(guard, 5, false, "sword");
  // 5 & 6. Rank S and Rank SSS hints
  for (let i = 0; i < 12; i++) {
    rate(p.rating, i % 2 ? "parry" : "execute", i + 500);
    g.checkRatingHints();
  }
  for (const k of HINT_KEYS) {
    const matched = hints.filter((h) => h.id === k);
    assert.equal(matched.length, 1, `hint ${k} must trigger exactly once`);
    assert.equal(matched[0].text, HINT_TEXTS[k]);
  }
  // Re-triggering any hint returns false
  for (const k of HINT_KEYS) {
    assert.equal(g.triggerHint(k), false);
  }
  assert.equal(hints.length, 6);
});

test("1.5.8-20: legacy 1.5.7 saves trigger migration, seed hints cleanly, preserve all progress and reject tampered data", () => {
  const legacy = fresh();
  delete legacy.hints;
  legacy.level = 28;
  legacy.coins = 4321;
  legacy.swordTrials.star = true;
  const raw = JSON.stringify(legacy);
  assert.equal(needsMigration(raw), true);
  const migrated = parseSave(raw);
  assert.equal(needsMigration(JSON.stringify(migrated)), false);
  assert.equal(migrated.level, 28);
  assert.equal(migrated.coins, 4321);
  assert.equal(migrated.swordTrials.star, true);
  for (const k of HINT_KEYS) assert.equal(migrated.hints[k], false);
  // Corrupted hints object is safely sanitized without losing progress
  const weird = { ...legacy, hints: ["bad"] };
  const cleaned = parseSave(JSON.stringify(weird));
  assert.equal(cleaned.hints.break, false);
});

test("1.5.8-21: mobile multi-touch parallel joystick + attack + execute with slide-out/cancel leaves zero stuck keys", () => {
  const cmds = [];
  const makeEl = (id, hidden = false) => {
    const cls = new Set();
    return {
      id,
      hidden,
      style: { setProperty() {} },
      classList: {
        add: (...xs) => xs.forEach((x) => cls.add(x)),
        remove: (...xs) => xs.forEach((x) => cls.delete(x)),
        toggle: (x, f) => (f ? cls.add(x) : cls.delete(x)),
        contains: (x) => cls.has(x),
      },
      setPointerCapture() {},
      getBoundingClientRect: () => ({ left: 20, top: 600, width: 120, height: 120 }),
      addEventListener() {},
    };
  };
  const stick = makeEl("stick");
  const knob = makeEl("knob");
  const atk = makeEl("attack");
  const exec = makeEl("execute");
  const ctrl = new MultiTouchController({
    stickEl: stick,
    knobEl: knob,
    buttons: [atk, exec],
    getSettings: () => ({ stickMode: "fixed", deadzone: 0.05, sensitivity: 1, stickSize: 1, btnSize: 1 }),
    isBlocked: () => false,
    onCommand: (cmd) => cmds.push(cmd),
  });
  // Finger 1 moves joystick right, Finger 2 holds attack, Finger 3 taps execute simultaneously
  ctrl.onStickDown({ pointerId: 1, clientX: 80, clientY: 660 }, false);
  ctrl.onStickMove({ pointerId: 1, clientX: 140, clientY: 660 });
  ctrl.onButtonDown(atk, { pointerId: 2, clientY: 700 });
  ctrl.onButtonDown(exec, { pointerId: 3, clientY: 620 });
  assert.ok(ctrl.joy.x > 0.8);
  assert.equal(ctrl.holdingAttack, true);
  assert.deepEqual(cmds, ["attack", "execute"]);
  // Background switch resets ALL pointers & stuck hold flags
  ctrl.resetAll();
  assert.equal(ctrl.joy.x, 0);
  assert.equal(ctrl.holdingAttack, false);
  assert.equal(ctrl.buttonPointers.size, 0);
  assert.equal(atk.classList.contains("pressed"), false);
  assert.equal(exec.classList.contains("pressed"), false);
});

test("1.5.8-22: 60 / 90 / 120 Hz fixed-step pacing produces identical combat timing and Star Vault Slash impact frame", () => {
  const results = [];
  for (const hz of [60, 90, 120]) {
    const { g, p, m } = makeArena(3, 82);
    m.poise = 1;
    g.damage(m, 5, false, "sword");
    g.command("execute");
    const pacer = new FramePacer(String(hz), "high");
    pacer.resetClock(0);
    let now = 0;
    const stepMs = 1000 / hz;
    let totalSteps = 0;
    for (let f = 0; f < Math.ceil(hz * 1.0); f++) {
      now += stepMs;
      const info = pacer.advance(now, true, false, 0, 1);
      for (let i = 0; i < info.steps; i++) {
        g.tick(FIXED_DT, { x: 0, y: 0, attack: false });
        totalSteps++;
      }
    }
    results.push({ hz, hp: m.hp, broken: m.broken, follow: p.follow, steps: totalSteps });
  }
  assert.equal(results[0].hp, results[1].hp);
  assert.equal(results[1].hp, results[2].hp);
  assert.equal(results[0].broken, 0);
  assert.equal(results[1].follow, null);
  assert.equal(results[2].follow, null);
});

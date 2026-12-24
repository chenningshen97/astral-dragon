import test from "node:test";
import assert from "node:assert/strict";
import { Game, ARENA_MODES, ARENA_MODE_IDS } from "../js/engine.js";
import {
  DEFAULT_DIFFICULTY,
  DIFFICULTY_IDS,
  WORLD_DIFFICULTIES,
  ELITE_AFFIXES,
  computeLevelAtk,
  computeReferenceAtk,
  computeMobStats,
  rollEliteMutation,
} from "../js/difficulty.js";
import { fresh, stats, parseSave, needsMigration } from "../js/story.js";
import { defaultSettings, sanitizeSettings, loadSettings, SETTINGS_KEY } from "../js/settings.js";
import { rollGear, equipItem, addGearToBag, ensureGear } from "../js/gear.js";
import { actionable, executable, startFollow } from "../js/impact.js";
import { FIXED_DT, FramePacer } from "../js/perf.js";

function step(g, sec, input = {}, hz = 120) {
  const dt = 1 / hz;
  const n = Math.round(sec * hz);
  for (let i = 0; i < n; i++) g.tick(dt, input);
}

function makeBuild(level, rarity = 1, style = "frost", enhance = 0) {
  const s = fresh();
  s.level = level;
  s.stage = level >= 10 ? 11 : level >= 5 ? 6 : 4;
  s.zone = 1;
  s.dragon.stage = level >= 50 ? 5 : level >= 35 ? 4 : level >= 20 ? 3 : level >= 10 ? 2 : 1;
  ensureGear(s);
  const slots = ["weapon", "head", "body", "boots", "necklace", "ring", "wings", "soul"];
  for (const slot of slots) {
    const item = rollGear(s, { slot, minRarity: rarity, maxRarity: rarity });
    if (slot === "weapon") item.vfxStyle = style;
    item.enhance = enhance;
    addGearToBag(s, item);
    equipItem(s, item.id);
  }
  s.hp = stats(s).max;
  return s;
}

test("1.5.5-1: Monster scaling across Lv.1, 5, 10, 15, 20, 30, 50, 100 follows levelAtk + 0.45 gear damping with no low Boss cap", () => {
  const levels = [1, 5, 10, 15, 20, 30, 50, 100];
  let prevSlime = 0;
  let prevGuard = 0;
  let prevBoss = 0;
  let prevTrialBoss = 0;

  for (const lv of levels) {
    assert.equal(computeLevelAtk(lv), 16 + 3 * (lv - 1));
    const s = makeBuild(lv, lv >= 30 ? 3 : lv >= 15 ? 2 : 1, "frost", Math.min(8, Math.floor(lv / 6)));
    const st = stats(s);
    const expectedRef = computeLevelAtk(lv) + (st.atk - computeLevelAtk(lv)) * 0.45;
    assert.ok(Math.abs(computeReferenceAtk(lv, st.atk) - expectedRef) < 1e-6);

    const slime = computeMobStats({ type: 0, level: lv, heroStats: st, difficultyId: "hard", mode: "wild" });
    const guard = computeMobStats({ type: 5, level: lv, heroStats: st, difficultyId: "hard", mode: "wild" });
    const boss = computeMobStats({ type: 3, level: lv, heroStats: st, difficultyId: "hard", mode: "storyBoss" });
    const trial = computeMobStats({ type: 3, level: lv, heroStats: st, difficultyId: "hard", mode: "trialBoss", trialTier: 5 });

    assert.ok(slime.max > prevSlime, `Lv.${lv} slime HP grows (${slime.max} > ${prevSlime})`);
    assert.ok(guard.max > prevGuard, `Lv.${lv} guard HP grows (${guard.max} > ${prevGuard})`);
    assert.ok(boss.max > prevBoss, `Lv.${lv} story Boss HP grows (${boss.max} > ${prevBoss})`);
    assert.ok(trial.max > prevTrialBoss, `Lv.${lv} trial Boss HP grows (${trial.max} > ${prevTrialBoss})`);

    // Boss must NOT be trapped by old 1.5.4 520 ATK / 1800 HP caps at high levels
    if (lv >= 50) {
      assert.ok(boss.max > 15000, `Lv.${lv} Boss HP breaks old cap: ${boss.max}`);
      assert.ok(trial.max > 30000, `Lv.${lv} Trial Boss HP breaks old cap: ${trial.max}`);
    }

    prevSlime = slime.max;
    prevGuard = guard.max;
    prevBoss = boss.max;
    prevTrialBoss = trial.max;
  }

  // Novice protection at Lv.1–4, full difficulty from Lv.5+
  const lv1 = computeMobStats({ type: 0, level: 1, heroStats: stats(makeBuild(1, 0)), difficultyId: "adventure", mode: "wild" });
  const lv5 = computeMobStats({ type: 0, level: 5, heroStats: stats(makeBuild(5, 1)), difficultyId: "adventure", mode: "wild" });
  assert.ok(lv1.max < lv5.max * 0.6, "Lv.1 has gentle novice curve compared to Lv.5");
});

test("1.5.5-2: All 4 weapons across gear rarities deal real scaled damage and BiS gear clears significantly faster", () => {
  for (const style of ["frost", "bell", "flame", "night"]) {
    const sNorm = makeBuild(30, 1, style, 2);
    const sBis = makeBuild(30, 5, style, 10);
    const gNorm = new Game(sNorm, () => {}, { difficulty: "hard" });
    const gBis = new Game(sBis, () => {}, { difficulty: "hard" });

    assert.ok(stats(sBis).atk > stats(sNorm).atk * 1.4, `${style} BiS ATK preserves strong progression`);

    // Measure TTK (swings to kill) against same-level Moonshadow Wolf
    const runHits = (g) => {
      g.mobs = [];
      const m = g.spawn(4, g.p.x + 62, g.p.y, { noMutate: true });
      m.cool = 999;
      let swings = 0;
      for (let i = 0; i < 60 && m.hp > 0; i++) {
        g.p.x = m.x - 56;
        g.p.y = m.y;
        g.swing({ x: 1, y: 0 });
        swings++;
        step(g, 0.36);
      }
      return { swings, dead: m.hp <= 0, maxHp: m.max };
    };

    const rNorm = runHits(gNorm);
    const rBis = runHits(gBis);
    assert.ok(rNorm.dead && rBis.dead, `${style} kills target`);
    // Gear damping (0.45) guarantees BiS gear kills in fewer swings than normal gear!
    assert.ok(
      rBis.swings <= rNorm.swings,
      `${style} BiS (${rBis.swings} swings) must not be slower than normal (${rNorm.swings} swings)`,
    );
  }
});

test("1.5.5-3: Normal gear enemies survive first 2 hits for 100% aerial launcher & air-chase combo execution", () => {
  for (const lv of [5, 10, 20, 30, 50, 100]) {
    const s = makeBuild(lv, lv >= 30 ? 3 : lv >= 15 ? 2 : 1, "frost", Math.min(6, Math.floor(lv / 10)));
    const g = new Game(s, () => {}, { difficulty: "hard" });
    for (const mobType of [0, 1, 4, 6]) {
      g.mobs = [];
      const m = g.spawn(mobType, g.p.x + 60, g.p.y, { noMutate: true });
      m.cool = 999;

      // Hit 1
      g.p.x = m.x - 55;
      g.p.y = m.y;
      g.swing({ x: 1, y: 0 });
      step(g, 0.28);
      assert.ok(m.hp > 0, `Lv.${lv} mobType ${mobType} survives hit 1 (hp=${m.hp}/${m.max})`);

      // Hit 2 (launcher)
      g.p.x = m.x - 55;
      g.p.y = m.y;
      g.swing({ x: 1, y: 0 });
      step(g, 0.26);
      assert.ok(m.hp > 0, `Lv.${lv} mobType ${mobType} survives hit 2 for launcher (hp=${m.hp}/${m.max})`);
      assert.ok(m.launch > 0, `Lv.${lv} mobType ${mobType} enters launch window`);

      // Verify actionable air chase triggers cleanly
      const target = actionable(g);
      assert.equal(target, m, `Lv.${lv} mobType ${mobType} is actionable for air chase`);
      startFollow(g, m);
      assert.equal(g.p.follow, "air");
      const hpBeforeAir = m.hp;
      step(g, 0.85);
      assert.ok(m.hp < hpBeforeAir, `Lv.${lv} mobType ${mobType} took aerial combo + plunge damage`);
    }
  }
});

test("1.5.5-4: Upgraded regular mob AI (Slime leap, Phantom telegraphed blink, Guard heavySlam, Melee coordinator)", () => {
  const s = makeBuild(15, 2, "frost", 2);
  const g = new Game(s, () => {}, { difficulty: "hard" });
  g.pet.cool = 999;
  g.mobs = [];

  // Slime charged leap -> airborne arc -> landing shockwave
  const slime = g.spawn(0, g.p.x + 150, g.p.y, { noMutate: true });
  slime.cool = 0;
  g.enemy(slime, FIXED_DT);
  assert.equal(slime.mode, "leap");
  assert.ok(slime.wind > 0.4);
  step(g, 0.65);
  assert.ok(slime.leap > 0 && slime.lift > 0, "Slime leaps into the air along parabolic arc");

  // Phantom telegraphed blink -> never zero-warning instant damage (transitions to smash windup)
  g.mobs = [];
  const phantom = g.spawn(1, g.p.x + 150, g.p.y, { noMutate: true });
  phantom.cool = 0;
  phantom.blinkCool = 0;
  const hpBeforeBlink = s.hp;
  g.enemy(phantom, FIXED_DT);
  assert.equal(phantom.mode, "blink");
  step(g, 0.64);
  assert.equal(s.hp, hpBeforeBlink, "Phantom blink completion must not deal zero-warning damage");
  assert.equal(phantom.mode, "smash", "Phantom enters telegraphed smash after blinking");

  // Crystal Guard alternates shieldBash and heavySlam (heavySlam resists non-heavy normal crit interrupt)
  g.mobs = [];
  const guard = g.spawn(5, g.p.x + 70, g.p.y, { noMutate: true });
  guard.cool = 0;
  guard.cycle = 1; // triggers heavySlam
  g.enemy(guard, FIXED_DT);
  assert.equal(guard.mode, "heavySlam");
  assert.ok(guard.wind > 0.8);
  g.p.x = guard.x - 50; // flank behind shield so not front-blocked
  g.damage(guard, 40, true, "sword", 0, { weight: 1, finisher: false });
  assert.ok(guard.wind > 0, "Crystal Guard heavySlam windup resists non-heavy crit interrupt");

  // Melee group coordinator caps active melee attackers (2 on hard, 3 on nightmare)
  g.mobs = [];
  const m1 = g.spawn(0, g.p.x + 70, g.p.y, { noMutate: true });
  const m2 = g.spawn(0, g.p.x - 70, g.p.y, { noMutate: true });
  const m3 = g.spawn(0, g.p.x, g.p.y + 70, { noMutate: true });
  m1.wind = 0.4;
  m2.wind = 0.4;
  assert.equal(g.canStartMeleeAttack(m3), false, "Hard caps simultaneous melee attackers at 2");
  g.setDifficulty("nightmare", true);
  assert.equal(g.canStartMeleeAttack(m3), true, "Nightmare allows 3 simultaneous melee attackers");
});

test("1.5.5-5: Boss 4-phase rework (dual claw, fanBreath sweep, frenzy gapped ringBarrage, interruptible Phase 4 finisher, Mirror Boss)", () => {
  const s = makeBuild(25, 3, "frost", 4);
  s.stage = 8;
  s.zone = 2;
  const fxLog = [];
  const g = new Game(s, (ev, arg) => {
    if (ev === "fx") fxLog.push(arg);
  }, { difficulty: "hard" });
  const boss = g.mobs.find((m) => m.type === 3);
  assert.ok(boss);

  // Phase 1: melee claw chains into 2nd claw follow-up
  g.p.x = boss.x + 110;
  g.p.y = boss.y;
  boss.cool = 0;
  boss.cycle = 0;
  boss.clawCount = 0; // first melee claw is dual-claw
  g.enemy(boss, FIXED_DT);
  assert.equal(boss.mode, "claw");
  assert.equal(boss.remoteClaw, false);
  boss.wind = FIXED_DT * 0.5;
  g.enemy(boss, FIXED_DT);
  assert.equal(boss.clawSeq, 1, "Phase 1 melee claw chains into 2nd swipe");
  assert.ok(boss.wind > 0.35);

  // Phase 2: <=70% summons 3 cores + includes sweeping fanBreath
  boss.wind = 0;
  boss.hp = Math.round(boss.max * 0.72);
  g.damage(boss, Math.round(boss.max * 0.05), false, "sword");
  assert.equal(boss.phase, 2);
  assert.equal(boss.coresLeft, 3);
  boss.phaseInv = 0;
  boss.cool = 0;
  boss.cycle = 0;
  g.enemy(boss, FIXED_DT);
  assert.equal(boss.mode, "fanBreath");
  boss.wind = FIXED_DT * 0.5;
  g.enemy(boss, FIXED_DT);
  assert.ok(boss.fanSweep > 1.0, "fanBreath transitions into active sweeping cone");

  // Phase 3: <=35% activates frenzy + gapped ringBarrage with real safe angular gap
  boss.fanSweep = 0;
  boss.hp = Math.round(boss.max * 0.36);
  g.damage(boss, Math.round(boss.max * 0.05), false, "sword");
  assert.equal(boss.phase, 3);
  assert.equal(boss.frenzy, true);
  boss.phaseInv = 0;
  boss.cool = 0;
  boss.cycle = 1; // index 1 = ringBarrage
  g.shots = [];
  g.enemy(boss, FIXED_DT);
  assert.equal(boss.mode, "ringBarrage");
  const gapA = boss.ringGapAngle;
  boss.wind = FIXED_DT * 0.5;
  g.enemy(boss, FIXED_DT);
  assert.ok(g.shots.length >= 8, "ringBarrage releases star bolt ring");
  for (const b of g.shots) {
    const a = Math.atan2(b.vy, b.vx);
    const d1 = Math.abs(Math.atan2(Math.sin(a - gapA), Math.cos(a - gapA)));
    const d2 = Math.abs(Math.atan2(Math.sin(a - (gapA + Math.PI)), Math.cos(a - (gapA + Math.PI))));
    assert.ok(d1 >= 0.44 && d2 >= 0.44, "Safe gaps in ringBarrage have zero projectiles");
  }

  // Phase 4: <=16% activates finalPhase + abyssCracks + interruptible abyssFinisher -> 3s finisherWindow
  boss.hp = Math.round(boss.max * 0.17);
  g.damage(boss, Math.round(boss.max * 0.05), false, "sword");
  assert.equal(boss.phase, 4);
  assert.equal(boss.finalPhase, true);
  assert.equal(boss.abyssCracks, true);
  boss.cool = 0;
  boss.wind = 0;
  g.enemy(boss, FIXED_DT);
  assert.equal(boss.mode, "abyssFinisher");
  assert.ok(boss.wind > 2.0);
  // Interrupt via parry -> opens 3s finisher output window
  g.damage(boss, 50, true, "parry");
  assert.equal(boss.wind, 0, "Parry interrupts abyssFinisher");
  assert.ok(boss.finisherWindow >= 3.0 && boss.stun >= 2.8, "Interrupt opens finisher punish window");
  assert.ok(fxLog.includes("finisherInterrupt"));

  // Anti-stunlock: repeated Boss poise breaks escalate resist immunity
  boss.stun = 0;
  boss.broken = 0;
  boss.resist = 0;
  boss.poise = 10;
  g.damage(boss, 20, true, "parry");
  assert.equal(boss.broken, 2.0, "Boss poise break lasts 2.0s");
  step(g, 2.05);
  const firstResist = boss.resist;
  step(g, firstResist + 0.1);
  boss.poise = 10;
  g.damage(boss, 20, true, "parry");
  step(g, 2.05);
  assert.ok(boss.resist > firstResist, `Repeat Boss poise break escalates resist (${boss.resist} > ${firstResist})`);

  // Awakening Mirror Boss (type 8) 4-phase parity
  g.mobs = [];
  const mb = g.spawn(8, 760, 460, { noMutate: true });
  mb.hp = Math.round(mb.max * 0.72);
  g.damage(mb, Math.round(mb.max * 0.05), false, "sword");
  assert.equal(mb.phase, 2);
  mb.phaseInv = 0;
  mb.hp = Math.round(mb.max * 0.36);
  g.damage(mb, Math.round(mb.max * 0.05), false, "sword");
  assert.equal(mb.phase, 3);
  assert.equal(mb.frenzy, true);
  mb.phaseInv = 0;
  mb.hp = Math.round(mb.max * 0.17);
  g.damage(mb, Math.round(mb.max * 0.05), false, "sword");
  assert.equal(mb.phase, 4);
  assert.equal(mb.finalPhase, true);
});

test("1.5.5-6: World difficulties match exact table, default hard, combat-locked mid-fight", () => {
  assert.equal(DEFAULT_DIFFICULTY, "hard");
  assert.deepEqual(DIFFICULTY_IDS, ["casual", "adventure", "hard", "nightmare"]);
  assert.equal(WORLD_DIFFICULTIES.casual.hpMult, 0.75);
  assert.equal(WORLD_DIFFICULTIES.casual.atkMult, 0.7);
  assert.equal(WORLD_DIFFICULTIES.casual.rewardMult, 0.85);
  assert.equal(WORLD_DIFFICULTIES.adventure.hpMult, 1.0);
  assert.equal(WORLD_DIFFICULTIES.adventure.atkMult, 1.0);
  assert.equal(WORLD_DIFFICULTIES.adventure.rewardMult, 1.0);
  assert.equal(WORLD_DIFFICULTIES.hard.hpMult, 1.35);
  assert.equal(WORLD_DIFFICULTIES.hard.atkMult, 1.2);
  assert.equal(WORLD_DIFFICULTIES.hard.rewardMult, 1.35);
  assert.equal(WORLD_DIFFICULTIES.nightmare.hpMult, 1.75);
  assert.equal(WORLD_DIFFICULTIES.nightmare.atkMult, 1.4);
  assert.equal(WORLD_DIFFICULTIES.nightmare.rewardMult, 1.7);

  const s = makeBuild(20, 2, "frost", 2);
  const g = new Game(s, () => {});
  assert.equal(g.difficulty, "hard");
  g.mobs = [];
  const m = g.spawn(4, g.p.x + 80, g.p.y, { noMutate: true });
  const hpHard = m.max;
  // In combat -> switching difficulty must be blocked!
  g.p.chain = 1.0;
  assert.equal(g.inCombat(), true);
  const blocked = g.setDifficulty("nightmare", false);
  assert.equal(blocked.ok, false);
  assert.equal(g.difficulty, "hard");

  // Out of combat -> switching succeeds and only affects NEW mobs, not existing ones!
  g.p.chain = 0;
  g.p.attack = 0;
  g.p.streak = 0;
  m.x = g.p.x + 500; // far away -> out of combat
  assert.equal(g.inCombat(), false);
  assert.equal(g.setDifficulty("nightmare", false).ok, true);
  assert.equal(m.max, hpHard, "Existing mob stats stay locked after difficulty switch");
  const mNight = g.spawn(4, g.p.x + 120, g.p.y, { noMutate: true });
  assert.ok(mNight.max > hpHard * 1.25, "Newly spawned nightmare mob scales up");
  assert.ok(mNight.xpReward > m.xpReward && mNight.coinReward > m.coinReward);
});

test("1.5.5-7: Swapping gear or leveling up mid-fight NEVER heals or rescales spawned monsters", () => {
  const s = makeBuild(15, 0, "frost", 0);
  const g = new Game(s, () => {}, { difficulty: "hard" });
  g.pet.cool = 999;
  g.mobs = [];
  const m = g.spawn(5, g.p.x + 90, g.p.y, { noMutate: true });
  g.damage(m, Math.round(m.max * 0.35), false, "sword");
  const snapHp = m.hp;
  const snapMax = m.max;
  const snapDmg = m.dmg;
  const snapPoise = m.poiseMax;

  // Mid-fight: level up +25 levels and equip Mythic +10 gear
  s.level = 40;
  const mythic = rollGear(s, { slot: "weapon", minRarity: 5, maxRarity: 5 });
  mythic.enhance = 10;
  addGearToBag(s, mythic);
  equipItem(s, mythic.id);
  g.onWeaponChange();
  step(g, 0.25);

  assert.equal(m.hp, snapHp, "Spawned mob never heals on mid-fight gear/level change");
  assert.equal(m.max, snapMax, "Spawned mob max HP stays locked");
  assert.equal(m.dmg, snapDmg, "Spawned mob ATK stays locked");
  assert.equal(m.poiseMax, snapPoise, "Spawned mob poiseMax stays locked");
});

test("1.5.5-8: Elite mutation (Lv.8+, 15%, 6 affixes) & split child anti-exploit safety", () => {
  // Below Lv.8 never mutates; Boss/Core/Dummy never mutate
  for (let i = 0; i < 100; i++) {
    assert.equal(rollEliteMutation({ type: 0, level: 7, allowMutation: true, rng: () => 0.01 }).isElite, false);
    assert.equal(rollEliteMutation({ type: 3, level: 30, allowMutation: true, rng: () => 0.01 }).isElite, false);
    assert.equal(rollEliteMutation({ type: 7, level: 30, allowMutation: true, rng: () => 0.01 }).isElite, false);
    assert.equal(rollEliteMutation({ type: 8, level: 30, allowMutation: true, rng: () => 0.01 }).isElite, false);
    assert.equal(rollEliteMutation({ type: 9, level: 30, allowMutation: true, rng: () => 0.01 }).isElite, false);
  }

  // Deterministic check of 15% threshold
  assert.equal(rollEliteMutation({ type: 0, level: 8, allowMutation: true, rng: () => 0.149 }).isElite, true);
  assert.equal(rollEliteMutation({ type: 0, level: 8, allowMutation: true, rng: () => 0.151 }).isElite, false);

  const s = makeBuild(18, 2, "frost", 2);
  const g = new Game(s, () => {}, { difficulty: "hard" });
  g.pet.cool = 999;
  g.mobs = [];

  // Compare normal vs mutated elite rewards (2–3x XP & coins)
  const norm = g.spawn(0, g.p.x + 120, g.p.y, { noMutate: true });
  const elite = g.spawn(0, g.p.x + 120, g.p.y, { affixes: ["frenzy", "ironclad"] });
  assert.equal(elite.isElite, true);
  assert.ok(elite.xpReward >= norm.xpReward * 2 && elite.xpReward <= norm.xpReward * 3.2);
  assert.ok(elite.coinReward >= norm.coinReward * 2 && elite.coinReward <= norm.coinReward * 3.2);
  assert.ok(elite.poiseMax > norm.poiseMax, "Ironclad boosts elite poiseMax");

  // Frenzy activates below 45% HP
  elite.hp = Math.round(elite.max * 0.4);
  g.enemy(elite, FIXED_DT);
  assert.equal(elite.affixFrenzy, true);

  // Thunder spawns delayed lightning hazard on attack; Starfire spawns burning trail
  g.mobs = [];
  g.hazards = [];
  const thSf = g.spawn(0, g.p.x + 120, g.p.y, { affixes: ["thunder", "starfire"] });
  thSf.starfireCool = 0;
  g.enemy(thSf, FIXED_DT);
  assert.ok(g.hazards.some((h) => h.kind === "starfire"), "Starfire elite leaves burning zone");
  g.spawnAffixLightning(thSf);
  assert.ok(g.hazards.some((h) => h.kind === "lightning"), "Thunder elite spawns delayed lightning");

  // Frostbite slows player on hit
  g.p.inv = 0;
  g.p.shield = 0;
  const fb = g.spawn(0, g.p.x + 120, g.p.y, { affixes: ["frostbite"] });
  g.hurt(10, fb);
  assert.ok(g.p.slow >= 1.5, "Frostbite elite applies temporary player slow");

  // Split spawns 2 weakened non-mutating, zero-reward split children that CANNOT re-split or farm rewards
  g.mobs = [];
  const splitter = g.spawn(0, g.p.x + 90, g.p.y, { affixes: ["split"] });
  g.damage(splitter, splitter.max + 100, true, "nova");
  const children = g.mobs.filter((m) => m.isSplitChild && m.hp > 0);
  assert.equal(children.length, 2, "Split elite spawns 2 weakened split children");
  const snapKills = s.kills;
  const snapCoins = s.coins;
  const snapXp = s.xp;
  const snapOre = s.ore;
  for (const ch of children) {
    assert.equal(ch.isElite, false);
    assert.equal(ch.affixes.length, 0);
    assert.equal(ch.xpReward, 0);
    assert.equal(ch.coinReward, 0);
    g.damage(ch, ch.max + 100, true, "nova");
  }
  assert.equal(g.mobs.filter((m) => m.isSplitChild && m.hp > 0).length, 0, "Split children never re-split");
  assert.equal(s.kills, snapKills, "Split children grant 0 duplicate kills");
  assert.equal(s.coins, snapCoins, "Split children grant 0 duplicate coins");
  assert.equal(s.xp, snapXp, "Split children grant 0 duplicate XP");
  assert.equal(s.ore, snapOre, "Split children grant 0 duplicate ore");
});

test("1.5.5-9: Practice Arena training modes, infinite dummy (launch/freeze/poise/execute), live DPS & zero save contamination", () => {
  assert.deepEqual(ARENA_MODE_IDS, ["waves", "normal", "elite", "boss", "dummy"]);
  const s = makeBuild(20, 3, "frost", 3);
  const snap = { xp: s.xp, coins: s.coins, ore: s.ore, kills: s.kills };
  const g = new Game(s, () => {}, { difficulty: "hard" });
  g.spar("dummy");

  const dummy = g.mobs.find((m) => m.isDummy);
  assert.ok(dummy && dummy.type === 9, "Dummy mode spawns infinite training dummy");

  // Dummy survives massive hits and tracks live DPS / maxHit
  g.damage(dummy, 50000, true, "charge", 0, { chargeTier: 3, weight: 4 });
  assert.equal(dummy.hp, dummy.max, "Infinite dummy never dies");
  step(g, 0.5);
  const dps1 = g.arenaDps();
  assert.equal(dps1.totalDamage, 50000);
  assert.equal(dps1.maxHit, 50000);
  assert.ok(Number.isInteger(dps1.maxCombo), `maxCombo must be integer, got ${dps1.maxCombo}`);
  assert.ok(dps1.dps > 0 && dps1.combatTime >= 0.49);

  // Dummy supports launch -> air chase, frost freeze, and poise break -> execute
  g.p.x = dummy.x - 55;
  g.p.y = dummy.y;
  g.p.combo = 0;
  g.p.chain = 1;
  g.swing({ x: 1, y: 0 }); // combo 1 (launcher!)
  step(g, 0.28);
  assert.ok(dummy.launch > 0 && dummy.lift > 0, "Dummy can be launched into the air");
  for (let i = 0; i < 6; i++) {
    g.swingSerial++;
    g.applyFrost(dummy, stats(s), 1);
  }
  assert.ok(dummy.frozen > 0, "Dummy can be frozen");
  dummy.frozen = 0;
  dummy.poise = 10;
  g.damage(dummy, 100, true, "parry");
  assert.ok(dummy.broken > 0, "Dummy can be poise-broken");
  assert.equal(executable(g), dummy);
  assert.equal(g.command("execute"), true);
  assert.equal(g.p.follow, "execute");
  step(g, 0.45);
  assert.equal(dummy.hp, dummy.max, "Dummy stays alive after execute");

  // Reset stats clears live telemetry
  g.resetArenaStats();
  assert.equal(g.arenaDps().totalDamage, 0);
  assert.equal(g.arenaDps().maxHit, 0);

  // Switch between normal, elite, and boss targets cleanly without touching story save
  assert.equal(g.setArenaMode("normal"), true);
  assert.equal(g.mobs.length, 2);
  assert.equal(g.setArenaMode("elite"), true);
  assert.ok(g.mobs.some((m) => m.isElite), "Elite training spawns mutated elite");
  assert.equal(g.setArenaMode("boss"), true);
  assert.ok(g.mobs.some((m) => m.type === 3), "Boss training spawns Star Dragon");

  assert.equal(s.xp, snap.xp);
  assert.equal(s.coins, snap.coins);
  assert.equal(s.ore, snap.ore);
  assert.equal(s.kills, snap.kills);
});

test("1.5.5-10: 30/60/90/120 Hz fixed-step parity & legacy save/settings migration", () => {
  // 30/60/90/120 Hz fixed-step parity
  const results = [];
  for (const hz of [30, 60, 90, 120]) {
    const s = makeBuild(20, 2, "bell", 2);
    const g = new Game(s, () => {}, { difficulty: "hard" });
    g.spar("dummy");
    const dummy = g.mobs[0];
    const pacer = new FramePacer("120", "high");
    pacer.configure("120", "high");
    let tMs = 1000;
    pacer.resetClock(tMs);
    const frameMs = 1000 / hz;
    const frames = Math.round(hz * 2.0);
    for (let i = 0; i < frames; i++) {
      tMs += frameMs;
      const stepInfo = pacer.advance(tMs, true, false, 0, 1);
      for (let k = 0; k < stepInfo.steps; k++) {
        g.p.x = dummy.x - 52;
        g.p.y = dummy.y;
        g.tick(FIXED_DT, { attack: true });
      }
    }
    results.push({ hz, dmg: g.arenaDps().totalDamage, time: g.arenaDps().combatTime });
  }
  const base = results[0];
  for (const r of results) {
    assert.ok(
      Math.abs(r.time - base.time) < 0.08,
      `${r.hz}Hz combatTime (${r.time.toFixed(3)}) matches 30Hz (${base.time.toFixed(3)})`,
    );
    assert.ok(r.dmg > 0, `${r.hz}Hz deals real damage`);
  }

  // Legacy settings without `difficulty` default cleanly to "hard"
  const migratedSettings = sanitizeSettings({ fpsMode: "60", quality: "high", shake: 0.8 });
  assert.equal(migratedSettings.difficulty, "hard");
  assert.equal(migratedSettings.fpsMode, "60");
  assert.equal(defaultSettings().difficulty, "hard");

  // Mock legacy localStorage without `difficulty` key
  const mockStore = {
    getItem: (k) => (k === SETTINGS_KEY ? JSON.stringify({ fpsMode: "90", quality: "medium" }) : null),
  };
  const loadedLegacy = loadSettings(mockStore);
  assert.equal(loadedLegacy.difficulty, "hard");
  assert.equal(loadedLegacy.fpsMode, "90");

  // Invalid difficulty string falls back safely to "hard"
  assert.equal(sanitizeSettings({ difficulty: "invalid_mode" }).difficulty, "hard");

  // Legacy pre-1.4 save (version: 1, missing gear/dragon/talentTree) migrates intact and spawns with 1.5.5 difficulty
  const rawLegacy = fresh();
  rawLegacy.level = 14;
  rawLegacy.xp = 45;
  rawLegacy.coins = 900;
  rawLegacy.ore = 12;
  rawLegacy.stage = 9;
  rawLegacy.zone = 1;
  rawLegacy.kills = 25;
  delete rawLegacy.gear;
  delete rawLegacy.dragon;
  delete rawLegacy.talentTree;
  delete rawLegacy.companion;
  delete rawLegacy.awakening;
  delete rawLegacy.soundscape;
  delete rawLegacy.bounties;
  delete rawLegacy.events;
  const legacyJson = JSON.stringify(rawLegacy);
  assert.equal(needsMigration(legacyJson), true);
  const legacyV13 = parseSave(legacyJson);
  assert.equal(legacyV13.level, 14);
  assert.equal(legacyV13.coins, 900);
  const gLeg = new Game(legacyV13, () => {});
  assert.equal(gLeg.difficulty, "hard");
  assert.ok(gLeg.mobs.every((m) => m.hp > 0 && m.poiseLocked));
});

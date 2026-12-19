import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  stats,
  parseSave,
  needsMigration,
  key,
  backupKey,
  improve,
} from "../js/story.js";
import {
  evolveDragon,
  setDragonAppearance,
  dragonAbilities,
  grantMaterial,
  completeEvolutionTrial,
} from "../js/dragon.js";
import {
  TALENT_NODES,
  allocateTalent,
  resetTalents,
  switchTalentPreset,
  countSpentPoints,
} from "../js/talents.js";
import {
  BOND_MAX,
  COMBO_UNLOCK_BOND,
  giveCompanionGift,
  isComboUnlocked,
} from "../js/companions.js";
import {
  WORLD_SOUNDS,
  syncSoundscape,
  claimSoundReward,
} from "../js/soundscape.js";

test("1.5.0 Save: 1.1/1.2/1.3/1.4 legacy saves migrate cleanly without double-counting talents or losing progress", () => {
  const legacy140 = {
    version: 1,
    fish: [2, 1, 1, 0, 1],
    meals: 3,
    zone: 0,
    level: 14,
    xp: 120,
    coins: 950,
    hp: 320,
    potions: 6,
    flowers: 9,
    ore: 12,
    sword: 6,
    points: 2,
    talents: [3, 2, 2],
    stage: 11,
    kills: 42,
    pages: [true, true, true],
    pet: 0,
    bonds: [8, 6],
    ending: 0,
    garden: 0,
    harvest: {},
    trial: 2,
    clock: 2400,
    side: { track: "main", tide: { step: 4, choice: 1 }, vigil: { step: 4, choice: 0 } },
    explored: { landmark0: true, landmark1: true, landmark3: true, secret1: true },
    events: {},
    bounties: { epoch: 1, active: null, claimed: { "1:elite": true }, completedCount: 1, lastRefreshClock: 0 },
  };
  const raw = JSON.stringify(legacy140);
  assert.equal(needsMigration(raw), true);

  // Pre-migration expected stats (with legacy talents [3,2,2])
  const expectedAtk = 16 + 3 * 13 + 6 * 5 + 4 * 3 + 6; // level + sword + t0(3) + ending0
  const expectedMax = 120 + 14 * 13 + 25 * 2; // level + t1(2)
  const migrated = parseSave(raw);

  // Original raw untouched; migrated no longer needs migration
  assert.equal(JSON.stringify(legacy140), raw);
  assert.equal(needsMigration(JSON.stringify(migrated)), false);

  // Preserved legacy progress
  assert.equal(migrated.level, 14);
  assert.equal(migrated.coins, 950);
  assert.equal(migrated.sword, 6);
  assert.equal(migrated.ending, 0);
  assert.deepEqual(migrated.bonds, [8, 6]);
  assert.equal(migrated.bounties.completedCount, 1);

  // Legacy talents migrated into talentTree without double-counting
  assert.deepEqual(migrated.talents, [0, 0, 0]);
  assert.equal(migrated.talentTree.nodes.sw_mastery, 3);
  assert.equal(migrated.talentTree.nodes.gd_vitality, 2);
  assert.equal(migrated.talentTree.nodes.dr_breath, 2);
  const st = stats(migrated);
  assert.equal(st.atk, expectedAtk, "No double-counting on migrated attack");
  assert.equal(st.max, expectedMax, "No double-counting on migrated HP");
  assert.equal(st.cool, 4.8, "Migrated dr_breath matches legacy cooldown reduction");

  // Veteran soundscape inheritance & combo unlock preserved
  assert.equal(migrated.soundscape.unlocked.chimes, true);
  assert.equal(migrated.soundscape.unlocked.birds, true);
  assert.equal(migrated.soundscape.unlocked.waves, true);
  assert.equal(migrated.soundscape.unlocked.cicadas, true);
  assert.equal(migrated.soundscape.unlocked.melody, true);
  assert.equal(migrated.soundscape.unlocked.anthem, true);
  assert.equal(isComboUnlocked(migrated, 0), true);
  assert.equal(isComboUnlocked(migrated, 1), false);
});

test("1.5.0 Save: multi-slot isolation, corruption rejection, and round-trip idempotency", () => {
  const s1 = fresh();
  const s2 = fresh();
  s1.coins = 777;
  s2.coins = 123;
  assert.notEqual(key(1), key(2));
  assert.notEqual(key(2), key(3));
  assert.notEqual(backupKey(1), backupKey(2));

  // Round-trip deepEqual
  const parsed = parseSave(JSON.stringify(s1));
  assert.deepEqual(parsed, s1);

  // Simulated interrupted/corrupted JSON fails cleanly without mutating anything
  assert.throws(() => parseSave('{"version":1,"level":5,"coin'));
  assert.throws(() => parseSave(JSON.stringify({ ...s1, bonds: [25, 0] })));
  assert.throws(() => parseSave(JSON.stringify({ ...s1, bonds: [-1, 0] })));
});

test("1.5.0 Evolution: 5-stage conditions, material consumption, anti-duplicate, appearance/ability separation", () => {
  const s = fresh();
  s.level = 50;
  s.coins = 5000;
  s.ore = 100;

  // Missing materials & trial -> rejected without consuming resources
  const fail1 = evolveDragon(s);
  assert.equal(fail1.ok, false);
  assert.equal(s.dragon.stage, 1);
  assert.equal(s.coins, 5000);

  // Supply materials & complete trial for Stage 2
  grantMaterial(s, "starlight", 3);
  completeEvolutionTrial(s, "trial_starlight");
  const ptsBefore = s.points;
  const ok2 = evolveDragon(s);
  assert.equal(ok2.ok, true);
  assert.equal(s.dragon.stage, 2);
  assert.equal(s.dragon.materials.starlight, 0);
  assert.equal(s.points, ptsBefore + 2);
  assert.equal(dragonAbilities(s).maxDashCharges, 2);
  assert.equal(dragonAbilities(s).starAfterimage, true);

  // Switching appearance back to Stage 1 NEVER removes Stage 2 abilities or stats
  const atkStage2 = stats(s).atk;
  const sw = setDragonAppearance(s, 1);
  assert.equal(sw.ok, true);
  assert.equal(s.dragon.appearance, 1);
  assert.equal(s.dragon.stage, 2);
  assert.equal(dragonAbilities(s).maxDashCharges, 2);
  assert.equal(stats(s).atk, atkStage2);

  // Cannot equip locked appearance
  assert.equal(setDragonAppearance(s, 4).ok, false);

  // Evolve all the way to Stage 5
  grantMaterial(s, "starlight", 5 + 8 + 12);
  grantMaterial(s, "moonscale", 3 + 6 + 10);
  grantMaterial(s, "soulcore", 2 + 5);
  completeEvolutionTrial(s, "trial_moonwing");
  completeEvolutionTrial(s, "trial_astral");
  completeEvolutionTrial(s, "trial_eternal");
  assert.equal(evolveDragon(s).ok, true); // -> 3
  assert.equal(evolveDragon(s).ok, true); // -> 4
  assert.equal(evolveDragon(s).ok, true); // -> 5
  assert.equal(s.dragon.stage, 5);
  assert.equal(dragonAbilities(s).canFly, true);
  assert.equal(dragonAbilities(s).dragonBreath, true);
  assert.equal(dragonAbilities(s).dragonAvatar, true);

  // Duplicate evolution after Stage 5 strictly rejected
  assert.equal(evolveDragon(s).ok, false);
});

test("1.5.0 Talents: 24 nodes exist, strict point conservation on allocate/reset/preset switch", () => {
  assert.equal(TALENT_NODES.length, 24);
  const s = fresh();
  s.dragon.stage = 2; // Unlock tier 2+
  s.points = 12;
  const initialTotal = s.points;

  // Cannot allocate child before parent
  assert.equal(allocateTalent(s, "sw_swift").ok, false);
  assert.equal(s.points, initialTotal);

  // Allocate down sword route
  assert.equal(allocateTalent(s, "sw_mastery").ok, true);
  assert.equal(allocateTalent(s, "sw_swift").ok, true);
  assert.equal(allocateTalent(s, "sw_precision").ok, true);
  assert.equal(allocateTalent(s, "sw_afterimage").ok, true);
  assert.equal(allocateTalent(s, "sw_wave").ok, true);
  assert.equal(allocateTalent(s, "sw_myriad").ok, true);
  assert.equal(countSpentPoints(s.talentTree.nodes), 6);
  assert.equal(s.points + countSpentPoints(s.talentTree.nodes), initialTotal);

  // Switch to preset 1 (empty) -> all 12 points available again
  const sw1 = switchTalentPreset(s, 1);
  assert.equal(sw1.ok, true);
  assert.equal(s.points, initialTotal);
  assert.equal(countSpentPoints(s.talentTree.nodes), 0);

  // Allocate dragon route in preset 1
  assert.equal(allocateTalent(s, "dr_breath").ok, true);
  assert.equal(allocateTalent(s, "dr_reflow").ok, true);
  assert.equal(s.points, initialTotal - 2);

  // Switch back to preset 0 -> restores 6 sword nodes, conserves exact total
  const sw0 = switchTalentPreset(s, 0);
  assert.equal(sw0.ok, true);
  assert.equal(s.talentTree.nodes.sw_myriad, 1);
  assert.equal(s.points + countSpentPoints(s.talentTree.nodes), initialTotal);

  // Reset refunds exact spent points
  const rst = resetTalents(s);
  assert.equal(rst.ok, true);
  assert.equal(rst.refunded, 6);
  assert.equal(s.points, initialTotal);
  assert.equal(countSpentPoints(s.talentTree.nodes), 0);
});

test("1.5.0 Companions & Soundscape: bond cap 20, gift consumption, one-time sound rewards", () => {
  const s = fresh();
  s.stage = 7;
  s.coins = 500;
  s.companion.gifts.honey_cake = 2;
  const r1 = giveCompanionGift(s, 0, "honey_cake");
  assert.equal(r1.ok, true);
  assert.equal(r1.isFav, true);
  assert.equal(r1.gained, 2);
  assert.equal(s.companion.gifts.honey_cake, 1);

  // Cap at 20
  s.bonds[0] = 19;
  const r2 = giveCompanionGift(s, 0, "honey_cake");
  assert.equal(r2.ok, true);
  assert.equal(s.bonds[0], BOND_MAX);
  assert.equal(isComboUnlocked(s, 0), true);
  assert.equal(giveCompanionGift(s, 0, "honey_cake").ok, false);

  // Legacy improve("feed") still works cleanly up to 20
  s.bonds[1] = 10;
  s.flowers = 3;
  s.pet = 1;
  assert.equal(improve(s, "feed"), true);
  assert.equal(s.bonds[1], 11);

  // Soundscape unlock & one-time claim
  s.stage = 11;
  s.explored.landmark3 = true;
  const unlocked = syncSoundscape(s);
  assert.equal(unlocked.length, WORLD_SOUNDS.length);
  const c1 = claimSoundReward(s, "chimes");
  assert.ok(c1);
  assert.equal(claimSoundReward(s, "chimes"), null, "No duplicate claim");
  const g1 = claimSoundReward(s, "grand");
  assert.ok(g1);
  assert.equal(claimSoundReward(s, "grand"), null, "No duplicate grand claim");
});

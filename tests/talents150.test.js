import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh, stats } from "../js/story.js";
import { FIXED_DT } from "../js/perf.js";
import { TALENT_NODES, allocateTalent } from "../js/talents.js";

function run(g, seconds, input = {}) {
  for (let n = Math.round(seconds * 120); n > 0; n--) g.tick(FIXED_DT, input);
}

function withTalents(nodeList, stage = 5) {
  const s = fresh();
  s.dragon.stage = stage;
  s.points = 60;
  for (const [id, ranks = 1] of nodeList) {
    for (let i = 0; i < ranks; i++) {
      assert.equal(allocateTalent(s, id).ok, true, `allocate ${id}`);
    }
  }
  return s;
}

test("Stage 4 Sword Tree: all 8 sword talents (including Myriad Swords capstone) genuinely alter combat", () => {
  const baseStats = stats(fresh());
  const s = withTalents([
    ["sw_mastery", 3],
    ["sw_swift", 2],
    ["sw_sunder", 2],
    ["sw_precision", 2],
    ["sw_afterimage", 2],
    ["sw_finisher", 2],
    ["sw_wave", 2],
    ["sw_myriad", 1],
  ]);
  const st = stats(s);
  assert.ok(st.atk >= baseStats.atk + 12, "sw_mastery increases atk");
  assert.ok(st.critRate >= 0.1, "sw_precision increases critRate");
  assert.ok(st.critMult > 1.5, "sw_precision increases critMult");
  assert.ok(st.talents.atkSpeedBonus > 0.1, "sw_swift boosts attack speed");

  const fx = [];
  const g = new Game(s, (ev, ...args) => {
    if (ev === "fx") fx.push(args[0]);
  });
  g.spawn(0, g.p.x + 85, g.p.y);
  g.mobs[0].hp = 5000;
  g.mobs[0].speed = 0;
  g.mobs[0].cool = 99;

  // Execute a full 5-hit combo
  let sawWave = false;
  for (let i = 0; i < 240; i++) {
    g.tick(FIXED_DT, { attack: true });
    if (g.shots.some((b) => b.kind === "swordwave")) sawWave = true;
  }
  assert.ok(g.mobs[0].sunder > 0, "sw_sunder applies sunder debuff");
  assert.ok(sawWave, "sw_wave fires piercing swordwave on 3rd-5th strikes");
  assert.ok(fx.includes("myriad"), "sw_myriad capstone summons homing star swords on finisher");

  // Precise hit triggers sw_afterimage bonus damage
  g.p.precise = true;
  g.p.combo = 1;
  const hpBefore = g.mobs[0].hp;
  g.p.attack = 0.01;
  g.p.total = 0.27;
  g.p.hit = true;
  g.p.aim = { x: 1, y: 0 };
  g.tick(FIXED_DT);
  assert.ok(g.mobs[0].hp < hpBefore - st.atk, "sw_afterimage deals bonus strike on precise hit");
});

test("Stage 4 Dragon Soul Tree: all 8 dragon talents (including Astral Descent capstone) genuinely alter combat", () => {
  const s = withTalents([
    ["dr_breath", 3],
    ["dr_reflow", 2],
    ["dr_resonance", 2],
    ["dr_enchant", 2],
    ["dr_starburst", 2],
    ["dr_extend", 2],
    ["dr_harmony", 2],
    ["dr_descent", 1],
  ]);
  const st = stats(s);
  assert.ok(st.cool < 5.0, "dr_breath lowers skill cooldown");
  assert.ok(st.energyGainMult > 1.2, "dr_breath increases energy gain");
  assert.ok(st.power > 1.15, "dr_resonance raises skill power");
  assert.ok(st.artCoolMult < 0.9, "dr_reflow lowers art cooldowns");
  assert.ok(st.talents.avatarExtendSec > 1.0, "dr_extend extends avatar duration");
  assert.ok(st.talents.harmonyDmgBonus > 0.2, "dr_harmony amplifies bursts");

  const fx = [];
  const g = new Game(s, (ev, ...args) => {
    if (ev === "fx") fx.push(args[0]);
  });
  g.spawn(0, g.p.x + 110, g.p.y);
  g.mobs[0].hp = 5000;
  g.mobs[0].speed = 0;
  g.mobs[0].cool = 99;
  g.p.energy = 30;

  // Cast guard -> dr_reflow refunds energy & dr_enchant empowers attacks for 6s
  g.command("guard");
  assert.ok(g.p.energy > 30, "dr_reflow refunds energy on art cast");
  assert.ok(g.p.enchantTimer > 5, "dr_enchant activates 6s dragon flame enchantment");

  // Sword hit during enchant ignites burn
  run(g, 0.25);
  run(g, 0.35, { attack: true });
  assert.ok(g.mobs[0].burnTimer > 0, "dr_enchant ignites enemy on sword hit");

  // Cast Starfall -> triggers dr_starburst AND deploys dr_descent Astral Descent domain!
  g.p.energy = 40;
  g.command("skill");
  run(g, 0.3);
  assert.ok(fx.includes("coreDestroy"), "dr_starburst triggers secondary explosion");
  assert.ok(fx.includes("astralDescent"), "dr_descent capstone deploys Astral Descent domain");
  assert.ok(g.domains.some((d) => d.kind === "astralDescent"));
});

test("Stage 4 Guard Tree: all 8 guard talents (including Immortal Dragon Heart capstone) genuinely protect", () => {
  const s = withTalents([
    ["gd_vitality", 3],
    ["gd_scale", 2],
    ["gd_shield", 2],
    ["gd_rebound", 2],
    ["gd_heal", 2],
    ["gd_assist", 2],
    ["gd_aegis", 2],
    ["gd_immortal", 1],
  ]);
  s.stage = 3; // fox active
  const st = stats(s);
  s.hp = st.max;
  assert.ok(st.max > 200, "gd_vitality & gd_scale raise max HP");
  assert.ok(st.damageReducePct > 0.1, "gd_scale grants damage reduction");
  assert.ok(st.healMult > 1.25, "gd_heal boosts healing");
  assert.ok(st.talents.petRateMult > 1.2, "gd_assist accelerates companion");

  const fx = [];
  const g = new Game(s, (ev, ...args) => {
    if (ev === "fx") fx.push(args[0]);
  });
  g.spawn(0, g.p.x + 120, g.p.y);
  g.mobs[0].hp = 3000;
  g.mobs[0].speed = 0;
  g.mobs[0].cool = 99;

  // gd_shield grants absorbShield & extended duration
  g.command("guard");
  assert.ok(g.p.absorbShield > 0, "gd_shield creates absorb shield");
  assert.ok(g.p.shield > 1.5, "gd_shield extends shield duration");

  // gd_rebound heals on parry
  s.hp = Math.round(st.max * 0.7);
  const hpBeforeParry = s.hp;
  g.hurt(40);
  assert.ok(s.hp > hpBeforeParry, "gd_rebound heals Lumi on successful parry");

  // gd_aegis triggers when dropping below 25% HP
  g.p.inv = 0;
  g.p.shield = 0;
  g.p.absorbShield = 0;
  s.hp = Math.round(st.max * 0.3);
  g.hurt(Math.round(st.max * 0.15));
  assert.ok(fx.includes("aegis"), "gd_aegis triggers below 25% HP");
  assert.ok(g.p.aegisBuff > 0, "gd_aegis applies damage reduction buff");

  // gd_immortal prevents lethal damage once, revives with 40% HP & shocks nearby enemies
  g.p.inv = 0;
  g.p.absorbShield = 0;
  const mobHpBefore = g.mobs[0].hp;
  g.hurt(99999);
  assert.equal(g.ko, false, "gd_immortal prevents death on lethal hit");
  assert.ok(s.hp >= Math.round(st.max * 0.4), "gd_immortal restores at least 40% HP");
  assert.ok(fx.includes("immortal"), "gd_immortal emits revival shockwave");
  assert.ok(g.mobs[0].hp < mobHpBefore, "gd_immortal damages nearby enemies");
  assert.ok(g.p.immortalCool > 80, "gd_immortal enters 90s cooldown");
});

test("Stage 4 Game talent wrappers conserve points across reset & preset switches", () => {
  assert.equal(TALENT_NODES.length, 24);
  const s = fresh();
  s.dragon.stage = 2;
  s.points = 10;
  const g = new Game(s);
  assert.equal(g.allocateTalent("sw_mastery").ok, true);
  assert.equal(g.allocateTalent("gd_vitality").ok, true);
  assert.equal(s.points, 8);
  assert.equal(g.switchTalentPreset(1).ok, true);
  assert.equal(s.points, 10);
  assert.equal(g.switchTalentPreset(0).ok, true);
  assert.equal(s.points, 8);
  assert.equal(g.resetTalents().ok, true);
  assert.equal(s.points, 10);
});

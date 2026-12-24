import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh, parseSave, needsMigration } from "../js/story.js";
import { awardLesson, passed } from "../js/trials.js";
import { tickWeapon } from "../js/resonance.js";
import {
  actionable,
  counterMark,
  AIR_DURATION,
  AIR_INTERVAL,
} from "../js/impact.js";
import { computeCounterWarp, computeHitStop } from "../js/combat.js";
import { planCombatAudio } from "../js/audio.js";
import { MultiTouchController } from "../js/input.js";
import { StageFX } from "../js/vfx.js";
import { prepareLumi, drawLumiCell } from "../js/rig.js";

const dt = 1 / 120;
function setup(id = "wind", weapon = "frost") {
  const hits = [],
    events = [];
  const g = new Game(fresh(), (event, k, m) => {
    if (event === "fx") events.push(k);
    if (event === "fx" && k === "hit") hits.push(m.source);
  });
  g.spar();
  g.arena.preview.vfxStyle = weapon;
  assert.equal(g.startLesson(id), true);
  const step = (n, attack = false, y = 0) => {
    for (let i = 0; i < n; i++) g.tick(dt, { attack, x: 0, y });
  };
  return { g, p: g.p, m: g.mobs[0], q: g.arena.lesson, step, hits, events };
}

test("归鞘 · 12 个走路格只绘角色，拔剑沿原握点显现，运行时无需创建路径或画布", () => {
  const empty = () => {};
  const draw = [],
    clips = [];
  let depth = 0;
  const ctx = new Proxy(
    {
      save() {
        depth++;
      },
      restore() {
        depth--;
      },
      drawImage(img) {
        draw.push(img);
      },
      clip(path) {
        if (path) clips.push(path);
      },
      createRadialGradient() {
        return { addColorStop: empty };
      },
      createLinearGradient() {
        return { addColorStop: empty };
      },
    },
    { get: (o, k) => o[k] ?? empty },
  );
  const oldPath = globalThis.Path2D,
    oldDoc = globalThis.document;
  try {
    globalThis.document = {
      createElement() {
        const canvas = {
          getContext() {
            ctx.canvas = canvas;
            return ctx;
          },
        };
        return canvas;
      },
    };
    globalThis.Path2D = class {
      constructor(path) {
        this.path = path;
      }
    };
    prepareLumi({});
    const atlas = { width: 1256, height: 1256 };
    globalThis.Path2D = class {
      constructor() {
        assert.fail("path in frame");
      }
    };
    globalThis.document.createElement = () => assert.fail("canvas in frame");
    for (let i = 0; i < 12; i++)
      for (const drawn of [0, 0.5, 1]) {
        draw.length = clips.length = 0;
        depth = 0;
        drawLumiCell(ctx, atlas, "lumi", i, false, "night", { drawn });
        assert.equal(depth, 0);
        assert.equal(
          draw.filter((tex) => tex !== atlas).length,
          drawn === 0 ? 0 : drawn === 1 ? 1 : 3, // one edge and two cached glints during the reveal
        );
        if (!drawn) assert.ok(clips.length >= 2);
      }
  } finally {
    globalThis.document = oldDoc;
    globalThis.Path2D = oldPath;
  }
});

test("脱战三秒后 0.22 秒隐剑，不清灵刃，靠近 0.15 秒内拔剑，闪避不等动画", () => {
  const { g, p, m } = setup("wind", "night");
  p.starSwords = 5;
  p.drawn = 1;
  p.peace = 0;
  m.x = p.x + 350;
  for (let i = 0; i < 359; i++) tickWeapon(g, dt);
  assert.equal(p.drawn, 1);
  for (let i = 0; i < 28; i++) tickWeapon(g, dt);
  assert.equal(p.drawn, 0);
  assert.equal(p.starSwords, 5);
  m.x = p.x + 110;
  for (let i = 0; i < 18; i++) tickWeapon(g, dt);
  assert.ok(p.drawn > 0.999);
  p.drawn = 0;
  g.command("dash", { x: 1, y: 0 });
  tickWeapon(g, dt);
  assert.equal(p.drawn, 1);
  assert.ok(p.dash > 0);
});

test("双指同时碰到剑钮不会触发追击，松手再按才发送下一次指令", () => {
  let n = 0;
  const c = new MultiTouchController({
      getSettings: () => ({}),
      onCommand: () => n++,
    }),
    btn = { id: "attack" };
  c.onButtonDown(btn, { pointerId: 2 });
  c.onButtonDown(btn, { pointerId: 3 });
  c.onButtonUp(btn, { pointerId: 3 });
  assert.equal(n, 1);
  assert.equal(c.holdingAttack, true);
  c.onButtonUp(btn, { pointerId: 2 });
  c.onButtonDown(btn, { pointerId: 4 });
  assert.equal(n, 2);
});

test("空追 · 最多加两斩，命中计一次，横移、无敌、滞空和评分有界", () => {
  const { g, p, q, step, hits, m } = setup();
  p.inv = 0; // Isolate pursuit from the one-second arena spawn immunity.
  step(40, true);
  assert.equal(actionable(g), m);
  g.command("attack");
  const y = p.y;
  step(14, false, 1);
  assert.ok(g.command("attack"));
  step(14, false, 1);
  assert.ok(g.command("attack"));
  for (let i = 0; i < 30; i++) assert.equal(g.command("attack"), false);
  assert.equal(p.inv, 0);
  assert.equal(p.total, AIR_DURATION + 2 * AIR_INTERVAL);
  step(70, false, 1);
  assert.ok(p.y > y + 10 && p.y < y + 28);
  assert.ok(p.airDive);
  assert.equal(hits.filter((k) => k === "aircut").length, 5);
  assert.equal(hits.filter((k) => k === "plunge").length, 1);
  assert.ok(m.rebound > 0);
  assert.equal(q.launches, 1);
  step(25);
  assert.equal(p.follow, null);
  assert.equal(p.airExtra, 0);
  assert.equal(p.airLift, 0);
  assert.ok(p.rating.points <= 124);
});

test("长按地面只连斩，空中按住提前落地，闪避取消追加斩和下劈", () => {
  const base = setup();
  base.step(155, true);
  assert.equal(base.q.launches, 0);
  assert.ok(!base.hits.includes("aircut"));
  for (const cancel of [false, true]) {
    const { g, p, step, hits } = setup();
    step(40, true);
    g.command("attack");
    step(15);
    g.command("attack");
    if (cancel) g.command("dash", { x: -1, y: 0 });
    step(48, !cancel);
    assert.equal(hits.includes("plunge"), !cancel);
    assert.equal(hits.filter((k) => k === "aircut").length, cancel ? 1 : 2);
    assert.equal(p.airLift, 0);
    step(110);
    assert.equal(hits.filter((k) => k === "plunge").length, cancel ? 0 : 1);
  }
});

test("瞬反 · 标记真实来敌，落点避开第三者，不穿墙，不锁已死亡目标", () => {
  const { g, p, m } = setup("mirror");
  const other = g.spawn(0, p.x - 40, p.y);
  g.command("dash", { x: 1, y: 0 });
  g.hurt(10, m);
  assert.equal(counterMark(g), m);
  const warp = computeCounterWarp(p, m, 2, () => true);
  assert.ok(warp.x > m.x);
  other.x = warp.x;
  other.y = warp.y;
  assert.notDeepEqual(
    computeCounterWarp(p, m, 2, () => true, g.mobs),
    warp,
  );
  assert.equal(
    computeCounterWarp(p, m, 2, (_, x) => x < p.x + 3),
    null,
  );
  m.hp = 0;
  assert.equal(counterMark(g), other);
  other.hp = 0;
  assert.equal(counterMark(g), null);
});
test("瞬反 · 闪避和龙影击退同点时沿当前方向穿身回斩，仍检查障碍", () => {
  for (const offset of [0, -0.6]) {
    const { g, p, m, step, hits, events } = setup("mirror");
    g.s.dragon.stage = 4;
    g.command("dash", { x: 1, y: 0 });
    g.hurt(1, m);
    step(25);
    m.x = p.x + offset;
    m.y = p.y;
    const pt = computeCounterWarp(p, m, 2, () => true);
    assert.ok(pt.x > m.x && pt.y === m.y);
    assert.equal(computeCounterWarp(p, m, 2, () => false), null);
    g.command("attack");
    step(24);
    assert.ok(events.includes("warp"));
    assert.ok(hits.includes("sword"));
  }
});

test("瞬反命中有独立顿帧、音色和有界紫色残影，精简档减少残影", () => {
  const meta = { source: "sword", counter: true, beat: 0 };
  assert.ok(computeHitStop(meta) > computeHitStop({ ...meta, counter: false }));
  const audio = planCombatAudio(
    "hit",
    { source: "sword", hitMeta: meta },
    10,
    true,
  );
  assert.ok(audio.layers.some((l) => l.cat === "fx_parry"));
  for (const lite of [true, false]) {
    const fx = new StageFX();
    fx.lite = lite;
    fx.particleScale = 1;
    fx.event({}, "warp", { x: 100, y: 80, face: 1 }, { x: 250, y: 80 });
    assert.equal(
      fx.items.filter((e) => e.kind === "ghost" && e.violet).length,
      lite ? 1 : 3,
    );
    assert.equal(fx.items.length + fx.free.length, 110);
  }
});
test("镜闪 · 只闪不反、挥空、普通格挡和被动命中均不计分", () => {
  const { g, p, m, q, step } = setup("mirror");
  g.command("dash", { x: 1, y: 0 });
  g.hurt(5, m);
  assert.ok(p.buff > 0);
  m.x += 430;
  step(22);
  g.command("attack");
  step(34);
  g.damage(m, 5, false, "starsword");
  assert.equal(q.counters, 0);
  p.inv = 0;
  p.shield = 0.5;
  g.hurt(12, m);
  assert.equal(q.parries, 0);
});
test("试炼失败与换课清场，试炼幻影不能击杀，不消耗冒险药水", () => {
  const { g, p, m, q, step } = setup("star", "night");
  assert.equal(g.startLesson("test"), false);
  g.damage(m, 1e8, true, "sword", 200, { beat: 1 });
  assert.equal(m.hp, m.max);
  assert.equal(m.liftV || 0, 0);
  assert.equal(m.launch, 0);
  g.s.hp = 1;
  assert.equal(g.command("heal"), false);
  assert.equal(g.s.potions, 3);
  q.timer = 0.01;
  step(3);
  assert.ok(g.arena.finished && !g.arena.won);
  assert.equal(awardLesson(fresh(), g.arena), false);
  g.restartArena();
  assert.equal(g.arena.lesson.timer, 90);
  assert.equal(g.p.style.id, "night");
  assert.notEqual(g.p, p);
  g.startLesson("mirror");
  assert.equal(g.arena.lesson.broken, false);
  g.setArenaMode("dummy");
  assert.equal(g.arena.lesson, undefined);
  assert.equal(g.mobs[0].type, 9);
  const s = fresh();
  const world = new Game(s);
  assert.equal(world.startLesson("star"), false);
  assert.equal(s.zone, 0);
});

function play(id, weapon) {
  const { g, p, q, m, step } = setup(id, weapon);
  for (let i = 0; i < 4000 && !g.arena.finished; i++) {
    let held = false;
    if (id === "wind") {
      held = !p.follow;
      if (actionable(g)) g.command("attack");
    } else if (id === "mirror") {
      if (m.wind > 0 && m.wind < 0.09 && !p.dash) {
        if (q.counters < 3)
          g.command("dash", { x: Math.sign(m.x - p.x), y: 0 });
        else if (!p.shield) g.command("guard");
      }
      if (p.buff && !p.dash && !p.attack) g.command("attack");
    } else {
      if (m.wind > 0 && m.wind < 0.14 && !p.shield && !p.cooldowns.guard)
        g.command("guard");
      if (m.broken > 0 && !p.hit && !p.follow) g.command("execute");
      held = !p.follow && !m.wind && !m.broken && !p.shield;
    }
    step(1, held);
  }
  assert.equal(g.arena.won, true, JSON.stringify(q));
  assert.ok(passed(q));
  return g.arena;
}
test("三课实战通关 · 首通奖励独立、重复通关不叠发、存档槽互不影响", () => {
  const s = fresh(),
    other = fresh();
  for (const id of ["wind", "mirror", "star"]) {
    const a = play(id, "frost");
    assert.equal(awardLesson(s, a), true);
    assert.equal(awardLesson(s, a), false);
    assert.equal(awardLesson(s, { ...a, claimed: false }), false);
  }
  assert.equal(s.coins, 260);
  assert.equal(s.ore, 6);
  assert.equal(other.coins, 80);
  const saved = parseSave(JSON.stringify(s));
  assert.deepEqual(saved.swordTrials, { wind: true, mirror: true, star: true });
  assert.equal(awardLesson(saved, play("wind", "night")), false);
  assert.equal(awardLesson(other, play("wind", "bell")), true);
});
test("断星 · 破韧或仅到 S 不结算，四种武器均能用正常输入通关", () => {
  assert.ok(
    !passed({ id: "star", broken: true, grade: true, executed: false }),
  );
  assert.ok(
    !passed({ id: "star", broken: true, executed: true, grade: false }),
  );
  for (const w of ["flame", "night", "bell", "frost"]) play("star", w);
});
test("旧进度升级 · 缺失或畸形试炼字段安全补全，无权发放奖励", () => {
  const s = fresh();
  s.coins = 1728;
  s.ore = 32;
  delete s.swordTrials;
  const raw = JSON.stringify(s);
  assert.ok(needsMigration(raw));
  const restored = parseSave(raw);
  assert.deepEqual(restored.swordTrials, fresh().swordTrials);
  assert.equal(restored.coins, s.coins);
  assert.equal(restored.ore, 32);
  assert.ok(!needsMigration(JSON.stringify(restored)));
  s.swordTrials = { wind: 1, mirror: true, star: "true", extraneous: true };
  assert.deepEqual(parseSave(JSON.stringify(s)).swordTrials, {
    wind: false,
    mirror: true,
    star: false,
  });
});

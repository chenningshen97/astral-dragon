import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { dist, walk } from "../js/world.js";
import { nianDanger } from "../js/nianBattle.js";
import { drawNianBattle } from "../js/nianBattleArt.js";

const dt = 1 / 120;

function start(hard = false, level = 1) {
  const s = fresh(), events = [];
  s.level = level;
  if (level > 1) s.stage = 10;
  const g = new Game(s, (...args) => events.push(args));
  const n = g.startNian(hard);
  return { s, events, g, n, b: n.boss, p: g.p };
}

function until(g, condition, seconds = 5) {
  for (let i = 0; i < seconds * 120 && !condition(); i++) g.tick(dt);
  assert.ok(condition(), "Timeout in " + g.nian.action);
}

test("年兽广场使用独立战斗状态，禁用药水，倒地不回城、不结算主线", () => {
  const { g, n, b, events, s } = start(true, 20);
  assert.deepEqual(g.mobs, [b]);
  assert.equal(g.inCombat(), true);
  assert.equal(g.arena, null);
  assert.equal(g.objects.length, 0);
  assert.equal(s.zone, 2);
  assert.equal(g.p.energy, 100);
  const { clock, stage, coins, xp } = s;
  s.hp--;
  assert.equal(g.command("heal"), false);
  until(g, () => n.finished, 35);
  assert.equal(s.hp, 0);
  assert.equal(g.ko, false);
  assert.equal(g.inCombat(), false);
  const elapsed = n.elapsed;
  g.tick(dt);
  g.hurt(1e8, b);
  g.damage(b, 1e8, true, "nova");
  assert.deepEqual(events.filter(([name]) => name === "nianEnd"), [
    ["nianEnd", { won: false, hard: true, elapsed, breaks: 0 }],
  ]);
  assert.ok(!events.some(([id]) => ["panel", "save", "talk"].includes(id)));
  assert.deepEqual([s.clock, s.stage, s.coins, s.xp], [clock, stage, coins, xp]);
  const again = g.startNian();
  assert.ok(!again.finished && again.boss.hp < b.max && s.hp > 0);
  assert.equal(again.elapsed, 0);
  assert.equal(again.breaks, 0);
  g.load(0);
  assert.equal(g.nian, null);
});

test("金色爆竹引导瞄准，锁定后允许横移，撞击只判一次，并可用 Y 追击", () => {
  const { g, n, b, p, s } = start();
  const hp = s.hp;
  assert.equal(n.action, "aim");
  assert.ok(walk(2, n.pole.x, n.pole.y));
  p.x = n.pole.x;
  p.y = n.pole.y;
  p.energy = 0;
  until(g, () => n.action === "lock");
  assert.ok(n.aligned);
  const { dx, dy } = n;
  p.x -= dy * 85;
  p.y += dx * 85;
  until(g, () => n.breaks === 1);
  assert.deepEqual([n.dx, n.dy, n.action], [dx, dy, "open"]);
  assert.ok(b.stun > 1.8 && b.broken > 1.8);
  assert.equal(s.hp, hp);
  assert.equal(p.energy, 20);
  const before = b.hp;
  assert.ok(before < b.max);
  assert.equal(g.command("execute"), true);
  assert.equal(p.follow, "execute");
  until(g, () => b.hp < before);
  assert.equal(n.breaks, 1);
});

test("大伤害不跳阶段，二阶段金轮内圈安全，三阶段梅花落点固定，胜利只结算一次", () => {
  const { g, n, p, b, events } = start();
  const hit = () => g.damage(b, 1e8, false, "nova");
  hit();
  assert.equal(n.phase, 2);
  assert.equal(n.action, "roar");
  hit();
  assert.equal(b.hp, Math.floor(b.max * 0.68));
  until(g, () => n.action === "ring");
  assert.ok(!nianDanger(n, b));
  assert.ok(nianDanger(n, { x: n.x + n.inner + 1, y: n.y }));
  assert.ok(!nianDanger(n, { x: n.x + n.r + 1, y: n.y }));
  hit();
  assert.equal(n.phase, 3);
  assert.equal(b.hp, Math.floor(b.max * 0.34));
  until(g, () => n.action === "bloom");
  assert.equal(n.petals.length, 6);
  assert.ok(n.petals.every(point => nianDanger(n, point)));
  assert.ok(nianDanger(n, p));
  p.x -= 300;
  g.tick(dt);
  assert.ok(!nianDanger(n, p));
  hit();
  assert.ok(n.finished && n.won);
  hit();
  g.tick(dt);
  assert.deepEqual(events.filter(([id]) => id === "nianEnd"), [
    ["nianEnd", { won: true, hard: false, elapsed: n.elapsed, breaks: 0 }],
  ]);
  assert.equal(g.s.stage, 0);
});

test("横扫和回身踏春只伤害预警范围内目标", () => {
  const n = { action: "claw", x: 0, y: 0, angle: -Math.PI, r: 210, arc: 1.2, inner: 0 };
  assert.ok(nianDanger(n, { x: -100, y: 10 }));
  assert.ok(!nianDanger(n, { x: 100, y: 10 }));
  assert.ok(!nianDanger(n, { x: -211, y: 0 }));
  n.action = "stomp";
  assert.ok(nianDanger(n, { x: 100, y: 10 }));
  assert.ok(!nianDanger(n, { x: 100, y: 200 }));
});

// Use ordinary movement and live combat actions, no direct damage or teleport.
function play(hard, strategy) {
  const { g, n, p, b } = start(hard);
  for (let i = 0; i < 120 * 90 && !n.finished; i++) {
    let target = b;
    if (strategy && n.action === "aim") target = n.pole;
    else if (strategy && (n.action === "lock" || n.action === "dash")) {
      target = { x: n.pole.x - n.dy * 87, y: n.pole.y + n.dx * 87 };
      if (!walk(2, target.x, target.y)) {
        target = { x: n.pole.x + n.dy * 87, y: n.pole.y - n.dx * 87 };
      }
    } else if (strategy && b.broken > 0 && dist(p, b) < 145) g.command("execute");
    else if (strategy && hard && ["claw", "bloom", "stomp"].includes(n.action) && n.progress > 0.8) {
      g.command("guard");
    }
    const move = dist(p, target) > (target === b ? 116 : 13);
    g.tick(dt, move ? { x: target.x - p.x, y: target.y - p.y } : { attack: target === b });
    assert.ok(walk(2, p.x, p.y) && walk(2, b.x, b.y));
  }
  assert.ok(n.finished);
  return n;
}

test("新手可引爆竹破势通关，高难站撸会败、精准星反可胜", t => {
  let seed = 43;
  t.mock.method(Math, "random", () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296));
  const normal = play(false, true);
  assert.ok(normal.won && normal.breaks > 0);
  assert.equal(play(true, false).won, false);
  const hard = play(true, true);
  assert.ok(hard.won && hard.breaks > 0 && hard.elapsed > normal.elapsed);
});

test("高低画质和减弱特效共用世界坐标，所有画布变换成对还原", () => {
  const { g, n, b } = start();
  let depth = 0;
  const c = new Proxy({
    save() { depth++; },
    restore() { depth--; },
  }, {
    get(o, key) {
      if (key in o) return o[key];
      assert.ok(!key.includes("Gradient"));
      return (...args) => {
        for (const value of args) if (typeof value === "number") assert.ok(Number.isFinite(value), key);
      };
    },
  });
  for (let i = 0; i < 120 * 12; i++) {
    if (i === 3 * 120 || i === 6 * 120) g.damage(b, 1e8, false, "nova");
    if (i % 8 === 0) {
      drawNianBattle(c, g);
      drawNianBattle(c, g, true, true);
      assert.equal(depth, 0, n.action);
    }
    g.tick(dt);
  }
});
test("主线恰在王庭时不叠加星龙，迎向冲锋的完美闪避获得原战斗反击机会", () => {
  const s = fresh();
  s.stage = 8;
  s.zone = 2;
  const g = new Game(s);
  const n = g.startNian();
  const hp = s.hp;
  assert.deepEqual(g.mobs, [n.boss]);
  assert.equal(g.bossReport, null);
  until(g, () => n.action === "dash" && dist(n.boss, g.p) < 85);
  g.command("dash", { x: 0, y: -1 });
  until(g, () => n.action === "rest");
  assert.ok(n.collided && g.p.buff > 0);
  assert.equal(n.breaks, 0);
  assert.equal(s.hp, hp);
  assert.equal(s.stage, 8);
  assert.equal(g.change(0), false);
  assert.equal(g.guide("main"), false);
  assert.equal(s.zone, 2);
});

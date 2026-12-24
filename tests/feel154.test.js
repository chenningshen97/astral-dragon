import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { computeLungeStep, strikes } from "../js/combat.js";
import { actionable, breakForce } from "../js/impact.js";
import { bakeHeldBlades, drawHeldBlade, bladePose } from "../js/heldBlade.js";
import { StageFX, bakeEffects } from "../js/vfx.js";
import { translateImpact } from "../js/view.js";
import { planCombatAudio } from "../js/audio.js";
import { FramePacer, FIXED_DT as dt } from "../js/perf.js";
import { walk } from "../js/world.js";

function fight(id = "frost", type = 0, gap = 85) {
  const fx = new StageFX();
  const view = { freeze: 0 };
  const events = [],
    hits = [];
  const game = new Game(fresh(), (ev, ...args) => {
    if (ev !== "fx") return;
    const [kind, o] = args;
    events.push(kind);
    if (kind === "hit") hits.push({ ...o.hitMeta });
    fx.event(view, ...args);
  });
  game.spar();
  game.arena.preview = { vfxStyle: id, rarity: 5 };
  game.onWeaponChange();
  game.mobs.length = 0;
  const p = game.p,
    m = game.spawn(type, p.x + gap, p.y);
  m.hp = m.max = 20000;
  m.cool = 999;
  m.speed = 0;
  p.inv = 0;
  const run = (n, input = {}) => {
    for (let i = 0; i < n; i++) game.tick(dt, input);
  };
  return { game, p, m, run, fx, view, events, hits };
}

test("短步与甜区连续衔接，边缘追身有上限，反向与墙边不回吸", () => {
  const p = { x: 760, y: 560, zone: 0 },
    s = strikes[0];
  const target = { x: 780, y: p.y, size: 88, hp: 10 };
  const sweet = 88 * 0.34 + 46;
  assert.equal(computeLungeStep(p, target, s), s.step * 0.15);
  target.x = p.x + sweet + 0.001;
  assert.ok(Math.abs(computeLungeStep(p, target, s) - s.step * 0.15) < 0.001);
  target.x = p.x + sweet + 56;
  const lunge = computeLungeStep(p, target, s);
  assert.ok(lunge > s.step && Math.abs(lunge - 56) < 1);
  assert.equal(computeLungeStep(p, target, s, 0, { x: -1, y: 0 }), 0);
  target.x = p.x + s.reach + 65;
  assert.equal(computeLungeStep(p, target, s), s.step * 1.45);
  target.x++;
  assert.ok(computeLungeStep(p, target, s) < s.step);
  let x = 760;
  while (x < 1600 && walk(0, x, 560)) x++;
  assert.ok(walk(0, x - 25, 560) && !walk(0, x, 560));
  assert.equal(computeLungeStep({ ...p, x: x - 25 }, { ...target, x }, s), 0);
});

test("一至四刀闪避续段，收尾抢按可冲刺斩，起手抢按无额外位移", () => {
  for (let k = 0; k < 4; k++) {
    const { game, p, run, events } = fight();
    p.chain = k ? 0.3 : 0;
    p.combo = k - 1;
    game.swing();
    run(16);
    assert.equal(p.hit, false);
    game.command("dash", { x: -1, y: 0 });
    assert.equal(p.dodgeCombo, k);
    assert.equal(p.dodgeComboTimer, 0.45);
    run(15);
    game.command("attack", { x: -1, y: 0 });
    run(6);
    assert.equal(p.combo, k + 1);
    assert.equal(p.dodgeCombo, -1);
    assert.equal(p.step, strikes[k + 1].step * 0.22 + 38);
    assert.equal(events.filter((e) => e === "dashSlash").length, 1);
    const start = p.x;
    run(24);
    assert.ok(p.x < start - 25 && walk(game.s.zone, p.x, p.y));
  }
  const { game, run, events } = fight();
  game.command("dash");
  run(9);
  game.command("attack");
  run(14);
  assert.ok(!events.includes("dashSlash"));
});

test("冲刺斩与续段计时独立，切武器或释放护盾清空保留", () => {
  for (const mode of ["late", "post", "expired", "swap", "guard"]) {
    const { game, p, run, events } = fight();
    game.swing();
    run(10);
    game.command("dash", { x: -1, y: 0 });
    run(mode === "expired" ? 55 : mode === "late" ? 42 : 24);
    if (mode === "swap") {
      game.arena.preview = { vfxStyle: "bell", rarity: 5 };
      game.onWeaponChange();
    }
    if (mode === "guard") {
      game.command("guard");
      run(20);
    }
    game.command("attack");
    run(2);
    assert.equal(p.combo, mode === "post" || mode === "late" ? 1 : 0, mode);
    assert.equal(events.includes("dashSlash"), mode === "post", mode);
  }
});

test("完美闪避清空普通追击，瞬反优先且不叠加冲刺斩", () => {
  const { game, p, run, events, hits } = fight();
  game.swing();
  run(10);
  game.command("dash", { x: -1, y: 0 });
  run(2);
  game.hurt(5);
  run(20);
  assert.ok(p.buff > 0);
  assert.equal(p.dodgeComboTimer, 0);
  game.command("attack");
  run(10);
  assert.ok(events.includes("warp") && !events.includes("dashSlash"));
  assert.equal(hits.at(-1).counter, true);
});

test("同一个精准窗口触发护手星闪、破韧加成与命中切线", () => {
  const { game, p, m, run, hits, fx } = fight("frost", 2);
  game.command("attack");
  run(17);
  assert.ok(p.preciseReady && p.preciseFlash > 0);
  const before = m.poise;
  game.command("attack");
  run(22);
  const h = hits.at(-1);
  assert.equal(h.precise, true);
  assert.equal(h.beat, 1);
  assert.equal(
    before - m.poise,
    breakForce("sword", { ...h, precise: false }) * 1.25,
  );
  assert.ok(fx.items.some((e) => e.kind === "precision"));
});

function parry(id) {
  const a = fight(id);
  a.p.dashCharges = 0;
  a.p.cool = a.p.dashRecharge = 0.8;
  a.game.command("guard");
  a.run(3);
  a.game.hurt(26);
  assert.ok(a.events.includes("parry"));
  return a;
}

test("四武器完美星反分别叠霜、重置闪避、加速一次蓄力、补足三剑", () => {
  const frost = parry("frost");
  assert.equal(frost.m.frostStacks, 2);
  const { p } = parry("bell");
  assert.ok(
    p.bellDance > 0 &&
      p.cool === 0 &&
      p.dashRecharge === 0 &&
      p.dashCharges === 1,
  );
  const flame = parry("flame");
  flame.run(20);
  assert.ok(flame.game.command("chargeStart"));
  flame.run(92);
  assert.equal(flame.p.chargeTier, 3);
  flame.game.command("chargeCancel");
  flame.game.command("chargeStart");
  flame.run(92);
  assert.equal(flame.p.chargeTier, 2);
  const night = parry("night");
  assert.equal(night.p.starSwords, 2);
  night.run(1);
  assert.equal(night.p.starSwords, 3);
  night.run(5);
  assert.equal(night.p.starSwords, 3);
  const capped = fight("night");
  capped.p.starSwords = 5;
  capped.game.command("guard");
  capped.game.hurt(10);
  capped.run(2);
  assert.equal(capped.p.starSwords, 6);
  const swap = parry("night");
  swap.game.arena.preview = { vfxStyle: "bell", rarity: 3 };
  swap.run(1);
  assert.equal(swap.p.starSwords, 0);
});

test("挑空后额外 120ms 内可追击、可轻调落点，长按保留第三刀", () => {
  const { game, p, m, run, hits, fx } = fight();
  run(40, { attack: true });
  run(42);
  assert.ok(m.launch > 0 && m.launch < 0.12);
  assert.equal(actionable(game), m);
  game.command("attack");
  const y = p.y;
  run(72, { y: 1 });
  assert.deepEqual(
    hits.slice(-4).map((h) => h.source),
    ["aircut", "aircut", "aircut", "plunge"],
  );
  assert.ok(p.y > y + 10 && p.y < y + 28 && walk(game.s.zone, p.x, p.y));
  assert.ok(hits.at(-1).height >= 63);
  assert.ok(fx.items.some((e) => e.kind === "ring" && e.r > 102));
  const hold = fight();
  hold.run(74, { attack: true });
  assert.equal(hold.hits[2].beat, 2);
  assert.equal(hold.p.follow, null);
});

function mockCanvas() {
  const cv = { width: 1, height: 1 },
    images = [];
  const c = new Proxy(
    {
      canvas: cv,
      globalAlpha: 1,
      images,
      createLinearGradient() {
        return { addColorStop() {} };
      },
      drawImage(img) {
        assert.ok(img?.width > 0 && img.height > 0);
        images.push(img);
      },
    },
    {
      get(o, k) {
        return k in o ? o[k] : () => {};
      },
    },
  );
  cv.getContext = () => c;
  return c;
}

test("四把实体刃预烘焙复用，所有标定帧和充能效果均有有效贴图", () => {
  const c = mockCanvas();
  const oldDoc = globalThis.document,
    oldPath = globalThis.Path2D;
  try {
    let count = 0;
    globalThis.document = {
      createElement() {
        count++;
        return mockCanvas().canvas;
      },
    };
    globalThis.Path2D = class {};
    drawHeldBlade(c, "lumi", 0);
    assert.equal(c.images.length, 0);
    bakeHeldBlades();
    bakeEffects();
    const total = count;
    bakeHeldBlades();
    bakeEffects();
    const ids = ["frost", "bell", "flame", "night"],
      distinct = new Set();
    for (const id of ids) {
      const style = { id };
      drawHeldBlade(c, "combat", 0, style);
      distinct.add(c.images.at(-1));
      for (const sheet of ["lumi", "combat", "follow"])
        for (let i = 0; i < 16; i++) {
          const n = c.images.length;
          drawHeldBlade(c, sheet, i, style, {
            preciseFlash: 0.08,
            charging: true,
            chargeTier: 3,
            starAngle: 1,
            starSwords: 6,
            bellDance: 1,
          });
          assert.equal(
            c.images.length - n,
            !bladePose(sheet, i) ? 0 : id === "frost" ? 2 : 3,
          );
        }
    }
    assert.equal(distinct.size, 4);
    assert.equal(total, count);
  } finally {
    globalThis.document = oldDoc;
    globalThis.Path2D = oldPath;
  }
});

test("处决持续 0.42s，切线在 220ms 后原位复用为一次伤害数字并迸发星晶", () => {
  const { game, p, m, run, fx } = fight("night", 2);
  m.poise = 1;
  game.damage(m, 2, false, "sword");
  game.command("execute");
  assert.equal(p.attack, 0.42);
  run(16);
  const line = fx.items.find((e) => e.kind === "iaido");
  assert.equal(line.life, 0.22);
  const dmg = line.d;
  const v = { c: mockCanvas() };
  const show = (t) => fx.paint(v, {}, t * 0.15, game, true, t);
  show(0.219);
  assert.equal(line.kind, "iaido");
  const cursor = fx.cursor;
  show(0.002);
  assert.equal(line.kind, "number");
  assert.equal(line.d, dmg);
  assert.ok(fx.cursor > cursor);
  const released = fx.cursor;
  show(0.016);
  assert.equal(fx.cursor, released);
  assert.equal(fx.items.length + fx.free.length, 110);
});

test("重击局部微颤不写回坐标，首领幅度减半，顿帧中粒子和刀光保留 15% 流速", () => {
  const { fx, view, m, game } = fight();
  const x = m.x,
    y = m.y;
  game.damage(m, 10, true, "sword", 0, { beat: 4, finisher: true });
  assert.equal(m.hitJitter, 0.074);
  assert.equal(view.freeze, 0.074);
  const offsets = [];
  const c = { translate: (x, y) => offsets.push(Math.hypot(x, y)) };
  translateImpact(c, m, false, false);
  translateImpact(c, m, true, false);
  translateImpact(c, m, false, true);
  assert.equal(offsets.length, 2);
  assert.ok(offsets[0] > 0 && offsets[0] <= 4);
  assert.equal(offsets[1], offsets[0] * 0.5);
  assert.equal(m.x, x);
  assert.equal(m.y, y);
  const e = fx.add("slash", x, y, 0.3);
  const spark = fx.pool[0];
  const old = spark.left;
  const elapsed = fx.bladeDelta(dt, dt);
  fx.paint({ c: mockCanvas() }, {}, elapsed, game, true, dt);
  assert.ok(
    Math.abs(0.3 - e.left - dt * 0.15) < 1e-8 &&
      Math.abs(old - spark.left - dt * 0.15) < 1e-8,
  );
  assert.ok(Math.abs(fx.bladeDelta(0.03, 0.02) - 0.013) < 1e-8);
});

test("星反闪帧只在局部显示最多两帧，减弱特效下不闪不抖", () => {
  for (const lite of [false, true]) {
    const { game, p, m, fx } = fight("bell");
    fx.lite = lite;
    game.command("guard");
    game.hurt(10);
    assert.equal(fx.parryLeft, lite ? 0 : 0.024);
    assert.equal(m.hitJitter, lite ? 0 : 0.076);
    const c = mockCanvas();
    fx.parryFlash(c, dt, false);
    const n = c.images.length;
    assert.equal(n > 0, !lite);
    fx.parryFlash(c, dt, false);
    fx.parryFlash(c, dt, false);
    assert.equal(c.images.length, n * 2);
    assert.equal(fx.parryLeft, 0);
  }
});

test("挥空音高逐刀上升、第五刀下压，精准钢鸣只在命中时播放", () => {
  const pitch = strikes.map(
    (_, combo) => planCombatAudio("cut", { combo }).layers[0].pitchScale,
  );
  assert.deepEqual(pitch, [0.96, 1, 1.04, 1.08, 0.91]);
  const steel = (precise) =>
    planCombatAudio("hit", {
      source: "sword",
      hitMeta: { precise },
    }).layers.find((l) => l.cat === "fx_sheathe");
  assert.ok(
    !steel(false) &&
      steel(true).duration <= 0.1 &&
      steel(true).pitchScale > 1.2,
  );
  assert.equal(planCombatAudio("dashSlash", {}).layers[0].cat, "whoosh_light");
});

test("破韧通过实际混音通道压低背景音乐，保持 150ms 后恢复", async () => {
  const names = ["document", "window", "fetch", "AudioContext"];
  const old = names.map((n) => globalThis[n]);
  const ramps = [];
  try {
    globalThis.document = { hidden: false };
    globalThis.fetch = async () => ({ ok: false, status: 404 });
    globalThis.AudioContext = class {
      currentTime = 1;
      createGain() {
        return {
          connect() {},
          gain: {
            cancelScheduledValues() {},
            setValueAtTime(v, t) {
              ramps.push(["set", v, t]);
            },
            linearRampToValueAtTime(v, t) {
              ramps.push(["down", v, t]);
            },
            exponentialRampToValueAtTime(v, t) {
              ramps.push(["up", v, t]);
            },
          },
        };
      }
      createDynamicsCompressor() {
        return {
          connect() {},
          threshold: {},
          ratio: {},
          knee: {},
          attack: {},
          release: {},
        };
      }
    };
    globalThis.window = { AudioContext };
    const audio = await import("../js/audio.js?duck154");
    audio.awaken();
    audio.fxAudio("rupture", { x: 0 });
    assert.equal(ramps[1][0], "down");
    assert.ok(ramps[1][1] < 0.5);
    assert.ok(Math.abs(ramps[2][2] - ramps[1][2] - 0.15) < 1e-8);
    assert.equal(ramps[3][1], 1);
  } finally {
    names.forEach((name, i) => {
      globalThis[name] = old[i];
    });
  }
});

test("30 / 60 / 90 / 120 Hz 实际连斩与命中顿帧按 120 Hz 同步结算", () => {
  function simulate(hz) {
    const { game, p, m, fx, view, hits } = fight("flame");
    const pacer = new FramePacer(String(hz));
    pacer.resetClock(0);
    let ticks = 0;
    for (let frame = 1; frame <= hz * 3; frame++) {
      const info = pacer.advance(
        (frame * 1000) / hz,
        true,
        false,
        view.freeze,
        1,
      );
      if (!info.shouldDraw) continue;
      view.freeze = Math.max(0, view.freeze - info.dtSec);
      for (let i = 0; i < info.steps; i++) {
        game.tick(dt, { attack: true });
        ticks++;
        if (view.freeze > 0) pacer.absorbStop(info, i + 1, view, 1);
      }
      fx.update(info.dtSec);
    }
    assert.ok(ticks < 360 && hits.some((h) => h.finisher));
    return [
      ticks,
      p.x,
      p.combo,
      p.attack,
      m.hp,
      m.x,
      hits.map((h) => h.source),
    ];
  }
  const baseline = simulate(120);
  for (const hz of [30, 60, 90])
    assert.deepEqual(simulate(hz), baseline, String(hz));
});

test("续段和冲刺斩按输入时刻判断，接受最后一个有效逻辑步的按键", () => {
  for (const elapsed of [36, 37, 53, 54]) {
    const { game, p, run, events } = fight();
    game.swing();
    run(12);
    game.command("dash", { x: -1, y: 0 });
    run(elapsed);
    game.command("attack");
    run(1);
    assert.equal(events.includes("dashSlash"), elapsed === 36);
    assert.equal(p.combo, elapsed < 54 ? 1 : 0);
  }
});

test("星反不越界叠霜，速蓄计时过期，格挡过晚不给奖励", () => {
  const { game, p, run, m } = fight();
  const far = game.spawn(0, p.x + 225, p.y);
  game.command("guard");
  game.hurt(6);
  assert.equal(m.frostStacks, 2);
  assert.equal(far.frostStacks, 0);
  const charge = parry("flame");
  charge.run(365);
  charge.game.command("chargeStart");
  charge.run(92);
  assert.equal(charge.p.chargeTier, 2);
  const late = fight("night");
  late.game.command("guard");
  late.run(27);
  late.game.hurt(8);
  late.run(1);
  assert.ok(!late.events.includes("parry"));
  assert.equal(late.p.starSwords, 0);
});

import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { attackFrame, strikes } from "../js/combat.js";
import test from "node:test";
import assert from "node:assert/strict";

const run = (g, t, input = {}) => {
  for (let i = 0; i < Math.round(t * 120); i++) g.tick(1 / 120, input);
};

function duel(distance = 44) {
  const g = new Game(fresh());
  g.spawn(2, g.p.x + distance, g.p.y);
  Object.assign(g.mobs[0], { hp: 2000, speed: 0, cool: 50 });
  return g;
}

test("close combo holds spacing through five hits; pursuit closes gaps", () => {
  assert.equal(strikes.length, 5);
  const g = duel(),
    p = g.p;
  for (let i = 0; i < 180; i++) {
    g.tick(1 / 120, { attack: true });
    assert.ok(g.mobs[0].x - p.x >= 43.99);
  }
  assert.equal(p.comboHits, 5);
  const far = duel(185);
  run(far, 0.22, { attack: true });
  assert.equal(far.p.comboHits, 1);
});

test("a buffered tap chains, hitting the recovery window rewards timing", () => {
  const normal = duel(),
    timed = duel();
  run(normal, 0.48, { attack: true });
  timed.command("attack");
  run(timed, 0.16);
  timed.command("attack");
  run(timed, 0.32);
  assert.equal(timed.p.comboHits, 2);
  assert.ok(timed.mobs[0].hp < normal.mobs[0].hp);
});

test("a dodge can cancel windup; no sliding or phantom damage after release", () => {
  const g = duel(),
    p = g.p;
  g.command("attack");
  run(g, 0.016);
  g.command("dash", { x: -1, y: 0 });
  assert.equal(attackFrame(p), 12);
  run(g, 0.2);
  const x = p.x;
  run(g, 0.21);
  assert.equal(p.x, x);
  assert.equal(g.mobs[0].hp, 2000);
});

test("full meter overrides cooldown once, burst lands after its cue", () => {
  const g = duel();
  g.p.energy = 100;
  g.p.skill = 3;
  g.command("skill");
  run(g, 0.41);
  assert.equal(g.p.energy, 0);
  assert.equal(g.mobs[0].hp, 2000);
  run(g, 0.25);
  assert.ok(g.mobs[0].hp < 1900);
  const hp = g.mobs[0].hp;
  g.command("skill");
  run(g, 0.8);
  assert.equal(g.mobs[0].hp, hp);
});

test("perfect dodge gives energy once and a missed counter keeps its buff", () => {
  const g = new Game(fresh());
  g.command("dash");
  g.hurt(5);
  g.hurt(5);
  assert.equal(g.p.energy, 32);
  run(g, 0.6, { attack: true });
  assert.ok(g.p.buff > 0);
});

test("arena has three waves and one result without adding story kills", () => {
  let panels = 0;
  const g = new Game(fresh(), (e) => {
    if (e === "panel") panels++;
  });
  g.spar();
  for (let i = 0; i < 3; i++) {
    assert.equal(g.arena.wave, i + 1);
    for (const m of g.mobs) g.damage(m, m.hp);
    run(g, 1.3);
  }
  assert.equal(g.s.kills, 0);
  assert.equal(g.s.stage, 0);
  assert.equal(g.arena.count, 8);
  assert.equal(g.arena.won, true);
  assert.equal(panels, 1);
});

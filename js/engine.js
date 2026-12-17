import {
  strikes,
  waves,
  initFighter,
  selectTarget,
  markHit,
} from "./combat.js";
import { stats, gain, improve, scenes } from "./story.js";
import {
  walk,
  route,
  dist,
  toward,
  move,
  spawns,
  places,
  unit,
  pos,
} from "./world.js";
export const nearest = (a, arr) =>
  arr.reduce((b, o) => (!b || dist(a, o) < dist(a, b) ? o : b), null);
const mobDefs = [
  [58, 89, 9, 72],
  [80, 130, 12, 88],
  [136, 76, 18, 90],
  [1200, 94, 24, 178],
];
export class Game {
  constructor(s, emit = () => {}) {
    this.s = s;
    this.emit = emit;
    this.time = 0;
    this.load(s.zone);
  }
  load(zone, from) {
    const s = this.s;
    s.zone = zone;
    const spawn =
      from === 1 && zone === 0
        ? pos(1240, 474)
        : from === 2 && zone === 1
          ? pos(790, 385)
          : spawns[zone];
    this.p = {
      ...spawn,
      vx: 0,
      vy: 0,
      face: 1,
      dir: pos(0, 1),
      travel: 0,
      run: false,
      combo: 0,
      chain: 0,
      attack: 0,
      dash: 0,
      skill: 0,
      cool: 0,
      inv: 0,
      flash: 0,
      buff: 0,
    };
    initFighter(this.p);
    this.arena = null;
    this.pet = { x: spawn.x - 65, y: spawn.y + 20, cool: 0 };
    this.mobs = [];
    this.shots = [];
    this.queue = [];
    this.path = [];
    this.target = null;
    this.buf = 0;
    this.seq = 0;
    this.trial = false;
    this.ko = false;
    this.refresh();
    if (zone === 1)
      for (const [type, x, y] of [
        [0, 478, 540],
        [1, 685, 697],
        [0, 826, 444],
        [2, 1100, 572],
        [1, 586, 352],
        [0, 1020, 380],
      ])
        this.spawn(type, x, y);
    if (zone === 2 && s.stage === 8) this.spawn(3, 754, 504);
    if (zone === 2 && this.mobs[0]) this.mobs[0].cool = 1.8;
    this.emit("zone", zone);
  }
  spawn(type, x, y) {
    const [hp, speed, dmg, size] = mobDefs[type],
      k = type === 3 && this.trial ? 1.45 + this.s.trial * 0.48 : 1;
    this.mobs.push({
      x,
      y,
      type,
      size,
      home: pos(x, y),
      hp: hp * k,
      max: hp * k,
      speed,
      dmg: Math.round(dmg * Math.sqrt(k)),
      sprite: type + 3,
      face: 1,
      cool: 0.65,
      wind: 0,
      flash: 0,
      cycle: 0,
      stun: 0,
      rush: 0,
    });
  }
  spar() {
    const s = this.s;
    this.load(2);
    this.arena = {
      wave: 0,
      count: 0,
      elapsed: 0,
      interval: 0,
      finished: false,
    };
    this.objects = [];
    this.mobs = [];
    s.hp = stats(s).max;
    this.p.energy = 100;
    this.nextWave();
  }
  nextWave() {
    const a = this.arena,
      p = this.p;
    p.x = 760;
    p.y = 560;
    p.vx = 0;
    p.vy = 0;
    p.inv = 1;
    p.dir = pos(1, 0);
    p.attack = p.dash = p.cast = p.pulse = 0;
    this.stop();
    this.shots = [];
    this.buf = 0;
    for (const [type, x, y] of waves[a.wave]) {
      this.spawn(type, p.x + x, p.y + y);
      const m = this.mobs.at(-1);
      m.cool = 1.2;
      m.hp = m.max = Math.ceil(
        (type === 3 ? 40 : type === 2 ? 10 : 6) * stats(this.s).atk,
      );
    }
    a.wave++;
    a.interval = 0;
    this.emit("fx", "wave", p, a.wave);
  }
  finishArena(won) {
    const a = this.arena;
    if (!a || a.finished) return;
    a.finished = true;
    a.won = won;
    this.emit("panel", "score");
  }
  refresh() {
    if (this.arena) {
      this.scan = 0;
      return;
    }
    this.objects = places(this.s).filter(
      (o) => !this.trial || o.id !== "dragon",
    );
    this.scan = 0;
  }
  note(msg) {
    this.emit("note", msg);
  }
  save() {
    this.emit("save");
  }
  reward(xp, gold) {
    const n = gain(this.s, xp, gold);
    if (n) {
      this.emit("fx", "level", this.p);
      this.note("升至 Lv." + this.s.level + "  ·  获得 " + n + " 点天赋");
    }
    this.save();
  }
  change(z) {
    const s = this.s;
    if (z === 3) s.bay = true;
    if (z === 1 && s.stage < 3) return this.note("先和小满一起出发吧");
    if (z === 2 && s.stage < 7) return this.note("星门尚未回应");
    if (z === 1 && s.stage === 3) s.stage = 4;
    if (z === 2 && s.stage === 7) {
      s.stage = 8;
      this.emit("talk", scenes.king);
    }
    this.load(z, s.zone);
    this.save();
  }
  goal() {
    const s = this.s,
      n = s.stage,
      z = s.zone,
      where = n <= 3 || n === 10 ? 0 : n <= 7 ? 1 : 2;
    let id = [
      "mira",
      "flower",
      "fox",
      "forest",
      "mob",
      "gate",
      "gate",
      "gate",
      "mob",
      "dragon",
      "mira",
      "dragon",
    ][n];
    if (z !== where)
      id =
        z === 3
          ? "town"
          : z === 0
            ? "forest"
            : z === 2
              ? "back"
              : where === 0
                ? "town"
                : "gate";
    if (this.trial || this.arena) id = "mob";
    return nearest(
      this.p,
      id === "mob"
        ? this.mobs
        : this.objects.filter((o) => o.id.startsWith(id)),
    );
  }
  nearby() {
    return nearest(
      this.p,
      this.objects.filter((o) => dist(o, this.p) < 105),
    );
  }
  go(o, act = true) {
    if (!o) return;
    this.path = route(this.s.zone, this.p, o);
    this.target = act ? o : null;
  }
  stop() {
    this.path = [];
    this.target = null;
  }
  interact(o = this.nearby()) {
    if (!o) return;
    const s = this.s,
      n = s.stage,
      id = o.id;
    if (dist(this.p, o) > 110) return this.go(o);
    this.stop();
    const talk = (lines, fn) => this.emit("talk", lines, fn);
    const done = (stage, xp, coins) => {
      s.stage = stage;
      this.refresh();
      this.reward(xp, coins);
    };
    if (id === "mira") {
      if (!n)
        return talk(scenes.intro, () => {
          done(1, 15, 20);
          if (s.flowers >= 2) s.stage = 2;
          this.save();
        });
      if (n === 10)
        return talk(scenes["ending" + s.ending], () => {
          done(11, 150, 300);
          this.emit("panel", "end");
        });
      return talk(scenes.idle);
    }
    if (id === "fox") {
      if (n !== 2)
        return this.note(n === 0 ? "米菈似乎有话想说" : "小满需要两株铃光花");
      return talk(scenes.fox, () => {
        s.flowers -= 2;
        done(3, 40, 30);
        this.note("小满加入队伍 · 自动发射狐火");
      });
    }
    if (id === "bay") return this.change(3);
    if (id.startsWith("fish")) return this.emit("panel", id);
    if (id === "forest") return this.change(1);
    if (id === "back") return this.change(1);
    if (id === "town") return this.change(0);
    if (id === "gate") {
      if (n < 5) return this.note("先驱散月林里的梦魇");
      if (n === 5)
        return talk(scenes.gate, () => {
          done(6, 55, 60);
          this.emit("panel", "tune");
        });
      if (n === 6) return this.emit("panel", "tune");
      return this.change(2);
    }
    if (id === "dragon") {
      if (n === 9) return talk(scenes.wish, () => this.emit("panel", "wish"));
      if (n === 10) return this.note("先回铃兰小镇报平安吧");
      if (n === 11) {
        this.trial = true;
        this.spawn(3, 751, 455);
        this.refresh();
        this.note("星龙试炼 · 第 " + (s.trial + 1) + " 重");
        return;
      }
    }
    if (id === "chest" && !s.pages[s.zone]) {
      s.pages[s.zone] = true;
      s.ore += 3;
      s.potions++;
      this.reward(25, 80);
      talk([
        scenes.pages[s.zone],
        [
          "h",
          "宝箱里还有 80 枚金币、3 枚星矿和一瓶药。" +
            (s.pages.every(Boolean) ? "星坠苏醒了！星落伤害提高 35%。" : ""),
        ],
      ]);
    }
    if (id === "bed") {
      s.hp = stats(s).max;
      this.note("休息片刻 · 体力已恢复");
    }
    if (id === "garden") {
      if (s.garden > Date.now())
        return this.note(
          "距离收获还有 " + Math.ceil((s.garden - Date.now()) / 1000) + " 秒",
        );
      if (s.garden) {
        s.flowers += 5;
        s.garden = 0;
        this.note("丰收！铃光花 ×5");
      } else {
        s.garden = Date.now() + 90000;
        this.note("播种完成 · 90 秒后可收获");
      }
    }
    if (id.startsWith("flower") && !(s.harvest[id] > Date.now())) {
      s.harvest[id] = Date.now() + 45000;
      s.flowers++;
      this.reward(6, 3);
      this.note("铃光花 +1   ·   经验 +6");
    }
    if (n === 1 && s.flowers >= 2) s.stage = 2;
    this.refresh();
    this.emit("fx", "loot", o);
    this.save();
  }
  tune(i) {
    if (this.s.stage !== 6) return false;
    if (i !== [0, 2, 1, 2][this.seq]) {
      this.seq = 0;
      return false;
    }
    if (++this.seq === 4) {
      this.s.stage = 7;
      this.refresh();
      this.reward(25, 30);
      this.note("星门开启 · 青羽加入队伍");
    }
    return true;
  }
  wish(i) {
    const s = this.s;
    if (s.stage !== 9) return;
    s.ending = i;
    s.stage = 10;
    s.hp = stats(s).max;
    this.save();
    this.emit("fx", "level", this.p);
  }
  use(id) {
    const s = this.s;
    if (
      s.stage === 2 &&
      (id === "brew" || id === "feed") &&
      s.flowers < (id === "brew" ? 4 : 3)
    )
      return this.note("请给小满留两株花");
    const old = s.bonds[s.pet];
    if (improve(s, id)) {
      this.emit("fx", "loot", this.p);
      this.save();
      return old < 5 && s.bonds[s.pet] >= 5
        ? 5
        : old < 10 && s.bonds[s.pet] === 10
          ? 10
          : true;
    }
    this.note(
      id === "heal" ? "生命已满或没有药水" : "材料或点数不足，或已满级",
    );
  }
  command(name, dir) {
    const p = this.p;
    if (this.ko || this.arena?.finished) return;
    if (name === "attack") {
      if (p.attack && p.attack <= strikes[p.combo].buffer && !p.hit)
        p.timed = true;
      this.buf = p.attack ? Math.max(0.205, p.attack + 0.05) : 0.205;
      return;
    }
    if (name === "heal") return this.use(name);
    if (name === "dash" && p.cool > 0 && p.cool < 0.13) {
      p.bufferDash = 0.14;
      return;
    }
    if (name === "skill" && p.energy < 100 && p.skill > 0 && p.skill < 0.16) {
      p.bufferSkill = 0.18;
      return;
    }
    if (name === "dash" && p.cool <= 0) {
      if (dir && (dir.x || dir.y)) p.dir = unit(dir.x, dir.y);
      p.bufferDash = 0;
      p.perfect = 0;
      p.vx = 0;
      p.vy = 0;
      if (Math.abs(p.dir.x) > 0.1) p.face = Math.sign(p.dir.x);
      this.stop();
      p.cool = 0.86;
      p.dash = 0.165;
      p.inv = 0.31;
      p.attack = 0;
      this.buf = 0;
      p.timed = false;
      p.hit = false;
      p.leap = { ...p.dir };
      this.emit("fx", "dash", p);
    }
    if (name === "skill" && (p.skill <= 0 || p.energy >= 100) && !p.cast) {
      this.stop();
      p.bufferSkill = 0;
      p.enhanced = p.energy >= 100;
      if (p.enhanced) p.energy = 0;
      p.skill = stats(this.s).cool;
      p.inv = Math.max(p.inv, p.enhanced ? 0.85 : 0.48);
      p.cast = p.enhanced ? 0.84 : 0.415;
      p.pulse = p.enhanced ? 0.59 : 0.155;
      p.attack = 0;
      this.buf = 0;
      p.hit = false;
      p.timed = false;
      this.emit("fx", p.enhanced ? "oath" : "gather", p);
    }
  }
  detonate() {
    const p = this.p,
      full = p.enhanced;
    this.emit("fx", full ? "nova" : "spell", p);
    for (const o of this.mobs)
      if (dist(p, o) < (full ? 370 : 268))
        this.damage(
          o,
          Math.round(
            stats(this.s).atk * (full ? 8.4 : 4.8) * stats(this.s).power,
          ),
          true,
          full ? "nova" : "spell",
        );
  }
  damage(o, d, crit = false, source = "sword") {
    if (o.hp <= 0) return;
    if (o.stun > 0 && o.type === 3) d = Math.round(d * 1.6);
    o.hp -= d;
    o.flash = 0.078;
    if (source !== "pet")
      markHit(this.p, source === "sword" ? (crit ? 18 : 12) : 0);
    o.source = source;
    o.angle = Math.atan2(o.y - this.p.y, o.x - this.p.x);
    o.recoil = crit ? 0.16 : 0.095;
    this.emit("fx", "hit", o, d, crit);
    const u = toward(this.p, o);
    if (o.type < 3) {
      o.knock = crit ? 325 : 106;
      o.force = u;
      if (crit && o.wind > 0) {
        o.wind = 0;
        o.stun = 0.34;
      }
    }
    if (o.hp > 0) return;
    this.emit("fx", "pop", o);
    const s = this.s;
    if (this.arena) {
      this.arena.count++;
      return;
    }
    if (o.type === 3) {
      if (this.trial) {
        s.trial++;
        this.trial = false;
        this.note("试炼成功 · 星矿 +5  金币 +180");
      } else {
        s.stage = 9;
        this.note("噩梦散去 · 和晚安对话");
      }
      s.ore += 5;
      this.shots = [];
      this.refresh();
      this.reward(130, 180);
    } else {
      this.queue.push({ at: this.time + 14, type: o.type, ...o.home });
      s.ore++;
      s.kills++;
      if (s.stage === 4 && s.kills >= 4) {
        s.stage = 5;
        this.note("梦魇消散 · 前往北方的星门");
      }
      this.reward([18, 24, 36][o.type], 14 + o.type * 6);
    }
  }
  hurt(d) {
    const p = this.p,
      s = this.s;
    if (this.ko || this.arena?.finished) return;
    if (p.inv > 0) {
      if (p.dash > 0 && p.buff <= 0) {
        p.buff = 2.5;
        p.energy = Math.min(100, p.energy + 32);
        p.perfect = 0.65;
        p.skill = Math.max(0, p.skill - 3);

        this.emit("fx", "perfect", p);
      }
      return;
    }
    p.streak = 0;
    s.hp = Math.max(0, s.hp - d);
    p.inv = 0.67;
    p.flash = 0.22;
    this.emit("fx", "hurt", p, d);
    if (s.hp === 0) {
      if (this.arena) return this.finishArena(false);
      this.ko = true;
      this.emit("panel", "ko");
    }
    this.save();
  }
  revive() {
    this.s.hp = stats(this.s).max;
    this.load(0);
    this.save();
  }
  swing() {
    const p = this.p,
      m = selectTarget(p, this.mobs, p.dir);
    this.buf = 0;
    this.stop();
    p.combo = p.chain > 0 ? (p.combo + 1) % 3 : 0;
    const r = strikes[p.combo];
    p.chain = r.span + 0.45;
    p.precise = !!p.timed && p.chain > 0;
    p.timed = false;
    p.attack = p.total = r.span;
    p.focus = m;
    p.aim = m && dist(p, m) > 0.01 ? toward(p, m) : { ...p.dir };
    p.step = m
      ? Math.min(r.step, Math.max(0, dist(p, m) - 72 - m.size * 0.12))
      : r.step * 0.22;
    if (Math.abs(p.aim.x) > 0.1) p.face = Math.sign(p.aim.x);
    p.hit = true;
    this.emit("fx", "windup", p, p.combo);
  }
  enemy(o, dt) {
    const p = this.p,
      z = this.s.zone,
      boss = o.type === 3,
      d = dist(p, o),
      u = toward(o, p);
    for (const k of ["cool", "flash", "stun"]) o[k] = Math.max(0, o[k] - dt);
    if (o.knock > 3) {
      move(z, o, o.force.x * o.knock * dt, o.force.y * o.knock * dt);
      o.knock *= Math.exp(-10 * dt);
    }
    o.recoil = Math.max(0, (o.recoil || 0) - dt);
    if (o.stun) return;
    if (o.rush > 0) {
      o.rush -= dt;
      move(z, o, o.aim.x * 860 * dt, o.aim.y * 860 * dt);
      if (d < 81) this.hurt(o.dmg);
      if (o.rush <= 0) o.stun = 1.3;
      return;
    }
    if (o.wind > 0) {
      o.wind -= dt;
      if (o.wind <= 0) {
        if (o.mode === "rush") {
          o.rush = 0.44;
          this.emit("fx", "rush", o);
        } else if (o.mode === "nova") {
          const n = o.hp < o.max * 0.5 ? 18 : 12;
          for (let j = 0; j < n; j++)
            if (j % 6 !== 0) {
              const t = (j * Math.PI * 2) / n + o.cycle;
              this.shots.push({
                x: o.x,
                y: o.y,
                vx: Math.cos(t) * 165,
                vy: Math.sin(t) * 165,
                d: o.dmg,
                life: 3.9,
              });
            }
          this.emit("fx", "rush", o);
        } else {
          if (dist(p, o.mark) < o.radius + 8) this.hurt(o.dmg);
          this.emit("fx", "strike", o.mark);
        }
        o.cool = boss ? 0.94 : 1.35;
      }
      return;
    }
    if (!boss && !this.arena && d > 305) return;
    if (
      !boss &&
      !this.arena &&
      this.s.stage === 6 &&
      dist(p, pos(795, 279)) < 120
    )
      return;
    o.face = u.x > 0 ? -1 : 1;
    if (o.cool <= 0 && (d < 85 || (boss && d < 430))) {
      o.mode = boss ? ["rush", "nova", "smash"][o.cycle++ % 3] : "smash";
      o.aim = u;
      o.mark = pos(p.x, p.y);
      o.radius = boss ? 130 : 66;
      o.duration = o.wind = boss ? 0.88 : 0.64;
    } else if (d > (boss ? 124 : 60))
      move(z, o, u.x * o.speed * dt, u.y * o.speed * dt);
  }
  tick(dt, input = {}) {
    const s = this.s,
      p = this.p;
    if (this.ko || this.arena?.finished) return;
    if (this.arena) {
      const a = this.arena;
      a.elapsed += dt;
      if (!this.mobs.length) {
        if (!a.interval) {
          a.interval = 1.08;
          this.shots = [];
        }
        a.interval -= dt;
        if (a.interval <= 0) {
          if (a.wave === waves.length) return this.finishArena(true);
          this.nextWave();
        }
      }
    }

    s.clock += dt;
    this.time += dt;
    if ((this.scan += dt) > 0.65) this.refresh();
    for (const k of [
      "inv",
      "buff",
      "cool",
      "dash",
      "skill",
      "attack",
      "cast",
      "flash",
      "chain",
      "streak",
      "perfect",
      "bufferDash",
      "bufferSkill",
    ])
      p[k] = Math.max(0, (p[k] || 0) - dt);
    let x = input.x || 0,
      y = input.y || 0;
    if (p.pulse > 0) {
      p.pulse -= dt;
      if (p.pulse <= 0) {
        p.pulse = 0;
        this.detonate();
      }
    }
    if (p.bufferDash && !p.cool) this.command("dash", { x, y });
    if (p.bufferSkill && !p.skill) this.command("skill");
    if ((x || y) && !p.dash) p.dir = unit(x, y);
    if (x || y) this.stop();
    else if (this.path.length) {
      const a = this.path[0],
        o = this.target;
      if (o && dist(p, o) < 87) {
        this.stop();
        if (o.type !== undefined) {
          this.buf = 0.18;
        } else this.interact(o);
        return;
      }
      if (dist(p, a) < 6) {
        this.path.shift();
        if (!this.path.length && o?.hp > 0) this.go(o);
      } else ({ x, y } = toward(p, a));
    }
    if ((input.attack || this.buf > 0) && !p.dash && !p.attack && !p.cast)
      this.swing();
    this.buf -= dt;
    let speed = p.attack ? (p.hit ? 82 : 148) : p.cast ? 120 : 258;
    if (x || y) {
      const u = unit(x, y);
      if (!p.attack && !p.dash) {
        p.dir = u;
        if (Math.abs(u.x) > 0.1) p.face = Math.sign(u.x);
      }
      if (Math.hypot(x, y) > 1) {
        x = u.x;
        y = u.y;
      }
    }
    const k = 1 - Math.exp(-dt * (x || y ? 36 : 50));
    p.vx += (x * speed - p.vx) * k;
    p.vy += (y * speed - p.vy) * k;
    if (p.dash) {
      const f = p.dash / 0.165;
      const speed = 320 + 860 * f;
      move(s.zone, p, p.leap.x * speed * dt, p.leap.y * speed * dt);
      p.vx = p.vy = 0;
    }
    const strike = strikes[p.combo];
    if (p.attack && p.hit) {
      const u = Math.max(0, Math.min(1, (p.total - p.attack) / strike.hit));
      const v = Math.max(
        0,
        Math.min(1, (p.total - p.attack + dt) / strike.hit),
      );
      const step = p.step * ((1 - u) ** 2 - (1 - v) ** 2);
      move(s.zone, p, p.aim.x * step, p.aim.y * step);
    }
    if (p.attack && p.hit && p.total - p.attack + dt >= strike.hit) {
      let connected = false;
      p.hit = false;
      const last = p.combo === 2;
      this.emit("fx", "cut", p);
      for (const o of this.mobs) {
        const u = toward(p, o);
        if (
          o.hp > 0 &&
          dist(p, o) < strike.reach + o.size * 0.25 &&
          (last || u.x * p.aim.x + u.y * p.aim.y > -0.32)
        ) {
          connected = true;
          const critical = last || p.buff > 0 || p.precise;
          this.damage(
            o,
            Math.round(
              stats(s).atk *
                strike.power *
                (p.precise ? 1.35 : 1) *
                (p.buff > 0 ? 2 : 1),
            ),
            critical,
          );
        }
      }
      if (connected) p.buff = 0;
    }
    const dx = p.vx * dt,
      dy = p.vy * dt;
    p.run = move(s.zone, p, dx, dy) && Math.hypot(dx, dy) > dt * 30;
    if (p.run) p.travel += Math.hypot(dx, dy);
    const pet = this.pet;
    const t = pos(p.x - p.face * 65, p.y + 20);
    pet.x += (t.x - pet.x) * dt * 5;
    pet.y += (t.y - pet.y) * dt * 5;
    if (s.stage >= 3 && (pet.cool -= dt) <= 0) {
      const o = nearest(
        p,
        this.mobs.filter((m) => m.hp > 0),
      );
      if (o && dist(o, p) < 265) {
        pet.cool = s.pet
          ? s.bonds[1] >= 10
            ? 1.7
            : 3
          : s.bonds[0] >= 10
            ? 0.85
            : 1.5;
        if (s.pet) {
          s.hp = Math.min(stats(s).max, s.hp + 7 + s.bonds[1] * 2);
          if (s.bonds[1] >= 5) p.cool = 0;
          this.emit("fx", "heal", p);
        } else {
          for (let j = 0; j < (s.bonds[0] >= 5 ? 2 : 1); j++)
            this.shots.push({
              x: pet.x,
              y: pet.y - 35 * j,
              target: o,
              life: 1.6,
              d: 9 + s.bonds[0] * 4 + s.level,
            });
        }
      }
    }
    for (const o of this.mobs) if (o.hp > 0) this.enemy(o, dt);
    for (const b of this.shots) {
      b.life -= dt;
      if (b.target) {
        const u = toward(b, b.target);
        b.x += u.x * 490 * dt;
        b.y += u.y * 490 * dt;
        if (dist(b, b.target) < 18) {
          b.life = 0;
          this.damage(b.target, b.d, false, "pet");
        }
      } else {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (dist(b, p) < 32) {
          b.life = 0;
          this.hurt(b.d);
        }
      }
    }
    this.mobs = this.mobs.filter((o) => o.hp > 0);
    this.shots = this.shots.filter((b) => b.life > 0);
    while (this.queue.length && this.queue[0].at < this.time) {
      const a = this.queue.shift();
      this.spawn(a.type, a.x, a.y);
    }
  }
}

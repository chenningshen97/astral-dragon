import {
  strikes,
  arts,
  artIds,
  canUseArt,
  waves,
  initFighter,
  selectTarget,
  markHit,
  computeCounterWarp,
  FROST_MAX_STACKS,
  FROST_DURATION,
  FROST_FREEZE_SEC,
  FROST_BOSS_IMMUNE_SEC,
  FROST_SHATTER_RADIUS,
  BELL_DANCE_SEC,
  BELL_STREAK_NEED,
  CHARGE_STAGES,
  CHARGE_MULT,
  CHARGE_REACH,
  STAR_SWORD_MAX,
  chargeTierFor,
  weaponSpeedScale,
  resetWeaponState,
  BOSS_PHASE2_HP,
  BOSS_PHASE3_HP,
  BOSS_FINISHER_HP,
} from "./combat.js";
import {
  stats,
  gain,
  improve,
  scenes,
  tales,
  taleKeys,
  activeTale,
  postGameSide,
} from "./story.js";
import {
  findBountyDef,
  acceptBounty as acceptBountyState,
  cancelBounty as cancelBountyState,
  recordBountyProgress,
  tickBountyTimer,
  claimBounty as claimBountyState,
  refreshBounties as refreshBountiesState,
} from "./bounty.js";
import { newGait, advanceGait } from "./motion.js";
import {
  findGear,
  weaponStyle,
  weaponTier,
  rollGear,
  addGearToBag,
  RARITIES,
} from "./gear.js";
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
  explorationDefs,
  grassPatches,
  miraPatrol,
  birdPatrol,
  exitToward,
} from "./world.js";

export const nearest = (a, arr) =>
  arr.reduce((b, o) => (!b || dist(a, o) < dist(a, b) ? o : b), null);

export const mobDefs = [
  [58, 89, 9, 72], // 0: 梦魇史莱姆
  [80, 130, 12, 88], // 1: 梦魇幽灵
  [136, 76, 18, 90], // 2: 梦魇重影
  [1200, 94, 24, 178], // 3: 噬音星龙 (Boss)
  [92, 142, 14, 84], // 4: 月影狼
  [152, 74, 18, 96], // 5: 晶甲守卫
  [86, 98, 15, 86], // 6: 星蚀法师
  [115, 0, 0, 56], // 7: 噬音星核
];
const mobSprites = [3, 4, 5, 6, 4, 5, 3, -1];
const mobXp = [18, 24, 36, 130, 32, 42, 38, 0];
const mobCoins = [14, 20, 26, 180, 24, 32, 28, 0];

export class Game {
  constructor(s, emit = () => {}) {
    this.s = s;
    this.emit = emit;
    this.time = 0;
    this.miraIdx = 0;
    this.miraWait = 2.0;
    this.rustleCool = 0;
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
      gait: newGait(),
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
    this.artSerial = 0;
    this.waveSerial = 0;
    this.swingSerial = 0;
    this.p.weaponId = this.activeWeaponStyle().id;
    if (this.attackBufferSec) this.p.attackBufferSec = this.attackBufferSec;
    this.arena = null;
    this.pet = { x: spawn.x - 65, y: spawn.y + 20, cool: 0 };
    this.mobs = [];
    this.shots = [];
    this.hazards = [];
    this.darkNight = false;
    this.queue = [];
    this.path = [];
    this.guiding = false;
    this.target = null;
    this.buf = 0;
    this.seq = 0;
    this.trial = false;
    this.ko = false;
    this.refresh();
    if (zone === 1)
      for (const [type, x, y] of [
        [0, 478, 540],
        [4, 685, 697],
        [5, 826, 444],
        [6, 1100, 572],
        [1, 586, 352],
        [4, 1020, 380],
      ])
        this.spawn(type, x, y);
    if (zone === 2 && s.stage === 8) this.spawn(3, 754, 504);
    if (zone === 2 && this.mobs[0]) this.mobs[0].cool = 1.8;
    this.emit("zone", zone);
  }

  activeWeapon() {
    return (
      this.arena?.preview || findGear(this.s, this.s.gear?.equipped?.weapon)
    );
  }

  activeWeaponStyle() {
    return weaponStyle(this.activeWeapon());
  }

  activeWeaponTier() {
    return weaponTier(this.activeWeapon()?.rarity);
  }

  onWeaponChange() {
    if (!this.p) return;
    resetWeaponState(this.p);
    const w = this.activeWeapon();
    this.p.style = weaponStyle(w);
    this.p.tier = weaponTier(w?.rarity);
    this.p.weaponId = this.p.style.id;
    this.p.atkSpeed = weaponSpeedScale(this.p.weaponId, 0);
    // Clear any in-flight star swords when changing weapon
    if (this.shots?.length) {
      this.shots = this.shots.filter((b) => b.kind !== "starsword");
    }
  }

  syncWeaponStyle() {
    const style = this.activeWeaponStyle();
    if (this.p.weaponId !== style.id) {
      this.onWeaponChange();
    } else {
      this.p.style = style;
      this.p.tier = this.activeWeaponTier();
    }
  }

  setAttackBufferMs(ms) {
    const clamped = Math.min(150, Math.max(100, Number(ms) || 130));
    this.attackBufferSec = clamped / 1000;
    if (this.p) this.p.attackBufferSec = this.attackBufferSec;
  }

  spawn(type, x, y, extra = null) {
    const [hp, speed, dmg, size] = mobDefs[type];
    const trialTier = type === 3 && this.trial ? (this.s.trial || 0) + 1 : 0;
    // Mild stat scaling for repeat trials; difficulty primarily comes from extra mechanics.
    const hpMult =
      trialTier > 0 ? 1.2 + Math.min(trialTier, 6) * 0.18 : 1;
    const dmgMult =
      trialTier > 0 ? 1.06 + Math.min(trialTier, 6) * 0.08 : 1;
    const m = {
      x,
      y,
      type,
      size,
      home: pos(x, y),
      hp: Math.round(hp * hpMult),
      max: Math.round(hp * hpMult),
      speed,
      dmg: Math.round(dmg * dmgMult),
      sprite: mobSprites[type] ?? 3,
      face: 1,
      cool: type === 3 ? 1.1 : 0.65,
      wind: 0,
      flash: 0,
      cycle: 0,
      stun: 0,
      rush: 0,
      lift: 0,
      liftV: 0,
      frostStacks: 0,
      frostTimer: 0,
      frozen: 0,
      frostImmune: 0,
      lastFrostSwing: 0,
      burnTimer: 0,
      burnTick: 0,
      burnDps: 0,
    };
    if (type === 4) {
      // 月影狼
      m.strafeDir = (this.mobs.length % 2 ? 1 : -1);
      m.strafeTimer = 1.4;
      m.pounce = 0;
      m.pounceHit = false;
      m.whiffStun = 0;
    } else if (type === 5) {
      // 晶甲守卫
      m.shieldUp = true;
      m.guardBroken = 0;
      m.guardDir = pos(-1, 0);
    } else if (type === 6) {
      // 星蚀法师
      m.retreat = 0;
      m.retreatCool = 0;
    } else if (type === 3) {
      // 噬音星龙 3-phase state
      m.phase = 1;
      m.phase2Done = false;
      m.phase3Done = false;
      m.phaseInv = 0;
      m.coreShield = false;
      m.meteorCool = 0;
      m.safeZone = null;
      m.breathPunish = 0;
      m.finisherReady = false;
      m.finisherNotified = false;
      m.trialTier = trialTier;
    } else if (type === 7) {
      // 噬音星核
      m.isCore = true;
      m.bossRef = extra?.bossRef || null;
      m.orbitAngle = extra?.orbitAngle || 0;
    }
    this.mobs.push(m);
    return m;
  }

  summonStarCores(boss) {
    const z = this.s.zone;
    const baseHp = Math.max(85, Math.round(boss.max * 0.095));
    boss.coreShield = true;
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3 - Math.PI / 2;
      let cx = boss.x + Math.cos(ang) * 168;
      let cy = boss.y + Math.sin(ang) * 126;
      if (!walk(z, cx, cy)) {
        cx = boss.x + Math.cos(ang) * 95;
        cy = boss.y + Math.sin(ang) * 75;
      }
      if (!walk(z, cx, cy)) {
        cx = boss.x;
        cy = boss.y;
      }
      const core = this.spawn(7, cx, cy, { bossRef: boss, orbitAngle: ang });
      core.hp = core.max = baseHp;
    }
  }

  spawnMeteors(boss) {
    const z = this.s.zone;
    const p = this.p;
    const count = boss.trialTier >= 1 ? 3 : 2;
    const placed = [];
    for (let i = 0; i < count; i++) {
      let mx, my;
      if (i === 0) {
        // Offset slightly from player so walking out is always viable
        const a = (boss.cycle + i) * 1.9;
        mx = p.x + Math.cos(a) * 42;
        my = p.y + Math.sin(a) * 36;
      } else {
        const a = ((boss.cycle + i * 2.1) * 1.37) % (Math.PI * 2);
        mx = boss.x + Math.cos(a) * (150 + i * 55);
        my = boss.y + Math.sin(a) * (115 + i * 38);
      }
      mx = Math.max(260, Math.min(1276, mx));
      my = Math.max(240, Math.min(820, my));
      if (!walk(z, mx, my)) {
        mx = p.x + (i % 2 ? 95 : -95);
        my = p.y + (i % 2 ? -65 : 65);
      }
      // Keep minimum spacing between meteors to preserve dodge corridors
      if (placed.some((q) => Math.hypot(q.x - mx, q.y - my) < 125)) {
        mx += 110;
      }
      const pt = { x: mx, y: my };
      placed.push(pt);
      this.hazards.push({
        kind: "meteor",
        x: pt.x,
        y: pt.y,
        r: 68,
        delay: 1.15,
        maxDelay: 1.15,
        dmg: Math.round(boss.dmg * 0.9),
      });
    }
  }

  checkBossPhase(o) {
    if (!o || o.type !== 3 || o.hp <= 0) return;
    const ratio = o.hp / o.max;
    if (ratio <= BOSS_PHASE3_HP && !o.phase3Done) {
      // Handles normal transition AND high-damage phase skip cleanly without permanent invuln.
      o.phase2Done = true;
      o.phase3Done = true;
      o.phase = 3;
      o.phaseInv = 0.65;
      o.coreShield = false;
      for (const m of this.mobs) {
        if (m.type === 7) m.hp = 0;
      }
      o.wind = 0;
      o.rush = 0;
      o.safeZone = null;
      this.hazards = this.hazards.filter((h) => h.kind !== "meteor");
      o.cool = 0.85;
      this.darkNight = true;
      this.emit("fx", "bossPhase3", o);
      this.note("噬音星龙进入暗夜形态 · 寻找安全区！");
    } else if (ratio <= BOSS_PHASE2_HP && !o.phase2Done) {
      o.phase2Done = true;
      o.phase = 2;
      o.phaseInv = 0.65;
      o.wind = 0;
      o.rush = 0;
      o.cool = 0.95;
      o.meteorCool = 2.2;
      this.summonStarCores(o);
      this.emit("fx", "bossPhase2", o);
      this.note("星核降临 · 摧毁三颗星核破除减伤护盾！");
    }
    if (ratio <= BOSS_FINISHER_HP && !o.finisherReady) {
      o.finisherReady = true;
      if (!o.finisherNotified) {
        o.finisherNotified = true;
        this.emit("fx", "finisherReady", o);
        this.note("终结之机 · 释放断夜或重击终结星龙！");
      }
    }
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
    p.queuedArt = null;
    p.art = null;
    p.shield = p.wave = 0;
    p.attack = p.dash = p.cast = p.pulse = 0;
    p.charging = false;
    p.charge = 0;
    p.chargeTier = 0;
    this.stop();
    this.shots = [];
    this.hazards = [];
    this.darkNight = false;
    this.buf = 0;
    for (const [type, x, y] of waves[a.wave]) {
      this.spawn(type, p.x + x, p.y + y);
      const m = this.mobs.at(-1);
      m.cool = 1.2;
      const mult =
        type === 3
          ? 40
          : type === 5
            ? 11
            : type === 2
              ? 10
              : type === 4 || type === 6
                ? 7
                : 6;
      m.hp = m.max = Math.ceil(mult * stats(this.s).atk);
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
    if (!won) resetWeaponState(this.p);
    if (won) this.p.victory = 1.8;
    this.emit("panel", "score");
  }

  refresh() {
    if (this.arena) {
      this.scan = 0;
      return;
    }
    const prevMira = this.mira,
      prevBird = this.bird;
    this.objects = places(this.s).filter(
      (o) => !this.trial || o.id !== "dragon",
    );
    this.mira = this.objects.find((o) => o.id === "mira");
    if (this.mira) {
      // Keep identity so a route follows her through the periodic pickup refresh.
      if (prevMira) {
        this.objects[this.objects.indexOf(this.mira)] = prevMira;
        this.mira = prevMira;
      } else this.mira.gait = newGait();
    }
    this.bird = this.objects.find((o) => o.id === "blue");
    if (this.bird) {
      if (prevBird) {
        this.objects[this.objects.indexOf(this.bird)] = prevBird;
        this.bird = prevBird;
      } else
        Object.assign(this.bird, { gait: newGait(), waypoint: 1, wait: 0 });
    }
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

  grantGear(opts = {}, origin = this.p) {
    if (this.arena) return null;
    const item = rollGear(this.s, opts);
    const res = addGearToBag(this.s, item);
    const r = RARITIES[item.rarity];
    this.emit("fx", "drop", origin, item.rarity, item.name);
    if (res.status === "mailbox") {
      this.note(`行囊已满，${r.badge}${r.name}「${item.name}」已存入待领取`);
    } else if (item.rarity >= 2) {
      this.note(`获得${r.badge}${r.name}装备「${item.name}」`);
    }
    this.save();
    return item;
  }

  change(z) {
    const s = this.s;
    if (z === 3) s.bay = true;
    if (z === 1 && s.stage < 3) return this.note("先和小满一起出发吧");
    if (z === 2 && s.stage < 7) return this.note("星门尚未回应");
    if (z === 1 && s.stage === 3) s.stage = 4;
    const intro = z === 2 && s.stage === 7;
    if (intro) {
      s.stage = 8;
      this.emit("talk", scenes.king);
    }
    const follow = this.guiding;
    this.load(z, s.zone);
    if (follow && !intro) this.guide();
    this.save();
  }

  goal() {
    const s = this.s,
      n = s.stage,
      z = s.zone;
    if (this.trial || this.arena) return nearest(this.p, this.mobs);
    const activeBounty = s.bounties?.active;
    let where, id;
    if (activeBounty && activeBounty.status === "active") {
      const def = findBountyDef(activeBounty.id);
      if (def) {
        where = def.zone;
        id = def.targetId;
      }
    }
    if (!id) {
      const side = activeTale(s) || (n >= 11 && z !== 2 ? postGameSide(s) : null);
      const step = side && tales[side].steps[s.side[side].step];
      if (step) {
        where = step[0];
        id = step[1];
      } else if (n >= 11 && z !== 2) {
        where = 0;
        id = "board";
      } else {
        where = n <= 3 || n === 10 ? 0 : n <= 7 ? 1 : 2;
        id = [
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
      }
    }
    if (z !== where) id = exitToward(z, where);
    if (id === "mob") return nearest(this.p, this.mobs);
    let best = null;
    for (const o of this.objects) {
      if (id !== "flower") {
        if (o.id === id) return o;
      } else if (
        o.id.startsWith(id) &&
        (!best || dist(this.p, o) < dist(this.p, best))
      )
        best = o;
    }
    return best;
  }

  nearby() {
    return nearest(
      this.p,
      this.objects.filter((o) => dist(o, this.p) < 105),
    );
  }

  guide(track) {
    if (track && !this.arena) {
      if (
        track !== "main" &&
        (!taleKeys.includes(track) ||
          this.s.stage < tales[track].unlock ||
          this.s.side[track].step >= tales[track].steps.length)
      )
        return;
      this.s.side.track = track;
      this.save();
    }
    const target = this.goal();
    if (!target) return this.note("稍等一下，新的目标就会出现");
    this.go(target);
    this.guiding = true;
  }

  go(o, act = true) {
    this.guiding = false;
    if (!o) return;
    this.path = route(this.s.zone, this.p, o);
    this.target = act ? o : null;
  }

  stop() {
    this.guiding = false;
    this.path.length = 0;
    this.target = null;
  }

  interact(o = this.nearby()) {
    if (!o) return;
    const s = this.s,
      n = s.stage,
      id = o.id;
    if (dist(this.p, o) > 110) return this.go(o);
    const follow = this.guiding;
    this.stop();
    if (
      follow &&
      ["town", "bay", "back", "forest", "gate"].includes(id) &&
      (id !== "gate" || s.stage >= 7)
    )
      this.guiding = true;
    const talk = (lines, fn) => this.emit("talk", lines, fn);
    const done = (stage, xp, coins) => {
      s.stage = stage;
      this.refresh();
      this.reward(xp, coins);
    };

    const quest = taleKeys.find((key) => {
      const q = tales[key],
        step = s.side[key].step;
      if (n < q.unlock || q.steps[step]?.[1] !== id || this.trial) return false;
      // The ending takes precedence unless the player explicitly tracked the letter.
      return id !== "mira" || n !== 10 || activeTale(s) === key;
    });
    if (quest && !explorationDefs[id]) return this.tell(quest);
    if (id === "board") return this.emit("panel", "bounty");
    if (id === "bounty_lost") {
      if (recordBountyProgress(s, "lost", 1)) {
        this.refresh();
        this.emit("fx", "loot", o);
        this.note("寻回遗失的星钟乐谱 · 可前往委托板领奖");
        this.save();
      }
      return;
    }
    if (id === "watch")
      return talk([["d", "早上好。今天，我梦见自己在海边晒太阳。"]]);

    // 1.2.0 Exploration points: hidden chests, landmarks, secret shrines, and world events.
    if (explorationDefs[id]) {
      const def = explorationDefs[id];
      s.explored ||= {};
      s.events ||= {};
      if (def.kind === "event") {
        if (s.events[id] > Date.now()) return;
        s.events[id] = Date.now() + (def.cooldownMs || 120000);
        if (def.ore) s.ore += def.ore;
        this.reward(def.xp || 20, def.coins || 40);
        this.grantGear({ minRarity: def.rarity || 2, forceSet: true }, o);
        this.note(def.toast);
        if (def.lore) talk([["n", def.lore]]);
      } else if (def.kind === "landmark") {
        const first = !s.explored[id];
        if (first) {
          s.explored[id] = true;
          this.reward(def.xp || 18, def.coins || 35);
          this.note(def.toast);
        }
        if (def.heal) {
          s.hp = stats(s).max;
          this.emit("fx", "heal", this.p);
          if (!first) this.note("月林古泉的泉水抚平了疲惫 · 生命已恢复");
        }
        if (id === "landmark1" && recordBountyProgress(s, "explore", 1)) {
          this.note("区域探索委托完成 · 可前往委托板领奖");
        }
        if (quest) this.tell(quest, first ? def.lore : null);
        else if (
          id === "landmark3" &&
          s.side.tide.step === tales.tide.steps.length
        )
          talk([
            [
              "f",
              s.side.tide.choice
                ? "听，第七个浪头！又有人回信了。"
                : "灯火连起来，像一条会游泳的星河。",
            ],
          ]);
        else if (def.lore) talk([["n", def.lore]]);
      } else {
        if (s.explored[id]) return;
        s.explored[id] = true;
        if (def.ore) s.ore += def.ore;
        this.reward(def.xp || 22, def.coins || 50);
        if (def.rarity !== undefined)
          this.grantGear({ minRarity: def.rarity, forceSet: true }, o);
        this.note(def.toast);
        if (def.lore) talk([["n", def.lore]]);
      }
      this.refresh();
      this.emit("fx", "loot", o);
      this.save();
      return;
    }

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
      for (const key of ["vigil", "tide"]) {
        const state = s.side[key];
        if (state.step === tales[key].steps.length)
          return talk([["m", tales[key].feedback[state.choice]]]);
      }
      if (n >= 3)
        return talk([
          ["m", "米菈指了指镇西。她画了一座旧灯塔，旁边是三朵浪花。"],
          ...scenes.idle,
        ]);
      return talk(scenes.idle);
    }
    if (id === "blue") {
      const step = s.side.vigil.step;
      return talk([
        [
          "b",
          step === 4
            ? "昨夜，我第一次听见晚安说梦话。它在数星星。"
            : step === 2
              ? "往北走，树影下面那盏灯还没熄。"
              : step === 1
                ? "古泉在东边，记得把纸页沿着月光铺开。"
                : "我在这里等落单的旅人。你看，树叶倒过来的方向，就是回家的路。",
        ],
      ]);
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
      this.grantGear({ minRarity: s.zone + 1, forceSet: true }, o);
      talk([
        scenes.pages[s.zone],
        [
          "h",
          "宝箱里还有 80 枚金币、3 枚星矿、一瓶药与一件星谷装备。" +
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
        recordBountyProgress(s, "gather", 3);
        this.note("丰收！铃光花 ×5");
      } else {
        s.garden = Date.now() + 90000;
        this.note("播种完成 · 90 秒后可收获");
      }
    }
    if (id.startsWith("flower") && !(s.harvest[id] > Date.now())) {
      s.harvest[id] = Date.now() + 45000;
      s.flowers++;
      if (recordBountyProgress(s, "gather", 1) && s.bounties?.active?.status === "done") {
        this.note("采集委托完成 · 可前往委托板领奖");
      }
      this.reward(6, 3);
      this.note("铃光花 +1   ·   经验 +6");
    }
    if (n === 1 && s.flowers >= 2) s.stage = 2;
    this.refresh();
    this.emit("fx", "loot", o);
    this.save();
  }

  tell(key, lore) {
    const s = this.s,
      story = tales[key],
      state = s.side[key];
    const index = state.step,
      step = story.steps[index];
    const lines = typeof step[3] === "function" ? step[3](s) : step[3];
    this.emit("talk", lore ? [["n", lore], ...lines] : lines, () => {
      if (state.step !== index) return;
      if (step[4]) this.emit("panel", "choice", key);
      else this.advanceTale(key, index);
    });
  }

  advanceTale(key, index, choice) {
    const s = this.s,
      story = tales[key],
      state = s.side[key];
    const step = story.steps[index];
    if (
      !step ||
      state.step !== index ||
      s.zone !== step[0] ||
      s.stage < story.unlock
    )
      return;
    if (step[4]) {
      if (choice !== 0 && choice !== 1) return;
      state.choice = choice;
    }
    state.step++;
    const complete = state.step === story.steps.length;
    s.side.track = complete ? "main" : key;
    this.refresh();
    this.emit("fx", "loot", this.p);
    if (complete) {
      const r = story.reward;
      s.ore += r.ore;
      const levels = gain(s, r.xp, r.coins);
      if (levels) this.emit("fx", "level", this.p);
      // grantGear saves all rewards together, including mailbox overflow.
      this.grantGear({ ...r, slot: "weapon" });
      this.emit("talk", [
        [
          "n",
          "「" +
            story.title +
            "」完成 · " +
            r.name +
            "（" +
            RARITIES[r.rarity].name +
            "） · 经验 +" +
            r.xp +
            " · 金币 +" +
            r.coins +
            " · 星矿 +" +
            r.ore +
            (levels ? " · 等级 +" + levels : ""),
        ],
      ]);
    } else {
      this.save();
      this.note(story.title + " · " + story.steps[state.step][2]);
    }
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

  acceptBounty(id) {
    const res = acceptBountyState(this.s, id);
    if (!res.ok) return res;
    this.refresh();
    this.note("已接取委托 · " + res.def.title);
    this.save();
    return res;
  }

  cancelBounty() {
    if (!cancelBountyState(this.s)) return false;
    this.refresh();
    this.note("已取消当前委托");
    this.save();
    return true;
  }

  claimBounty(id) {
    const res = claimBountyState(this.s, id);
    if (!res) return null;
    const s = this.s,
      r = res.reward;
    if (r.ore) s.ore += r.ore;
    if (r.bond && s.stage >= 3) {
      s.bonds[s.pet] = Math.min(10, (s.bonds[s.pet] || 0) + r.bond);
    }
    this.reward(r.xp || 50, r.coins || 100);
    if (r.gear) this.grantGear(r.gear, this.p);
    this.refresh();
    this.emit("fx", "loot", this.p);
    this.note(
      `委托完成 · 星矿 +${r.ore || 0}  金币 +${r.coins || 0}  羁绊 +${r.bond || 0}`,
    );
    this.save();
    return res;
  }

  refreshBounties() {
    if (!refreshBountiesState(this.s)) return false;
    this.refresh();
    this.note("冒险委托板已刷新");
    this.save();
    return true;
  }

  onFishCatch(result) {
    if (!result || result.i < 2) return false;
    if (recordBountyProgress(this.s, "fish", 1)) {
      const st = this.s.bounties?.active;
      if (st?.status === "done") this.note("钓鱼委托完成 · 可前往委托板领奖");
      this.save();
      return true;
    }
    return false;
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

  beginArt(name, dir) {
    const p = this.p,
      a = arts[name];
    if (!canUseArt(p, name)) {
      if (p.energy < a.cost && !p.cooldowns[name])
        this.note("龙息不足 · 需要 " + a.cost);
      return false;
    }
    this.stop();
    p.charging = false;
    p.charge = 0;
    p.chargeTier = 0;
    p.attack = this.buf = p.bufferSkill = 0;
    p.timed = p.hit = false;
    p.energy -= a.cost;
    p.cooldowns[name] = a.cd;
    p.queuedArt = null;
    p.art = name;
    p.artTime = 0;
    this.artSerial++;
    if (name === "guard") {
      p.shield = a.duration;
      this.emit("fx", "guard", p);
    } else if (name === "pierce") {
      const manual = dir && Math.hypot(dir.x, dir.y) > 0.2;
      const m = selectTarget(p, this.mobs, p.dir);
      const aim = manual
        ? unit(dir.x, dir.y)
        : m && dist(p, m) > 1
          ? toward(p, m)
          : p.dir;
      p.thrustX = aim.x;
      p.thrustY = aim.y;
      if (Math.abs(aim.x) > 0.1) p.face = Math.sign(aim.x);
      p.vx = p.vy = 0;
    } else this.emit("fx", "chill", p);
    return true;
  }

  updateArts(dt, st) {
    const p = this.p;
    for (const key of artIds)
      p.cooldowns[key] =
        p.cooldowns[key] <= dt + 1e-9 ? 0 : p.cooldowns[key] - dt;
    p.shield = Math.max(0, p.shield - dt);
    if (p.art) {
      const a = arts[p.art],
        before = p.artTime;
      p.artTime += dt;
      if (before < a.wind && p.artTime >= a.wind) {
        if (p.art === "frost") {
          p.wave = a.duration;
          p.waveX = p.x;
          p.waveY = p.y;
          this.waveSerial++;
        }
        this.emit("fx", p.art, p);
      }
      if (p.art === "pierce") {
        const slice =
          Math.min(p.artTime, a.wind + a.active) - Math.max(before, a.wind);
        if (slice > 0) {
          const length = (slice * a.range) / a.active;
          const x = p.x,
            y = p.y;
          move(this.s.zone, p, p.thrustX * length, p.thrustY * length);
          const dx = p.x - x,
            dy = p.y - y;
          // Swept capsule, clipped to actual movement, hit once per charge.
          for (const m of this.mobs) {
            if (m.hp <= 0 || m.pierced === this.artSerial) continue;
            const f = Math.max(
              0,
              Math.min(
                1,
                ((m.x - x) * dx + (m.y - y) * dy) / (dx * dx + dy * dy || 1),
              ),
            );
            if (Math.hypot(m.x - x - f * dx, m.y - y - f * dy) > a.width)
              continue;
            m.pierced = this.artSerial;
            this.damage(
              m,
              Math.round(st.atk * a.power * st.power),
              true,
              "pierce",
            );
          }
        }
      }
      if (p.artTime >= a.wind + a.active + a.recovery) p.art = null;
    }
    if (p.wave > 0) {
      const a = arts.frost;
      p.wave = Math.max(0, p.wave - dt);
      const radius = a.range * (1 - p.wave / a.duration);
      for (const m of this.mobs) {
        if (
          m.hp <= 0 ||
          m.frozenBy === this.waveSerial ||
          Math.hypot(m.x - p.waveX, m.y - p.waveY) > radius
        )
          continue;
        m.frozenBy = this.waveSerial;
        this.damage(m, Math.round(st.atk * a.power * st.power), false, "frost");
        m.wind = 0;
        m.stun = Math.max(m.stun, m.type === 3 ? 0.32 : 0.7);
        m.slow = 2.2;
        m.cool = Math.max(0.8, m.cool);
      }
    }
  }

  command(name, dir) {
    const p = this.p;
    if (this.ko || this.arena?.finished) return;
    if (name === "ultimate") {
      if (p.energy < 100) return this.note("断夜需要 100 龙息");
      name = "skill";
    }
    this.syncWeaponStyle();
    if (name === "chargeStart") {
      if (
        this.activeWeaponStyle().id !== "flame" ||
        p.dash ||
        p.cast ||
        p.art ||
        p.charging
      )
        return false;
      this.stop();
      p.charging = true;
      p.charge = 0;
      p.chargeTier = 0;
      p.attack = 0;
      this.buf = 0;
      p.hit = false;
      p.timed = false;
      this.emit("fx", "chargeStart", p);
      return true;
    }
    if (name === "chargeRelease") {
      if (!p.charging) return false;
      return this.releaseCharge(dir);
    }
    if (name === "chargeCancel") {
      if (!p.charging) return false;
      p.charging = false;
      p.charge = 0;
      p.chargeTier = 0;
      return true;
    }
    if (artIds.includes(name)) {
      if (
        p.attack &&
        !p.cooldowns[name] &&
        p.energy >= arts[name].cost &&
        name !== "guard" &&
        (p.total - p.attack) * (p.atkSpeed || 1) < strikes[p.combo].cancel
      ) {
        p.queuedArt = name;
        p.queuedDir = dir;
        return true;
      }
      return this.beginArt(name, dir);
    }
    if (name === "skill" && p.art) return;
    if (name === "attack") {
      if (p.charging) return;
      const baseBuf = Math.min(0.15, Math.max(0.1, p.attackBufferSec || 0.13));
      const bufWin = strikes[p.combo].buffer / (p.atkSpeed || 1);
      if (p.attack && p.attack <= bufWin && !p.hit) p.timed = true;
      this.buf = p.art
        ? Math.max(baseBuf, 0.2)
        : p.attack
          ? Math.max(baseBuf, p.attack + 0.05)
          : baseBuf;
      if (dir && Math.hypot(dir.x, dir.y) > 0.15) {
        p.attackAimDir = unit(dir.x, dir.y);
      }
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
      p.queuedArt = null;
      p.art = null;
      p.shield = 0;
      p.charging = false;
      p.charge = 0;
      p.chargeTier = 0;
      p.bufferDash = 0;
      p.perfect = 0;
      p.vx = 0;
      p.vy = 0;
      if (Math.abs(p.dir.x) > 0.1) p.face = Math.sign(p.dir.x);
      this.stop();
      p.cool = 0.86 * stats(this.s).dashCoolMult;
      p.dash = 0.165;
      p.inv = Math.max(p.inv, 0.31);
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
      p.queuedArt = null;
      p.charging = false;
      p.charge = 0;
      p.chargeTier = 0;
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
      full = p.enhanced,
      st = stats(this.s);
    this.emit("fx", full ? "nova" : "spell", p);
    let hitAny = false;
    for (const o of this.mobs)
      if (dist(p, o) < (full ? 370 : 268)) {
        hitAny = true;
        this.damage(
          o,
          Math.round(st.atk * (full ? 8.4 : 4.8) * st.power),
          true,
          full ? "nova" : "spell",
        );
      }
    if (hitAny && st.bellheart4) {
      const prevHp = this.s.hp;
      this.s.hp = Math.min(
        st.max,
        this.s.hp + Math.max(4, Math.round(st.max * 0.03)),
      );
      this.emit("fx", "heal", p, Math.max(0, this.s.hp - prevHp));
    }
  }

  releaseCharge(dir) {
    const p = this.p;
    const tier = chargeTierFor(p.charge);
    p.charging = false;
    p.charge = 0;
    p.chargeTier = 0;
    if (tier <= 0) {
      this.buf = 0.205;
      return false;
    }
    const st = stats(this.s);
    const manual = dir && Math.hypot(dir.x, dir.y) > 0.2;
    const m = selectTarget(p, this.mobs, p.dir);
    const aim = manual
      ? unit(dir.x, dir.y)
      : m && dist(p, m) > 0.01
        ? toward(p, m)
        : { ...p.dir };
    p.aim = aim;
    if (Math.abs(aim.x) > 0.1) p.face = Math.sign(aim.x);
    p.style = this.activeWeaponStyle();
    p.tier = this.activeWeaponTier();
    p.atkSpeed = 1;
    p.combo = 4;
    p.attack = p.total = 0.22;
    p.hit = false;
    p.chain = 0.55;
    this.swingSerial++;
    const reach = CHARGE_REACH[tier] + (st.starfrost4 ? 22 : 0);
    this.emit("fx", "chargeRelease", p, tier);
    let connected = false;
    for (const o of this.mobs) {
      if (o.hp <= 0) continue;
      const u = toward(p, o);
      const dot = u.x * aim.x + u.y * aim.y;
      const inArc = tier === 3 ? dot > -0.25 : dot > 0.05;
      if (dist(p, o) < reach + o.size * 0.25 && inArc) {
        connected = true;
        const gearCrit = st.critRate > 0 && Math.random() < st.critRate;
        const critical = tier >= 2 || p.buff > 0 || gearCrit;
        const dmg = Math.round(
          st.atk *
            CHARGE_MULT[tier] *
            st.power *
            (p.buff > 0 ? 1.5 : 1) *
            (tier === 1 && gearCrit ? 1.35 : 1),
        );
        this.damage(o, dmg, critical, "charge", tier === 3 ? 16 : 6, {
          swingSerial: this.swingSerial,
          chargeTier: tier,
          finisher: tier === 3,
          weight: tier + 1,
          hitStun: tier === 3 ? 0.45 : tier === 2 ? 0.28 : 0.18,
        });
        if (o.hp > 0) {
          o.burnTimer = 4.0;
          o.burnTick = 0.5;
          o.burnDps = Math.max(4, Math.round(st.atk * (0.28 + tier * 0.14)));
        }
      }
    }
    if (connected) p.buff = 0;
    return true;
  }

  applyFrost(o, st) {
    if (!o || o.hp <= 0 || o.lastFrostSwing === this.swingSerial) return;
    if (o.type === 7) return;
    if (o.type === 3 && o.frostImmune > 0) return;
    if (o.type !== 3 && o.frozen > 0) return;
    o.lastFrostSwing = this.swingSerial;
    o.frostStacks = Math.min(FROST_MAX_STACKS, (o.frostStacks || 0) + 1);
    o.frostTimer = FROST_DURATION;
    if (o.frostStacks >= FROST_MAX_STACKS) {
      if (o.type === 3) {
        // Boss frost poise break instead of infinite freeze
        o.frostStacks = 0;
        o.frostTimer = 0;
        o.frostImmune = FROST_BOSS_IMMUNE_SEC;
        o.wind = 0;
        o.rush = 0;
        o.stun = Math.max(o.stun || 0, 1.35);
        this.emit("fx", "shatter", o);
        this.damage(o, Math.round(st.atk * 1.9), true, "shatter");
      } else {
        o.frozen = FROST_FREEZE_SEC;
        o.wind = 0;
        o.rush = 0;
        this.emit("fx", "freeze", o);
      }
    }
  }

  triggerShatter(o, st) {
    if (!o || !(o.frozen > 0)) return false;
    o.frozen = 0;
    o.frostStacks = 0;
    o.frostTimer = 0;
    this.emit("fx", "shatter", o);
    const dmg = Math.round(st.atk * 1.85);
    for (const target of this.mobs) {
      if (target.hp <= 0) continue;
      if (dist(o, target) <= FROST_SHATTER_RADIUS + target.size * 0.2) {
        this.damage(target, dmg, true, "shatter");
      }
    }
    return true;
  }

  launchStarSwords(st) {
    const p = this.p;
    if (!(p.starSwords > 0)) return 0;
    const live = this.mobs.filter((m) => m.hp > 0);
    if (!live.length) return 0; // Retain star swords when no valid target exists
    const count = p.starSwords;
    p.starSwords = 0;
    const dmg = Math.max(5, Math.round(st.atk * 0.9 * st.power));
    for (let i = 0; i < count; i++) {
      const ang = p.starAngle + (i * Math.PI * 2) / count;
      this.shots.push({
        kind: "starsword",
        x: p.x + Math.cos(ang) * 56,
        y: p.y - 36 + Math.sin(ang) * 32,
        target: live[i % live.length],
        life: 2.2,
        speed: 640,
        d: dmg,
      });
    }
    this.emit("fx", "starLaunch", p, count);
    return count;
  }

  damage(o, d, crit = false, source = "sword", lift = 0, hitMeta = null) {
    if (o.hp <= 0) return;
    if (o.type === 3 && o.phaseInv > 0) return;
    const passiveDot = source === "burn";
    const heavySource =
      source === "parry" ||
      source === "charge" ||
      source === "pierce" ||
      source === "nova" ||
      source === "spell" ||
      source === "shatter" ||
      !!hitMeta?.finisher;

    let blockedFront = false;
    // 晶甲守卫: frontal block, back weakness, heavy/parry shield break -> vulnerability
    if (o.type === 5 && !passiveDot) {
      const fromPlayer = toward(o, this.p);
      const gd = o.guardDir || pos(o.face < 0 ? 1 : -1, 0);
      const facingDot = fromPlayer.x * gd.x + fromPlayer.y * gd.y;
      if (o.shieldUp && !(o.guardBroken > 0)) {
        if (heavySource) {
          o.shieldUp = false;
          o.guardBroken = 2.6;
          o.wind = 0;
          o.stun = Math.max(o.stun || 0, 1.35);
          crit = true;
          this.emit("fx", "shieldBreak", o);
        } else if (facingDot < -0.25) {
          // Back weakness
          d = Math.round(d * 1.55);
          crit = true;
        } else if (facingDot > 0.2) {
          // Frontal block
          d = Math.max(1, Math.round(d * 0.25));
          crit = false;
          blockedFront = true;
          this.emit("fx", "block", o);
        }
      } else if (o.guardBroken > 0) {
        d = Math.round(d * 1.45);
      }
    }

    // Boss modifiers: Star Core damage reduction shield, stun punish, low-HP finisher bonus
    if (o.type === 3) {
      if (o.coreShield) d = Math.max(1, Math.round(d * 0.45));
      if (o.stun > 0) d = Math.round(d * 1.6);
      if (o.finisherReady && heavySource) {
        d = Math.round(d * 1.35);
        crit = true;
      }
    }

    o.hp -= d;
    o.flash = passiveDot ? Math.max(o.flash || 0, 0.03) : 0.078;
    if (source !== "pet" && source !== "burn" && o.type !== 7) {
      const eGain =
        source === "sword"
          ? crit
            ? 18
            : 12
          : source === "charge"
            ? crit
              ? 22
              : 16
            : 0;
      markHit(this.p, eGain);
    }
    o.source = source;
    o.angle = Math.atan2(o.y - this.p.y, o.x - this.p.x);
    if (!passiveDot && !blockedFront) o.recoil = crit ? 0.16 : 0.095;
    if (lift > 0 && o.type !== 3 && o.type !== 7 && !blockedFront) {
      o.liftV = Math.max(o.liftV || 0, lift * 8);
    }
    o.blade =
      source === "sword" || source === "charge" || source === "echo"
        ? this.p.style
        : null;
    o.tier = this.p.tier;
    const heavyBlade = this.p.style?.id === "flame";
    o.hitMeta = {
      swingSerial: hitMeta?.swingSerial ?? this.swingSerial,
      weight: hitMeta?.weight ?? (crit ? 3 : 1),
      finisher: !!hitMeta?.finisher,
      chargeTier: hitMeta?.chargeTier || 0,
      heavyBlade,
      source,
    };
    this.emit("fx", "hit", o, d, crit);

    // 星蚀法师: interruptible channel
    if (o.type === 6 && o.hp > 0 && o.wind > 0 && !passiveDot && source !== "pet") {
      o.wind = 0;
      o.stun = Math.max(o.stun || 0, 0.75);
      o.cool = Math.max(o.cool || 0, 1.2);
      this.emit("fx", "interrupt", o);
    }

    const u = toward(this.p, o);
    if (o.type !== 3 && o.type !== 7 && !passiveDot && !blockedFront) {
      const kMult = hitMeta?.knockMult ?? 1;
      if (source === "charge") {
        o.knock = (crit ? 460 : 280) * (hitMeta?.chargeTier === 3 ? 1.15 : 1);
      } else if (source === "sword" && heavyBlade) {
        o.knock = (crit ? 420 : 165) * kMult;
      } else {
        o.knock = (crit ? 325 : 106) * kMult;
      }
      o.force = u;
      if (hitMeta?.hitStun && o.wind <= 0) {
        o.stun = Math.max(o.stun || 0, hitMeta.hitStun);
      }
      if (crit && o.wind > 0) {
        o.wind = 0;
        o.stun = Math.max(o.stun || 0, hitMeta?.hitStun || 0.34);
      }
    }

    // Trigger shatter on heavy hit against a frozen enemy (never recursively from shatter/burn/etc.)
    if (
      o.hp > 0 &&
      o.frozen > 0 &&
      (source === "pierce" ||
        source === "frost" ||
        source === "spell" ||
        source === "nova" ||
        source === "charge" ||
        (source === "sword" &&
          (crit || strikes[this.p.combo]?.finisher)))
    ) {
      this.triggerShatter(o, stats(this.s));
    }

    // Check Boss phase transitions while still alive
    if (o.type === 3 && o.hp > 0) {
      this.checkBossPhase(o);
    }

    if (o.hp > 0) return;

    // Star Core destroyed: break Boss shield when all cores are down
    if (o.type === 7) {
      this.emit("fx", "coreDestroy", o);
      const boss = o.bossRef || this.mobs.find((m) => m.type === 3 && m.hp > 0);
      const left = this.mobs.filter((m) => m.type === 7 && m.hp > 0).length;
      if (boss && boss.hp > 0 && left === 0 && boss.coreShield) {
        boss.coreShield = false;
        boss.wind = 0;
        boss.rush = 0;
        boss.stun = Math.max(boss.stun || 0, 2.6);
        this.emit("fx", "coreBreak", boss);
        this.note("星核粉碎 · 噬音星龙陷入虚弱！");
      }
      return;
    }

    this.emit("fx", "pop", o);
    this.emit("fx", "orb", o, this.p);
    const s = this.s;
    if (o.type === 3) {
      // Clean up any leftover Star Cores, hazards, and Dark Night state
      for (const m of this.mobs) if (m.type === 7) m.hp = 0;
      this.hazards = [];
      this.darkNight = false;
    }
    if (this.arena) {
      this.arena.count++;
      return;
    }
    if (o.type === 3) {
      this.p.victory = 1.6;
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
      this.grantGear({ minRarity: 3, tierBonus: 0.25, forceSet: true }, o);
    } else {
      this.queue.push({ at: this.time + 14, type: o.type, ...o.home });
      s.ore++;
      s.kills++;
      if (o.type === 4 || o.type === 5 || o.type === 6) {
        if (recordBountyProgress(s, "elite", 1) && s.bounties?.active?.status === "done") {
          this.note("精英讨伐委托完成 · 可前往委托板领奖");
        }
      }
      if (recordBountyProgress(s, "timed", 1) && s.bounties?.active?.status === "done") {
        this.note("限时战斗委托完成 · 可前往委托板领奖");
      }
      if (recordBountyProgress(s, "gather", 1) && s.bounties?.active?.status === "done") {
        this.note("采集委托完成 · 可前往委托板领奖");
      }
      if (s.stage === 4 && s.kills >= 4) {
        s.stage = 5;
        this.note("梦魇消散 · 前往北方的星门");
      }
      this.reward(mobXp[o.type] ?? 24, mobCoins[o.type] ?? 20);
      const tierIdx = Math.min(3, o.type);
      if (Math.random() < 0.32 + tierIdx * 0.1) {
        this.grantGear({ tierBonus: tierIdx * 0.08 }, o);
      }
    }
  }

  hurt(d) {
    const p = this.p,
      s = this.s;
    if (this.ko || this.arena?.finished) return;
    if (p.inv > 0) {
      if (p.dash > 0 && p.buff <= 0) {
        const st = stats(s);
        p.buff = 2.5;
        p.energy = Math.min(100, p.energy + 32 + (st.moonwing4 ? 15 : 0));
        p.perfect = 0.65;
        p.skill = Math.max(0, p.skill - 3);
        if (this.activeWeaponStyle().id === "bell") p.bellGrace = true;
        this.emit("fx", "perfect", p);
      }
      return;
    }
    if (p.shield > 0) {
      const a = arts.guard;
      if (p.shield > a.duration - a.parry + 1e-9) {
        p.shield = 0;
        p.inv = 0.35;
        p.energy = Math.min(100, p.energy + 24);
        if (this.activeWeaponStyle().id === "night") {
          p.starSwords = Math.min(STAR_SWORD_MAX, (p.starSwords || 0) + 2);
          this.emit("fx", "starGain", p, p.starSwords);
        }
        this.emit("fx", "parry", p);
        const st = stats(s);
        for (const m of this.mobs) {
          if (m.hp <= 0 || dist(m, p) > a.range) continue;
          this.damage(m, Math.round(st.atk * a.power), true, "parry");
          m.wind = m.rush = 0;
          m.stun = Math.max(m.stun, 0.5);
          if (m.type !== 3) m.knock = 600;
        }
        return;
      }
      d = Math.max(1, Math.round(d * 0.25));
      this.emit("fx", "block", p);
    }
    p.streak = 0;
    s.hp = Math.max(0, s.hp - d);
    p.inv = 0.67;
    p.flash = 0.22;
    this.emit("fx", "hurt", p, d);
    if (s.hp === 0) {
      if (this.arena) return this.finishArena(false);
      resetWeaponState(p);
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

  swing(moveDir = null) {
    const p = this.p;
    const manualVec =
      moveDir && Math.hypot(moveDir.x, moveDir.y) > 0.15
        ? unit(moveDir.x, moveDir.y)
        : p.attackAimDir || null;
    p.attackAimDir = null;
    if (manualVec) p.dir = manualVec;
    const m = selectTarget(p, this.mobs, manualVec || p.dir, !!manualVec);
    this.buf = 0;
    this.stop();
    // Perfect-dodge counter-warp: safely blink near target if walkable and unobstructed.
    if (p.buff > 0 && m) {
      const warpPt = computeCounterWarp(p, m, this.s.zone, walk);
      if (warpPt) {
        this.emit("fx", "warp", { x: p.x, y: p.y, face: p.face });
        p.x = warpPt.x;
        p.y = warpPt.y;
        p.counterWarp = 0.18;
      }
    }
    this.syncWeaponStyle();
    const weapon = this.activeWeapon();
    p.style = weaponStyle(weapon);
    p.tier = weaponTier(weapon?.rarity);
    this.swingSerial++;
    p.combo = p.chain > 0 ? (p.combo + 1) % strikes.length : 0;
    const r = strikes[p.combo];
    const hadGrace = p.style.id === "bell" && !!p.bellGrace;
    if (hadGrace) p.bellGrace = false;
    p.precise = (!!p.timed || hadGrace) && (p.chain > 0 || hadGrace);
    p.timed = false;
    if (p.style.id === "bell") {
      if (p.precise) {
        p.bellStreak = (p.bellStreak || 0) + 1;
        if (p.bellStreak >= BELL_STREAK_NEED) {
          p.bellStreak = 0;
          p.bellDance = BELL_DANCE_SEC;
          this.emit("fx", "bellDance", p);
        }
      } else {
        p.bellStreak = 0;
      }
    }
    p.atkSpeed = weaponSpeedScale(p.style.id, p.bellDance);
    p.attack = p.total = r.span / p.atkSpeed;
    p.chain = p.total + 0.46;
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
    for (const k of ["cool", "flash", "stun", "phaseInv", "whiffStun", "breathPunish", "retreatCool"]) {
      if (o[k] > 0) o[k] = Math.max(0, o[k] - dt);
    }
    if (o.type === 7) {
      // Stationary pulsing Star Core
      o.orbitAngle = (o.orbitAngle || 0) + dt * 2.2;
      return;
    }
    if (o.type === 5 && o.guardBroken > 0) {
      o.guardBroken = Math.max(0, o.guardBroken - dt);
      if (o.guardBroken <= 0) o.shieldUp = true;
    }
    if (o.lift > 0 || o.liftV > 0) {
      o.lift = Math.max(0, (o.lift || 0) + (o.liftV || 0) * dt);
      o.liftV = (o.liftV || 0) - 520 * dt;
      if (o.lift <= 0) {
        o.lift = 0;
        o.liftV = 0;
      }
    }
    if (o.knock > 3) {
      move(z, o, o.force.x * o.knock * dt, o.force.y * o.knock * dt);
      o.knock *= Math.exp(-10 * dt);
    }
    o.recoil = Math.max(0, (o.recoil || 0) - dt);
    if (o.slow > 0) o.slow -= dt;
    if (o.frostImmune > 0) o.frostImmune = Math.max(0, o.frostImmune - dt);
    if (o.frostTimer > 0) {
      o.frostTimer = Math.max(0, o.frostTimer - dt);
      if (o.frostTimer <= 0 && !(o.frozen > 0)) o.frostStacks = 0;
    }
    if (o.burnTimer > 0) {
      o.burnTimer = Math.max(0, o.burnTimer - dt);
      o.burnTick = (o.burnTick || 0) - dt;
      if (o.burnTick <= 0 && o.hp > 0) {
        o.burnTick += 0.5;
        this.damage(o, o.burnDps || 4, false, "burn");
        if (o.hp <= 0) return;
      }
    }
    if (o.frozen > 0) {
      o.frozen = Math.max(0, o.frozen - dt);
      if (o.frozen <= 0) o.frostStacks = 0;
      return;
    }
    if (boss && o.phaseInv > 0) return;
    if (o.stun > 0) return;

    // Boss Phase 2 periodic meteors (never overlapping active breath/rush)
    if (boss && o.phase === 2 && !(o.wind > 0) && !(o.rush > 0)) {
      o.meteorCool = (o.meteorCool || 0) - dt;
      if (o.meteorCool <= 0) {
        this.spawnMeteors(o);
        o.meteorCool = o.trialTier >= 2 ? 3.2 : 4.1;
      }
    }

    // Active dash/rush/pounce/retreat states
    if (o.rush > 0) {
      o.rush -= dt;
      move(z, o, o.aim.x * 860 * dt, o.aim.y * 860 * dt);
      if (d < 81) this.hurt(o.dmg);
      if (o.rush <= 0) o.stun = boss ? 0.95 : 1.3;
      return;
    }
    if (o.type === 4 && o.pounce > 0) {
      o.pounce -= dt;
      move(z, o, o.aim.x * 700 * dt, o.aim.y * 700 * dt);
      if (!o.pounceHit && d < 68) {
        o.pounceHit = true;
        this.hurt(o.dmg);
      }
      if (o.pounce <= 0) {
        if (!o.pounceHit) {
          // Whiffed pounce creates clear counter-attack window
          o.stun = 1.15;
          o.whiffStun = 1.15;
        }
        o.cool = 1.25;
      }
      return;
    }
    if (o.type === 6 && o.retreat > 0) {
      o.retreat -= dt;
      move(z, o, -u.x * 340 * dt, -u.y * 340 * dt);
      return;
    }

    // Telegraph resolution
    if (o.wind > 0) {
      o.wind -= dt;
      if (o.wind <= 0) {
        if (o.mode === "rush") {
          o.rush = 0.44;
          this.emit("fx", "rush", o);
        } else if (o.mode === "pounce") {
          o.pounce = 0.34;
          o.pounceHit = false;
          this.emit("fx", "rush", o);
        } else if (o.mode === "claw") {
          const toP = toward(o, p);
          const dot = toP.x * o.aim.x + toP.y * o.aim.y;
          if (d < o.radius + 10 && dot > 0.25) this.hurt(o.dmg);
          this.emit("fx", "strike", {
            x: o.x + o.aim.x * 90,
            y: o.y + o.aim.y * 90,
          });
        } else if (o.mode === "tail") {
          if (d < o.radius + 10) this.hurt(o.dmg);
          this.emit("fx", "strike", o);
        } else if (o.mode === "breath") {
          this.emit("fx", "breath", o);
          const inSafe = o.safeZone && dist(p, o.safeZone) <= o.safeZone.r + 8;
          const parried =
            p.shield > arts.guard.duration - arts.guard.parry + 1e-9;
          if (inSafe || parried) {
            if (parried) {
              p.shield = 0;
              p.inv = 0.4;
              p.energy = Math.min(100, p.energy + 24);
              this.emit("fx", "parry", p);
            }
            o.stun = Math.max(o.stun || 0, 1.9);
            o.breathPunish = 1.9;
            this.emit("fx", "bossPunish", o);
            this.note("看破吐息 · 抓住反击破绽！");
          } else if (d < 460) {
            this.hurt(Math.round(o.dmg * 1.25));
          }
          o.safeZone = null;
        } else if (o.mode === "nova") {
          const n = o.phase >= 3 || o.trialTier >= 1 ? 16 : 12;
          for (let j = 0; j < n; j++)
            if (j % 4 !== 0) {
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
        } else if (o.mode === "bolt") {
          for (let j = -1; j <= 1; j += 2) {
            const ang = Math.atan2(u.y, u.x) + j * 0.28;
            this.shots.push({
              kind: "homing",
              x: o.x,
              y: o.y,
              vx: Math.cos(ang) * 195,
              vy: Math.sin(ang) * 195,
              speed: 195,
              turn: 1.55,
              d: o.dmg,
              life: 3.2,
            });
          }
          this.emit("fx", "strike", o);
        } else if (o.mode === "sigil") {
          this.hazards.push({
            kind: "sigil",
            x: o.mark.x,
            y: o.mark.y,
            r: 78,
            delay: 1.05,
            maxDelay: 1.05,
            dmg: Math.round(o.dmg * 1.15),
          });
          this.emit("fx", "strike", o.mark);
        } else {
          if (dist(p, o.mark) < o.radius + 8) this.hurt(o.dmg);
          this.emit("fx", "strike", o.mark);
        }
        const cadence = boss && o.trialTier >= 2 ? 0.88 : 1;
        o.cool =
          (boss ? (o.mode === "breath" ? 1.55 : 0.98) : 1.35) * cadence;
      }
      return;
    }

    if (!boss && !this.arena && d > (o.type === 6 ? 380 : 305)) return;
    if (
      !boss &&
      !this.arena &&
      this.s.stage === 6 &&
      dist(p, pos(795, 279)) < 120
    )
      return;

    o.face = u.x > 0 ? -1 : 1;
    const step = o.speed * dt * (o.slow > 0 ? 0.45 : 1);

    // Type 4: 月影狼 (flanking + charged pounce)
    if (o.type === 4) {
      if (o.cool <= 0 && d < 250) {
        o.mode = "pounce";
        o.aim = u;
        o.mark = pos(p.x, p.y);
        o.radius = 64;
        o.duration = o.wind = 0.62;
        return;
      }
      o.strafeTimer = (o.strafeTimer || 0) - dt;
      if (o.strafeTimer <= 0) {
        o.strafeDir = -(o.strafeDir || 1);
        o.strafeTimer = 1.4;
      }
      if (d > 105 && d < 270) {
        // Lateral flanking orbit
        const px = -u.y * o.strafeDir;
        const py = u.x * o.strafeDir;
        move(z, o, (px * 0.85 + u.x * 0.25) * step, (py * 0.85 + u.y * 0.25) * step);
      } else if (d >= 270) {
        move(z, o, u.x * step, u.y * step);
      }
      return;
    }

    // Type 5: 晶甲守卫 (frontal shield tracking + heavy slam)
    if (o.type === 5) {
      o.guardDir = u;
      if (o.cool <= 0 && d < 92) {
        o.mode = "smash";
        o.aim = u;
        o.mark = pos(p.x, p.y);
        o.radius = 74;
        o.duration = o.wind = 0.72;
      } else if (d > 64) {
        move(z, o, u.x * step, u.y * step);
      }
      return;
    }

    // Type 6: 星蚀法师 (keeps distance, short retreat when approached, homing bolts & delayed blast sigils)
    if (o.type === 6) {
      if (d < 155 && !(o.retreatCool > 0)) {
        o.retreat = 0.28;
        o.retreatCool = 2.4;
        return;
      }
      if (o.cool <= 0 && d < 360) {
        o.mode = o.cycle++ % 2 === 0 ? "bolt" : "sigil";
        o.aim = u;
        o.mark = pos(p.x, p.y);
        o.radius = 78;
        o.duration = o.wind = o.mode === "bolt" ? 0.72 : 0.78;
      } else if (d > 275) {
        move(z, o, u.x * step, u.y * step);
      } else if (d < 185) {
        move(z, o, -u.x * step * 0.8, -u.y * step * 0.8);
      }
      return;
    }

    // Type 3: 噬音星龙 3-Phase AI
    if (boss) {
      if (o.cool <= 0 && d < 460) {
        let mode;
        if (o.phase === 1) {
          mode = ["claw", "rush", "tail"][o.cycle++ % 3];
        } else if (o.phase === 2) {
          const seq = o.trialTier >= 1 ? ["claw", "nova", "rush"] : ["claw", "rush", "tail"];
          mode = seq[o.cycle++ % seq.length];
        } else {
          // Phase 3: alternates breath (with clear safe zone), claw, and rush/nova
          const seq = o.trialTier >= 1 ? ["breath", "claw", "nova"] : ["breath", "claw", "rush"];
          mode = seq[o.cycle++ % seq.length];
        }
        o.mode = mode;
        o.aim = u;
        o.mark = pos(p.x, p.y);
        if (mode === "claw") {
          o.radius = 175;
          o.duration = o.wind = 0.78;
        } else if (mode === "tail") {
          o.radius = 158;
          o.duration = o.wind = 0.76;
        } else if (mode === "rush") {
          o.radius = 146;
          o.duration = o.wind = 0.86;
        } else if (mode === "breath") {
          o.radius = 440;
          o.duration = o.wind = 1.45;
          // Clear any active meteors so breath never overlaps with meteors
          this.hazards = this.hazards.filter((h) => h.kind !== "meteor");
          // Place a guaranteed walkable, reachable Safe Zone
          const baseAng = Math.atan2(p.y - o.y, p.x - o.x);
          const candidates = [
            baseAng + 0.85,
            baseAng - 0.85,
            baseAng + 1.4,
            baseAng - 1.4,
          ];
          let sx = p.x,
            sy = p.y;
          for (const a of candidates) {
            const tx = o.x + Math.cos(a) * 165;
            const ty = o.y + Math.sin(a) * 135;
            if (walk(z, tx, ty)) {
              sx = tx;
              sy = ty;
              break;
            }
          }
          o.safeZone = { x: sx, y: sy, r: 96 };
        } else {
          o.radius = 164;
          o.duration = o.wind = 0.88;
        }
      } else if (d > 124) {
        move(z, o, u.x * step, u.y * step);
      }
      return;
    }

    // Classic types 0, 1, 2
    if (o.cool <= 0 && d < 85) {
      o.mode = "smash";
      o.aim = u;
      o.mark = pos(p.x, p.y);
      o.radius = 66;
      o.duration = o.wind = 0.64;
    } else if (d > 60) {
      move(z, o, u.x * step, u.y * step);
    }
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
        // nextWave resets the cast. Let an active Nightfall resolve before that reset.
        if (a.interval > dt) a.interval -= dt;
        else if (!(p.enhanced && p.pulse > 0)) {
          if (a.wave === waves.length) return this.finishArena(true);
          this.nextWave();
        }
      }
    }

    s.clock += dt;
    this.time += dt;
    if (!this.arena && tickBountyTimer(s, dt)) {
      this.note("限时战斗委托已超时 · 可在委托板重新接取");
      this.save();
    }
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
      "counterWarp",
      "victory",
      "brake",
      "bellDance",
    ])
      p[k] = Math.max(0, (p[k] || 0) - dt);
    this.syncWeaponStyle();
    p.starAngle = ((p.starAngle || 0) + dt * 2.8) % (Math.PI * 2);
    if (p.charging) {
      p.charge += dt;
      const nextTier = chargeTierFor(p.charge);
      if (nextTier > p.chargeTier) {
        p.chargeTier = nextTier;
        this.emit("fx", "chargeStage", p, nextTier);
      }
    }

    let x = input.x || 0,
      y = input.y || 0;
    if (p.pulse > 0) {
      p.pulse -= dt;
      if (p.pulse <= 0) {
        p.pulse = 0;
        this.detonate();
      }
    }
    if (p.bufferDash && !p.cool) {
      this.buf = 0;
      this.command("dash", { x, y });
    }
    if (p.bufferSkill && !p.skill) this.command("skill");
    if ((x || y) && !p.dash) p.dir = unit(x, y);
    if (x || y) this.stop();
    else if (this.path.length) {
      const a = this.path[0],
        o = this.target;
      if (o && dist(p, o) < 87) {
        if (o.type !== undefined) {
          this.stop();
          this.buf = 0.18;
        } else this.interact(o);
        return;
      }
      if (dist(p, a) <= Math.max(3, dt * 355)) {
        // Follow checked waypoints exactly. Coasting can cut across the pier inlet.
        if (walk(s.zone, a.x, a.y)) {
          p.x = a.x;
          p.y = a.y;
        }
        p.vx = p.vy = 0;
        this.path.shift();
        if (!this.path.length && o?.hp > 0) this.go(o);
      } else ({ x, y } = toward(p, a));
    }

    const st = stats(s);
    if (p.queuedArt && canUseArt(p, p.queuedArt))
      this.beginArt(p.queuedArt, p.queuedDir);
    const thrust = p.art === "pierce";
    this.updateArts(dt, st);
    if (
      !p.art &&
      !p.charging &&
      !p.bufferDash &&
      (input.attack || this.buf > 0) &&
      !p.dash &&
      !p.attack &&
      !p.cast
    )
      this.swing(x || y ? { x, y } : null);
    this.buf -= dt;

    let speed = thrust
      ? 0
      : p.charging
        ? 124 * st.speedMult
        : p.art
          ? 96
          : (p.attack ? (p.hit ? 82 : 148) : p.cast ? 120 : 258) * st.speedMult;
    const prevSpeed = Math.hypot(p.vx, p.vy);
    if (x || y) {
      const u = unit(x, y);
      if (!p.attack && !p.dash && !thrust) {
        p.dir = u;
        if (Math.abs(u.x) > 0.1) p.face = Math.sign(u.x);
      }
      if (Math.hypot(x, y) > 1) {
        x = u.x;
        y = u.y;
      }
    } else if (prevSpeed > 150 && !p.dash) {
      p.brake = 0.14;
    }

    // Tuned 30–60 ms start and 30–50 ms stop responsiveness (zero lingering slide).
    const k = this.path.length ? 1 : 1 - Math.exp(-dt * (x || y ? 42 : 58));
    p.vx += (x * speed - p.vx) * k;
    p.vy += (y * speed - p.vy) * k;
    if (!(x || y) && Math.hypot(p.vx, p.vy) < 4) {
      p.vx = 0;
      p.vy = 0;
    }

    if (p.dash) {
      const f = p.dash / 0.165;
      const dSpeed = 320 + 860 * f;
      move(s.zone, p, p.leap.x * dSpeed * dt, p.leap.y * dSpeed * dt);
      p.vx = p.vy = 0;
    }

    const strike = strikes[p.combo];
    const hitTime = strike.hit / (p.atkSpeed || 1);
    if (p.attack && p.hit) {
      const u = Math.max(0, Math.min(1, (p.total - p.attack) / hitTime));
      const v = Math.max(0, Math.min(1, (p.total - p.attack + dt) / hitTime));
      const step = p.step * ((1 - u) ** 2 - (1 - v) ** 2);
      move(s.zone, p, p.aim.x * step, p.aim.y * step);
    }

    if (p.attack && p.hit && p.total - p.attack + dt >= hitTime) {
      let connected = false;
      p.hit = false;
      const wId = p.style?.id || "frost";
      const bellPiercing = wId === "bell" && p.bellDance > 0;
      const wide = strike.aoe || strike.finisher;
      const reachBoost = (st.starfrost4 ? 22 : 0) + (bellPiercing ? 26 : 0);
      this.emit("fx", "cut", p);
      for (const o of this.mobs) {
        const u = toward(p, o);
        const dot = u.x * p.aim.x + u.y * p.aim.y;
        const angleOk =
          wide ||
          (bellPiercing
            ? dot > -0.45
            : strike.pierce
              ? dot > 0.25
              : dot > -0.32);
        if (
          o.hp > 0 &&
          dist(p, o) < strike.reach + reachBoost + o.size * 0.25 &&
          angleOk
        ) {
          connected = true;
          const gearCrit = st.critRate > 0 && Math.random() < st.critRate;
          const critical =
            strike.finisher || p.buff > 0 || p.precise || gearCrit;
          let dmg = Math.round(
            st.atk *
              strike.power *
              (bellPiercing ? 1.15 : 1) *
              (p.precise ? 1.35 : 1) *
              (p.buff > 0 ? 2 : 1) *
              (gearCrit && !strike.finisher && !p.precise && p.buff <= 0
                ? 1.4
                : 1),
          );
          const wasFrozen = o.frozen > 0;
          this.damage(o, dmg, critical, "sword", strike.lift || 0, {
            swingSerial: this.swingSerial,
            weight: strike.weight || 1,
            finisher: !!strike.finisher,
            hitStun: strike.hitStun || 0.14,
            knockMult: strike.knockMult || 1,
          });
          // Module A weapon passives (strictly non-recursive, independent damage sources)
          if (wId === "frost" && o.hp > 0 && !wasFrozen) {
            this.applyFrost(o, st);
          } else if (wId === "bell" && p.precise && o.hp > 0) {
            const echoDmg = Math.max(4, Math.round(dmg * 0.55));
            this.emit("fx", "echo", p, o);
            this.damage(o, echoDmg, false, "echo");
          } else if (
            wId === "night" &&
            p.starSwordSwingSerial !== this.swingSerial
          ) {
            p.starSwordSwingSerial = this.swingSerial;
            if (p.starSwords < STAR_SWORD_MAX) {
              p.starSwords++;
              this.emit("fx", "starGain", p, p.starSwords);
            }
          }
          // Starfrost 4-piece visible bonus ice-shard follow-up damage.
          if (st.starfrost4 && o.hp > 0) {
            this.damage(o, Math.max(3, Math.round(st.atk * 0.3)), false, "pet");
          }
        }
      }
      if (wId === "night" && strike.finisher && p.starSwords > 0) {
        this.launchStarSwords(st);
      }
      if (connected) p.buff = 0;
    }

    const dx = p.vx * dt,
      dy = p.vy * dt;
    const ox = p.x,
      oy = p.y;
    if (dx || dy) move(s.zone, p, dx, dy);
    const foot = advanceGait(p.gait, p.x - ox, p.y - oy, dt);
    p.run = p.gait.speed > 0.025;
    if (foot && !p.attack && !p.art && !p.dash && !p.cast)
      this.emit("fx", "step", p, s.zone);
    if (p.run) {
      p.travel += Math.hypot(p.x - ox, p.y - oy);
      this.rustleCool = Math.max(0, this.rustleCool - dt);
      if (this.rustleCool <= 0) {
        const patches = grassPatches[s.zone] || [];
        for (const gp of patches) {
          if (dist(p, gp) < gp.r) {
            this.rustleCool = 0.26;
            this.emit("fx", "rustle", p);
            break;
          }
        }
      }
    }

    // Interruptible Mira patrol in Bellvale Town (pauses immediately when Lumi approaches).
    if (s.zone === 0 && !this.arena) {
      const mira = this.mira,
        mx = mira.x,
        my = mira.y;
      if (mira && dist(mira, p) > 135) {
        if (this.miraWait > 0) {
          this.miraWait -= dt;
        } else {
          const wp = miraPatrol[this.miraIdx % miraPatrol.length];
          if (dist(mira, wp) < 8) {
            this.miraIdx = (this.miraIdx + 1) % miraPatrol.length;
            this.miraWait = 2.6;
          } else {
            const u = toward(mira, wp);
            move(0, mira, u.x * 36 * dt, u.y * 36 * dt);
          }
        }
      }
      if (advanceGait(mira.gait, mira.x - mx, mira.y - my, dt, 88, 23))
        this.emit("fx", "step", mira, 0);
    }

    const bird = this.bird;
    if (bird) {
      const x = bird.x,
        y = bird.y;
      if (dist(p, bird) > 128) {
        const target = birdPatrol[bird.waypoint];
        if (bird.wait > 0) bird.wait -= dt;
        else if (dist(bird, target) < 6) {
          bird.wait = 1.8;
          bird.waypoint = (bird.waypoint + 1) % birdPatrol.length;
        } else {
          const u = toward(bird, target);
          move(s.zone, bird, u.x * 60 * dt, u.y * 60 * dt);
        }
      }
      advanceGait(bird.gait, bird.x - x, bird.y - y, dt, 84, 26);
    }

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
          const prevHp = s.hp;
          const healAmt = 7 + s.bonds[1] * 2;
          s.hp = Math.min(st.max, s.hp + healAmt);
          if (s.bonds[1] >= 5) p.cool = 0;
          this.emit("fx", "heal", p, Math.max(0, s.hp - prevHp));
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
      if (b.kind === "starsword") {
        if (
          !b.target ||
          b.target.hp <= 0 ||
          !this.mobs.includes(b.target)
        ) {
          const live = this.mobs.filter((m) => m.hp > 0);
          b.target = live.length ? nearest(b, live) : null;
          if (!b.target) {
            b.life = 0;
            continue;
          }
        }
        const u = toward(b, b.target);
        const spd = b.speed || 640;
        b.x += u.x * spd * dt;
        b.y += u.y * spd * dt;
        if (dist(b, b.target) < 24) {
          b.life = 0;
          if (b.target.hp > 0) {
            this.emit("fx", "starHit", b.target);
            this.damage(b.target, b.d, false, "starsword");
          }
        }
      } else if (b.target) {
        if (b.target.hp <= 0) {
          b.life = 0;
          continue;
        }
        const u = toward(b, b.target);
        b.x += u.x * 490 * dt;
        b.y += u.y * 490 * dt;
        if (dist(b, b.target) < 18) {
          b.life = 0;
          this.damage(b.target, b.d, false, "pet");
        }
      } else if (b.kind === "homing") {
        const curAng = Math.atan2(b.vy, b.vx);
        const tgtAng = Math.atan2(p.y - b.y, p.x - b.x);
        let diff = tgtAng - curAng;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const maxTurn = (b.turn || 1.55) * dt;
        const nextAng = curAng + Math.max(-maxTurn, Math.min(maxTurn, diff));
        const spd = b.speed || 195;
        b.vx = Math.cos(nextAng) * spd;
        b.vy = Math.sin(nextAng) * spd;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (dist(b, p) < 30) {
          b.life = 0;
          this.hurt(b.d);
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
    if (this.hazards.length) {
      let hAlive = 0;
      for (const h of this.hazards) {
        h.delay -= dt;
        if (h.delay <= 0) {
          if (dist(p, h) <= h.r + 10) this.hurt(h.dmg);
          this.emit("fx", h.kind === "meteor" ? "meteorHit" : "sigilHit", h);
        } else {
          this.hazards[hAlive++] = h;
        }
      }
      this.hazards.length = hAlive;
    }
    let alive = 0;
    for (const m of this.mobs) if (m.hp > 0) this.mobs[alive++] = m;
    this.mobs.length = alive;
    alive = 0;
    for (const b of this.shots) if (b.life > 0) this.shots[alive++] = b;
    this.shots.length = alive;
    while (this.queue.length && this.queue[0].at < this.time) {
      const a = this.queue.shift();
      this.spawn(a.type, a.x, a.y);
    }
  }
}

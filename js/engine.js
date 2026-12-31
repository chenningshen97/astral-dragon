import {spawn250,tactics250,read250,collapse250} from "./tactics250.js";
import {relicDrop250} from "./relic250.js";
import {direct250,factor250,drain250,ward250,armour250} from "./combat250.js";
import {ground241,flowCommand241,flowStep241} from "./flowGround241.js";
import {stepEve222} from "./iceAlly222.js";
import {groundStrike230,masteryGain} from './mastery230.js';
import {echo230,dash222,behind222,crest222,contact222,edge222,lock222} from "./melee222.js";
import {vault221,lockCounter221,flashStrike221,connect221,step221,brace221,tactics221,read221} from "./ground221.js";
import {advance220,blood220,branch220,perfect220,relay220,release220,returnTick220,sendBack220,starHit220} from "./starBattle220.js";
import {earnStar220} from "./stars220.js";
import {setupDepth,syncDepth,tickDepth,depthHit,dreamWake219,mirrorReady,dragonLoot219,eliteLoot219} from "./depth219.js";
import {gainBond,protect,defend,advanceFusion} from "./pact218.js";
import {tideFollow} from "./tideAlly219.js";
import {spiritStep,guardSpirit} from "./spiritAI217.js";
import {spiritKill,soothe} from "./spirits217.js";
import {recordMirror} from "./mirror217.js";
import {bindForge, creditStrike, forgeStage} from "./forge217.js";
import {resetDuel,tickDuel,duelHit,duelHurt,duelAI,partyCombo,duelBlocked} from "./duel2.js";
import {skyGoal, tickSky} from "./sky2.js";
import {encounterHit21,reflect21} from "./duel2Lords.js";
import { ringGapHalf } from "./arsenal.js";
import {initArms,equipForm,adaptSwing,formStrike,tickForms,disciplineHit,crownHit,rewardGuard,beginTechnique,evolveCub,finale,release21} from "./forms.js";
import {tickRun,tickCross,visitRoad,expeditionHit,trailSite,lordCast} from "./expedition.js";
import {remember,bitFor} from "./travel.js";
import {buddyState,commandCub,tickBuddy,cancelPose} from "./bond.js";
import { prepareNian, beginNian, finishNian, checkNian, tickNian, nianDamage } from "./nianBattle.js";
import { WILD_SITES, showerWait, visitWild, wildVisible, wildTarget } from "./wild.js";
import { ECHOES, echoVisible, advanceEcho, echoWait } from "./encounters.js";
import { skyTime, weatherAt } from "./weather.js";
import { settleResident, tickResidents, snowTrail, stepInSnow } from "./residents.js";
import { lessons, setupLesson, tickLesson, recordLessonHit, tutorTurn } from "./trials.js";
import { makeFormation, updateFormation } from "./starBlades.js";
import { newRating, rate, tickRating, interruptRating, rewardStyle, tickWeapon } from "./resonance.js";
import {contact242} from "./tempo242.js";
import {brace, applyPoise, updateReaction, giant, actionable, executable, pursueTarget, startFollow, advanceFollow, extendAir, counterMark, cancelFollow, clearBreak, visible, RETURN_TIME} from "./impact.js";
import {
  DEFAULT_DIFFICULTY,
  DIFFICULTY_IDS,
  getDifficultyPreset,
  computeMobStats,
  rollEliteMutation,
  ELITE_AFFIXES,
} from "./difficulty.js";
import { dragonEncounter, dragonDamageLimit, breathShelter, echoRing } from "./starDragon.js";
import {
  strikes,
  SWORD_WAVE_LIFE,
  SWORD_WAVE_SPEED,
  dragonStrikes,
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
  computeLungeStep,
  sweetSpot,
  clearDodge,
  BOSS_PHASE2_HP,
  BOSS_PHASE3_HP,
  BOSS_FINISHER_HP,
} from "./combat.js";
import {
  DRAGON_MATERIALS,
  DRAGON_STAGES,
  FLY_MAX_STAMINA,
  FLY_DRAIN_PER_SEC,
  FLY_RECOVER_PER_SEC,
  FLY_MIN_TAKEOFF,
  AVATAR_BASE_DURATION,
  AVATAR_MAX_CHARGE,
  getDragonStageDef,
  dragonAbilities,
  evolveDragon,
  setDragonAppearance,
  grantMaterial,
  completeEvolutionTrial,
  ensureDragon,
} from "./dragon.js";
import {
  WORLD_SOUNDS,
  syncSoundscape,
  claimSoundReward as claimSoundRewardState,
} from "./soundscape.js";
import {
  allocateTalent as allocateTalentState,
  resetTalents as resetTalentsState,
  switchTalentPreset as switchTalentPresetState,
} from "./talents.js";
import {
  BOND_MAX,
  COMBO_COOLDOWN,
  COMPANION_PROFILES,
  addBond,
  giveCompanionGift,
  buyGift as buyGiftState,
  isComboUnlocked,
  createBanterState,
  triggerBanter,
} from "./companions.js";
import {
  AWAKENING_CHAPTERS,
  AWAKENING_NODES,
  AWAKENING_SIDES,
  AWAKENING_SIDE_KEYS,
  PUZZLE_SEQUENCE,
  ensureAwakening,
  isAwakeningUnlocked,
  currentAwakeningNode,
} from "./awakening.js";
import {
  stats,
  changeBuild,
  gain,
  improve,
  scenes,
  tales,
  taleKeys,
  activeTale,
  postGameSide,
  HINT_TEXTS,
  sanitizeHintState,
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
import { newGait, advanceGait, travelStride } from "./motion.js";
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
  canFlyAt,
  getSurfaceType,
  route,
  dist,
  toward,
  move,
  spawns,
  places,
  OVERLAND_GATE, SPRING_FAIR,
  unit,
  pos,
  explorationDefs,
  skySecretDefs,
  grassPatches,
  exitToward,
} from "./world.js";

export const ARENA_MODES = Object.freeze({
  waves: { id: "waves", name: "经典三波", desc: "原版三波试剑，通关获得冒险奖励" },
  normal: { id: "normal", name: "普通怪训练", desc: "动态成长普通怪，练习挑空追击与完整连招" },
  elite: { id: "elite", name: "精英怪训练", desc: "晶甲守卫与随机词缀变异精英，练习破盾破韧" },
  boss: { id: "boss", name: "Boss 挑战", desc: "直面四阶段噬音星龙，演练星核、扫射与打断终结" },
  dummy: { id: "dummy", name: "无限木桩", desc: "无限生命训练木桩，可挑飞、破韧、冻结并实时测 DPS" },
});
export const ARENA_MODE_IDS = Object.freeze(["waves", "normal", "elite", "boss", "dummy"]);

export const nearest = (a, arr) =>
  arr.reduce((b, o) => (!b || dist(a, o) < dist(a, b) ? o : b), null);

const nearestAlive = (a, arr) => {
  let best = null;
  let bestD = Infinity;
  for (let i = 0; i < arr.length; i++) {
    const o = arr[i];
    if (!(o.hp > 0)) continue;
    const d = dist(a, o);
    if (d < bestD) {
      bestD = d;
      best = o;
    }
  }
  return best;
};

const PLAYER_TIMERS = Object.freeze([
  "inv",
  "buff",
  "dash",
  "quickCharge",
  "preciseFlash",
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
  "landTimer",
  "breathCool",
  "enchantTimer",
  "aegisCool",
  "aegisBuff",
  "immortalCool",
  "comboCool",
  "hitTimer",
  "knockbackTimer",
  "counterAnim",
  "restTimer",
  "airRaid",
  "chargeRelease",
  "slow",
]);

export const mobDefs = [
  [58, 89, 9, 72], // 0: 梦魇史莱姆
  [80, 130, 12, 88], // 1: 梦魇幽灵
  [136, 76, 18, 90], // 2: 梦魇重影
  [1200, 94, 24, 178], // 3: 噬音星龙 (Boss)
  [92, 142, 14, 84], // 4: 月影狼
  [152, 74, 18, 96], // 5: 晶甲守卫
  [86, 98, 15, 86], // 6: 星蚀法师
  [115, 0, 0, 56], // 7: 噬音星核
  [1480, 128, 28, 138], // 8: 镜渊星影 (专属觉醒试炼 Boss)
  [9999999, 0, 0, 92], // 9: 星庭训练木桩
];
const mobSprites = [3, 4, 5, 6, 4, 5, 3, -1, 5, 5];
const mobXp = [18, 24, 36, 130, 32, 42, 38, 0, 220, 0];
const mobCoins = [14, 20, 26, 180, 24, 32, 28, 0, 280, 0];

// Keep old journal/shortcut ids as destinations, never as town fixtures.
const trailHeads = new Map([
  ["overland", "zone0"], ["cottage", "room"], ["blossom", "flowers"], ["farmland", "farm"],
]);
const RESIDENT_KEYS = ["mira", "fox", "bird"];

export class Game {
  constructor(s, emit = () => {}, opts = null) {
    this.s = s;
    this.emit = emit;
    this.difficulty = DIFFICULTY_IDS.includes(opts?.difficulty)
      ? opts.difficulty
      : DEFAULT_DIFFICULTY;
    this.time = 0;
    this.rustleCool = 0;
    this.load(s.zone);
  }

  inCombat() {
    if (this.nian) return !this.nian.finished;
    if (this.trial || this.evoTrial) return true;
    if (this.arena && !this.arena.finished && this.arena.mode !== "dummy") {
      return this.mobs.some((m) => m.hp > 0 && !m.isDummy);
    }
    if (!this.p) return false;
    for (const m of this.mobs) {
      if (!(m.hp > 0) || m.isDummy || (m.duel?.wild && !m.duel.awake)) continue;
      if (m.type === 3 || m.type === 8) return true;
      if (m.hp < m.max || m.wind > 0 || m.rush > 0 || m.pounce > 0 || dist(this.p, m) < 320) {
        return true;
      }
    }
    return false;
  }

  setDifficulty(id, force = false) {
    if (!DIFFICULTY_IDS.includes(id)) return { ok: false, reason: "无效的世界难度" };
    if (!force && this.difficulty !== id && this.inCombat()) {
      return { ok: false, reason: "战斗期间禁止切换世界难度，脱战后再试" };
    }
    this.difficulty = id;
    return { ok: true, preset: getDifficultyPreset(id) };
  }

  load(zone, from, lunar=false) {
    this.run199=null; this.crossing=null;this.duel=null;this.traverse2=null;this.visit2=null;this.room2=null;
    this.mira = this.fox = this.bird = null;
    this.miraIdx = 0;
    this.miraWait = 2;
    this.snowTrail = snowTrail();
    this.nian=null;
    this.wildScene = null;
    const s = this.s;
    s.zone = zone;
    // Town is a rest stop on both travel and resume. Leave KO to revive()
    // and keep field injuries, including saves made during challenges.
    if (s.hp > 0) {
      const max = stats(s).max;
      s.hp = zone === 0 ? max : Math.min(s.hp, max);
    }
    if(zone>=7)s.sky.visited|=1<<(zone-7);
    else if(zone>=4&&s.odyssey)s.odyssey.visited|=bitFor(zone);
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
      blades: makeFormation(), rating: newRating(), drawn: 0, peace: 3, finishPose: false, salute: 0,
      buff: 0,
      counterTarget: null,
    };
    initFighter(this.p);
    this.p.ars=initArms(s);
    this.flow241=ground241(this);this.unionCheck241=0;
    setupDepth(this);this.tideAlly=this.sunAlly=null;
    this.strides217=null;this.spirit=null;
    this.fusion218=this.care218=null;this.gain218=this.shield218=this.guard218=0;
    this.p.buddy=buddyState();this.p.mounted=false;this.cub=null;
    cancelFollow(this.p);
    const dAb = dragonAbilities(s);
    this.p.dashCharges = dAb.maxDashCharges;
    this.p.dashRecharge = 0;
    this.p.flyStamina = FLY_MAX_STAMINA;
    this.artSerial = 0;
    this.waveSerial = 0;
    this.swingSerial = 0;
    this.p.weaponId = this.activeWeaponStyle().id;
    if (this.attackBufferSec) this.p.attackBufferSec = this.attackBufferSec;
    this.arena = null;
    bindForge(this);
    this.evoTrial = null;
    this.pet = { x: spawn.x - 65, y: spawn.y + 20, cool: 0, shieldCool: 0, scanCool: 0 };
    this.petHint = null;
    if (!this.banter) this.banter = createBanterState();
    else this.banter.activeTimer = 0;
    this.mobs = [];
    this.shots = [];
    this.hazards = [];
    this.domains = [];
    this.darkNight = false;
    this.queue = [];
    this.path = [];
    this.guiding = false;
    this.target = null;
    this.buf = 0;
    this.seq = 0;
    this.puzzleSeq = 0;
    this.trial = false;
    this.ko = false;
    this.bossReport = null;
    this.lastBossReport = null;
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
    if (zone === 2 && s.stage === 8 && !lunar) this.spawn(3, 754, 504);
    if (zone === 2 && this.mobs[0]) this.mobs[0].cool = 1.8;
    resetDuel(this);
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
    syncDepth(this);
    const w = this.activeWeapon();
    this.p.relic219=w?.name==="沧海遗梦"&&w?.vfxStyle==="frost";this.p.wake219=!!w?.wake;
    this.p.tempering=forgeStage(w?.enhance);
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
    const w = this.activeWeapon();
    this.p.relic219=w?.name==="沧海遗梦"&&w?.vfxStyle==="frost";this.p.wake219=!!w?.wake;
    this.p.tempering = forgeStage(w?.enhance);
    const style = weaponStyle(w);
    if (this.p.weaponId !== style.id) {
      this.onWeaponChange();
    } else {
      this.p.style = style;
      this.p.tier = weaponTier(w?.rarity);
    }
  }

  setAttackBufferMs(ms) {
    const clamped = Math.min(150, Math.max(100, Number(ms) || 130));
    this.attackBufferSec = clamped / 1000;
    if (this.p) this.p.attackBufferSec = this.attackBufferSec;
  }

  spawn(type, x, y, extra = null) {
    const [, baseSpeed, , size] = mobDefs[type] || mobDefs[0];
    const trialTier = type === 3 && this.trial ? (this.s.trial || 0) + 1 : 0;
    const isStoryRequired =
      extra?.storyFixed ||
      extra?.noMutate ||
      (this.s.zone === 1 && this.s.stage <= 4) ||
      !!this.evoTrial ||
      !!this.arena ||
      !!extra?.isSplitChild ||
      !!extra?.isMirrorClone;
    const mode =
      extra?.mode ||
      (type === 9
        ? "dummy"
        : extra?.isSplitChild
          ? "splitChild"
          : this.arena
            ? "arena"
            : this.evoTrial
              ? "evoTrial"
              : type === 8
                ? "awakeningBoss"
                : trialTier > 0
                  ? "trialBoss"
                  : type === 3
                    ? "storyBoss"
                    : "wild");

    const mut = extra?.isSplitChild
      ? { isElite: false, affixes: [] }
      : extra?.affixes
        ? { isElite: true, affixes: [...extra.affixes] }
        : rollEliteMutation({
            type,
            level: this.s.level,
            difficultyId: this.difficulty,
            allowMutation: !isStoryRequired && mode === "wild",
            forceElite: !!extra?.forceElite,
          });

    const snap = computeMobStats({
      type,
      level: this.s.level,
      heroStats: stats(this.s),
      difficultyId: this.difficulty,
      mode,
      trialTier,
      evoStage: this.evoTrial?.stageId || 0,
      isElite: mut.isElite,
      affixes: mut.affixes,
      baseSpeed,
    });

    const m = {
      x,
      y,
      type,
      size: mut.isElite ? Math.round(size * 1.12) : extra?.isSplitChild ? Math.round(size * 0.78) : size,
      home: pos(x, y),
      hp: snap.max,
      max: snap.max,
      speed: snap.speed,
      dmg: snap.dmg,
      cadence: snap.cadence,
      xpReward: snap.xp,
      coinReward: snap.coins,
      rewardMult: snap.rewardMult,
      difficultyId: snap.difficultyId,
      lockedLevel: snap.lockedLevel,
      isElite: snap.isElite,
      affixes: snap.affixes,
      displayName: snap.displayName,
      isDummy: !!snap.isDummy,
      isSplitChild: !!extra?.isSplitChild,
      poiseLocked: true,
      poiseMax: snap.poiseMax,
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
      starfireCool: 0.8,
      affixFrenzy: false,
    };
    if (type === 0) {
      // 梦魇史莱姆: jump leap pounce + shockwave landing
      m.leap = 0;
      m.leapFrom = null;
      m.leapTo = null;
      m.leapDur = 0;
    } else if (type === 1) {
      // 梦魇幽灵: lateral strafe + telegraphed flank blink
      m.strafeDir = this.mobs.length % 2 ? 1 : -1;
      m.strafeTimer = 1.2;
      m.blinkCool = 2.6;
    } else if (type === 4) {
      // 月影狼
      m.strafeDir = this.mobs.length % 2 ? 1 : -1;
      m.strafeTimer = 1.4;
      m.pounce = 0;
      m.pounceHit = false;
      m.pounceChain = 0;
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
      m.challenge = snap.challenge;
      m.hp = m.max;
      m.nightSeal = false;
      m.remoteClaw = false;
      m.phase = 1;
      m.phase2Done = false;
      m.phase3Done = false;
      m.finalPhase = false;
      m.frenzy = false;
      m.abyssCracks = false;
      m.phaseInv = 0;
      m.coreShield = false;
      m.meteorCool = 0;
      m.safeZone = null;
      m.breathPunish = 0;
      m.finisherReady = false;
      m.finisherNotified = false;
      m.finisherCastDone = false;
      m.finisherCool = 0;
      m.finisherWeakHp = 0;
      m.finisherWeakMax = 0;
      m.finisherWindow = 0;
      m.clawSeq = 0;
      m.clawCount = 0;
      m.delayedStrike = false;
      m.rushChain = 0;
      m.fanSweep = 0;
      m.fanSweepDur = 0;
      m.fanSweepStart = 0;
      m.fanSweepSpan = 0;
      m.fanSweepAng = 0;
      m.fanSweepRadius = 290;
      m.fanSweepTick = 0;
      m.ringGapAngle = 0;
      m.ringWave2 = 0;
      m.trialTier = trialTier;
      m.coresLeft = 0;
      if (m.challenge) {
        m.cycle = 1; // Open with a charge; sidestep and punish from the inside.
        m.anchorX = this.p.x;
        m.anchorY = this.p.y;
        m.anchorTime = 0;
      }
    } else if (type === 7) {
      // 噬音星核
      m.isCore = true;
      m.bossRef = extra?.bossRef || null;
      m.orbitAngle = extra?.orbitAngle || 0;
    } else if (type === 8) {
      // 镜渊星影 (Dedicated 1.5.0 Awakening Boss, upgraded to 4-phase cadence in 1.5.5)
      m.challenge = true;
      m.phase = 1;
      m.mirrorPhase2 = false;
      m.mirrorPhase3 = false;
      m.finalPhase = false;
      m.frenzy = false;
      m.abyssCracks = false;
      m.finisherReady = false;
      m.finisherNotified = false;
      m.finisherCastDone = false;
      m.finisherCool = 0;
      m.finisherWeakHp = 0;
      m.finisherWeakMax = 0;
      m.finisherWindow = 0;
      m.clawSeq = 0;
      m.fanSweep = 0;
      m.fanSweepDur = 0;
      m.fanSweepStart = 0;
      m.fanSweepSpan = 0;
      m.fanSweepAng = 0;
      m.fanSweepRadius = 255;
      m.fanSweepTick = 0;
      m.ringGapAngle = 0;
      m.ringWave2 = 0;
      m.phaseInv = 0;
      m.isAwakeningBoss = true;
    }
    brace(m, snap.poiseMax);
    if ((type === 3 || type === 8) && !extra?.tutor && !extra?.nian) {
      m.parts={horn:6,mail:9};
      this.startBossReport(m);
    }
    crest222(this,m);
    spawn250(this,m,mode,extra);
    this.mobs.push(m);
    return m;
  }

  summonStarCores(boss) {
    const z = this.s.zone;
    const baseHp = Math.max(85, Math.round(boss.max * (boss.challenge ? 0.059 : 0.065)));
    boss.coreShield = true;
    boss.coresLeft = 3;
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
      clearBreak(o);
      o.phase = 3;
      o.frenzy = true;
      o.cycle = 0;
      o.stun = 0;
      o.nightSeal = o.challenge;
      o.phaseInv = 0.65;
      o.coreShield = false;
      for (const m of this.mobs) {
        if (m.type === 7) m.hp = 0;
      }
      o.wind = 0;
      o.rush = 0;
      o.fanSweep = 0;
      o.safeZone = null;
      this.hazards = this.hazards.filter((h) => h.kind !== "meteor" && h.kind !== "echoRing" && h.kind !== "brand");
      o.cool = 0.65;
      this.darkNight = true;
      this.emit("fx", "bossPhase3", o);
      this.note((this.run199?.name||"噬音星龙")+"进入深渊狂暴 · 寻找安全区与环形缺口！");
    } else if (ratio <= BOSS_PHASE2_HP && !o.phase2Done) {
      o.phase2Done = true;
      o.phase = 2;
      clearBreak(o);
      o.cycle = 0;
      o.stun = 0;
      this.hazards = this.hazards.filter(h => h.kind !== "echoRing");
      o.phaseInv = 0.65;
      o.wind = 0;
      o.rush = 0;
      o.fanSweep = 0;
      o.cool = 0.95;
      o.meteorCool = 2.2;
      this.summonStarCores(o);
      this.emit("fx", "bossPhase2", o);
      this.note("星核降临 · 摧毁三颗星核破除减伤护盾！");
    }
    if (ratio <= BOSS_FINISHER_HP && !o.finisherReady) {
      o.finisherReady = true;
      o.finalPhase = true;
      o.phase = 4;
      o.frenzy = true;
      o.abyssCracks = true;
      o.finisherCool = 0;
      if (!o.finisherNotified) {
        o.finisherNotified = true;
        this.emit("fx", "finisherReady", o);
        this.note("终结阶段 · 龙翼展开，破韧或星反可打断终结蓄力！");
      }
    }
  }

  checkMirrorBossPhase(o) {
    if (!o || o.type !== 8 || o.hp <= 0) return;
    const ratio = o.hp / o.max;
    if (ratio <= BOSS_PHASE3_HP && !o.mirrorPhase3) {
      clearBreak(o);
      o.mirrorPhase2 = true;
      o.mirrorPhase3 = true;
      o.phase = 3;
      o.frenzy = true;
      o.phaseInv = 0.5;
      o.wind = 0;
      o.rush = 0;
      o.fanSweep = 0;
      o.cool = 0.6;
      this.emit("fx", "bossPhase3", o);
      this.note("镜渊星影进入三阶「镜渊狂暴」· 攻速提升！");
    } else if (ratio <= BOSS_PHASE2_HP && !o.mirrorPhase2) {
      clearBreak(o);
      o.mirrorPhase2 = true;
      o.phase = 2;
      o.phaseInv = 0.5;
      o.wind = 0;
      o.rush = 0;
      o.fanSweep = 0;
      o.cool = 0.7;
      // Summon 2 Mirror Reflections
      const c1 = this.spawn(1, Math.max(220, o.x - 130), o.y + 40, { noMutate: true });
      const c2 = this.spawn(1, Math.min(1300, o.x + 130), o.y + 40, { noMutate: true });
      c1.isMirrorClone = c2.isMirrorClone = true;
      c1.hp = c1.max = Math.max(80, Math.round(o.max * 0.1));
      c2.hp = c2.max = Math.max(80, Math.round(o.max * 0.1));
      this.emit("fx", "bossPhase2", o);
      this.note("镜渊星影进入二阶「镜渊共鸣」· 击破镜面分身！");
    }
    if (ratio <= BOSS_FINISHER_HP && !o.finisherReady) {
      o.finisherReady = true;
      o.finalPhase = true;
      o.phase = 4;
      o.frenzy = true;
      o.abyssCracks = true;
      o.finisherCool = 0;
      if (!o.finisherNotified) {
        o.finisherNotified = true;
        this.emit("fx", "finisherReady", o);
        this.note("镜渊终结阶段 · 破韧或星反打断终结蓄力！");
      }
    }
  }

  interruptBossFinisher(o, force = false) {
    if (!o || o.mode !== "abyssFinisher" || (!force && !(o.wind > 0))) return false;
    o.wind = 0;
    o.mode = "idle";
    o.finisherWeakHp = 0;
    o.finisherCool = 11.5;
    o.stun = Math.max(o.stun || 0, 3.0);
    o.finisherWindow = 3.2;
    this.emit("fx", "finisherInterrupt", o);
    this.note("✦ 终结蓄力打断 · 终结输出窗口开启！");
    return true;
  }

  fireGappedRing(o, speed = 175, phaseShift = 0) {
    const count = o.trialTier >= 1 || getDifficultyPreset(this.difficulty).nightmareAI ? 20 : 16;
    const gapA = o.ringGapAngle || 0;
    const shattered=o.parts?.horn===0;
    if(shattered)speed*=.76;
    const gapHalf=ringGapHalf(o);
    for (let j = 0; j < count; j++) {
      const ang = (j * Math.PI * 2) / count + phaseShift;
      const d1 = Math.abs(Math.atan2(Math.sin(ang - gapA), Math.cos(ang - gapA)));
      const d2 = Math.abs(Math.atan2(Math.sin(ang - (gapA + Math.PI)), Math.cos(ang - (gapA + Math.PI))));
      if (d1 < gapHalf || d2 < gapHalf) continue;
      this.shots.push({
        owner:o,
        x: o.x,
        y: o.y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        d: Math.round(o.dmg * 1.05),
        life: 3.8,
      });
    }
  }

  // Run on the challenge copy of the player's slot. No story progression,
  // world objects or automatic journey timers are active in the square.
  startNian(hard=false) {
    this.load(2,undefined,true);
    this.resetArenaPosition();
    this.objects=[];
    this.clearBossReport();
    const p=this.p,hero=stats(this.s);
    p.x=768;p.y=715;p.dir=pos(0,-1);p.energy=100;
    this.pet.x=p.x-65;this.pet.y=p.y+20;
    this.s.hp=hero.max;
    const boss=this.spawn(3,768,390,{mode:"storyBoss",noMutate:true,nian:true});
    this.nian=prepareNian(boss,hero,!!hard);
    beginNian(this);
    return this.nian;
  }

  spar(mode = "waves") {
    const s = this.s;
    const validMode = ARENA_MODES[mode] ? mode : "waves";
    this.load(2);
    const equipped = this.activeWeapon();
    this.arena = {
      mode: validMode,
      preview: { vfxStyle: weaponStyle(equipped).id, rarity: equipped?.rarity ?? 3, ...(equipped?.wake?{name:equipped.name,wake:true}:{}) },
      wave: 0,
      count: 0,
      elapsed: 0,
      interval: 0,
      finished: false,
      stats: {
        totalDamage: 0,
        maxHit: 0,
        maxCombo: 0,
        combatTime: 0,
        started: false,
      },
    };
    this.clearBossReport();
    this.objects = [];
    this.mobs = [];
    s.hp = stats(s).max;
    this.p.energy = 100;
    this.spawnArenaTarget();
  }

  resetArenaStats() {
    if (!this.arena) return;
    this.arena.stats = {
      totalDamage: 0,
      maxHit: 0,
      maxCombo: 0,
      combatTime: 0,
      started: false,
    };
    this.p.comboHits = 0;
    this.p.rating = newRating();
    this.p.maxCombo = 0;
    this.p.streak = 0;
    this.clearBossReport();
  }

  // ===== 1.5.8 Boss Battle Summary Telemetry & First-Time Mechanic Hints =====
  clearBossReport() {
    this.bossReport = null;
    this.lastBossReport = null;
  }

  startBossReport(boss) {
    if (!boss || (boss.type !== 3 && boss.type !== 8) || boss.tutor) return null;
    const isMirror = boss.type === 8;
    const name = isMirror
      ? "镜渊星影"
      : this.trial
        ? `噬音星龙 · 第 ${(this.s.trial || 0) + 1} 重`
        : this.evoTrial
          ? `觉醒试炼 · ${this.evoTrial.name}`
          : this.run199?.name || "噬音星龙";
    this.bossReport = {
      bossType: boss.type,
      name,
      art: isMirror ? "art/boss_mirror.webp" : "art/lumi_dragon.webp",
      mode: this.arena
        ? "arena"
        : this.evoTrial
          ? "evoTrial"
          : this.trial
            ? "trial"
            : isMirror
              ? "awakening"
              : "story",
      startTime: this.time,
      duration: 0,
      damage: 0,
      maxCombo: 0,
      bestRank: -1,
      perfectDodges: 0,
      parries: 0,
      breaks: 0,
      executions: 0,
      hitsTaken: 0,
      noHit: true,
      rewards: [],
      finalized: false,
    };
    this.lastBossReport = null;
    return this.bossReport;
  }

  syncBossStats() {
    const r = this.bossReport;
    if (!r || r.finalized) return;
    if ((this.p.comboHits || 0) > r.maxCombo) r.maxCombo = this.p.comboHits;
    if ((this.p.rating?.rank ?? -1) > r.bestRank) r.bestRank = this.p.rating.rank;
  }

  finalizeBossReport(rewards = []) {
    const r = this.bossReport;
    if (!r || r.finalized) return this.lastBossReport;
    this.syncBossStats();
    r.duration = Math.max(0.1, Math.round((this.time - r.startTime) * 10) / 10);
    r.noHit = r.hitsTaken === 0;
    r.rewards = Array.isArray(rewards) ? rewards.filter(Boolean) : [];
    r.finalized = true;
    const snap = { ...r, rewards: r.rewards.slice() };
    this.lastBossReport = snap;
    this.bossReport = null;
    return snap;
  }

  triggerHint(id) {
    if (this.nian) return false;
    if (!HINT_TEXTS[id]) return false;
    this.s.hints = sanitizeHintState(this.s.hints);
    if (this.s.hints[id]) return false;
    this.s.hints[id] = true;
    this.emit("hint", id, HINT_TEXTS[id]);
    if (!this.arena) this.save();
    return true;
  }

  checkRatingHints() {
    const rank = this.p?.rating?.rank ?? -1;
    if (rank >= 0) this.triggerHint("rating");
    if (rank >= 3) this.triggerHint("rankS");
    if (rank >= 5) this.triggerHint("rankSSS");
  }

  arenaDps() {
    const st = this.arena?.stats;
    if (!st) return { dps: 0, totalDamage: 0, maxHit: 0, maxCombo: 0, combatTime: 0 };
    const sec = st.started ? Math.max(0.25, st.combatTime) : 0;
    return {
      dps: sec > 0 ? Math.round(st.totalDamage / sec) : 0,
      totalDamage: Math.round(st.totalDamage),
      maxHit: Math.round(st.maxHit),
      maxCombo: Math.floor(Math.max(st.maxCombo, this.p?.maxCombo || 0, this.p?.comboHits || 0)),
      combatTime: st.combatTime,
    };
  }

  startLesson(id) {
    const def = lessons.find(item => item.id === id);
    if (!this.arena || !def) return false;
    const preview = this.arena.preview;
    this.spar("dummy");
    this.arena.preview = preview;
    this.onWeaponChange();
    setupLesson(this, def);
    this.p.ars=initArms(id==="mirror"?{arsenal:{weapon:4}}:{});
    this.flow241.reset();
    return true;
  }

  restartArena() {
    const a = this.arena;
    if (!a) return false;
    if(a.finished&&a.dojo241?.trial250?.mode)return a.dojo241.trial250.retry(this,a.dojo241);
    return a.lesson ? this.startLesson(a.lesson.id) : this.setArenaMode(a.mode);
  }

  setArenaMode(mode) {
    if (!this.arena || !ARENA_MODES[mode]) return false;
    if (this.arena.lesson) {
      const preview = this.arena.preview;
      this.spar(mode);
      this.arena.preview = preview;
      this.onWeaponChange();
      return true;
    }
    this.arena.mode = mode;
    this.arena.wave = 0;
    this.arena.count = 0;
    this.arena.elapsed = 0;
    this.arena.interval = 0;
    this.arena.finished = false;
    this.arena.won = false;
    this.arena.claimed = false;
    this.s.hp = stats(this.s).max;
    this.p.energy = 100;
    this.resetArenaStats();
    this.mobs = [];
    this.spawnArenaTarget();
    this.note(`试剑目标切换 ·「${ARENA_MODES[mode].name}」`);
    return true;
  }

  resetArenaPosition() {
    const p = this.p;
    p.ars=initArms({arsenal:p.ars});
    this.flow241.reset();this.kLock241=this.kSpan241=p.skill=p.bufferSkill=p.cool=p.dashRecharge=0;
    p.rise219=p.reflection219=0;p.mirror219=null;
    setupDepth(this);
    p.finishPose = false;
    p.salute = 0;
    p.x = 760;
    p.y = 560;
    p.vx = 0;
    p.vy = 0;
    p.inv = 1;
    p.slow = 0;
    p.dir = pos(1, 0);
    p.queuedArt = null;
    p.art = null;
    p.shield = p.wave = 0;
    clearDodge(p);
    cancelFollow(p);
    p.attack = p.dash = p.cast = p.pulse = 0;
    p.charging = false;
    p.charge = 0;
    p.chargeTier = 0;
    this.stop();
    this.shots = [];
    this.hazards = [];
    this.darkNight = false;
    this.buf = 0;
  }

  spawnArenaTarget() {
    const a = this.arena;
    if (!a) return;
    if (a.mode === "waves") return this.nextWave();
    this.resetArenaPosition();
    const p = this.p;
    this.mobs = [];
    if (a.mode === "normal") {
      const m1 = this.spawn(0, p.x - 135, p.y - 30, { mode: "arena", noMutate: true });
      const m2 = this.spawn(4, p.x + 145, p.y - 30, { mode: "arena", noMutate: true });
      m1.cool = m2.cool = 1.25;
    } else if (a.mode === "elite") {
      const m1 = this.spawn(5, p.x - 140, p.y - 35, { mode: "arena", noMutate: true });
      const m2 = this.spawn(4, p.x + 150, p.y - 35, { mode: "arena", forceElite: true });
      m1.cool = m2.cool = 1.3;
    } else if (a.mode === "boss") {
      const b = this.spawn(3, p.x, p.y - 165, { mode: "storyBoss", noMutate: true });
      b.cool = 1.35;
    } else if (a.mode === "dummy") {
      const d = this.spawn(9, p.x + 135, p.y - 10, { mode: "dummy", noMutate: true });
      d.cool = 999;
    }
    a.wave = 1;
    a.interval = 0;
    this.emit("fx", "wave", p, 1);
  }

  nextWave() {
    const a = this.arena,
      p = this.p;
    this.resetArenaPosition();
    for (const [type, x, y] of waves[a.wave]) {
      const m = this.spawn(type, p.x + x, p.y + y, { mode: "arena" });
      m.cool = 1.2;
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
    if (!won) {
      resetWeaponState(this.p);
      this.clearBossReport();
    }
    if (won) this.p.victory = 1.8;
    this.emit("panel", "score");
  }

  // ===== Stage 2: Five-Stage Dragon Evolution Helpers =====
  evolve() {
    const res = evolveDragon(this.s);
    if (!res.ok) {
      this.note(res.reason);
      return res;
    }
    const st = stats(this.s);
    this.s.hp = st.max;
    const dAb = dragonAbilities(this.s);
    this.p.dashCharges = Math.max(this.p.dashCharges || 0, dAb.maxDashCharges);
    this.p.victory = 2.0;
    this.emit("fx", "evolve", this.p, `${res.stage.name} · ${res.stage.title}`);
    this.note(
      `龙魂进化成功！晋阶「${res.stage.name}」` +
        (res.rewardPoints ? ` · 天赋点 +${res.rewardPoints}` : ""),
    );
    this.checkSoundscape();
    this.refresh();
    this.save();
    return res;
  }

  switchAppearance(stageId) {
    const res = setDragonAppearance(this.s, stageId);
    if (!res.ok) {
      this.note(res.reason);
      return res;
    }
    this.emit("fx", "loot", this.p);
    this.note(`已切换外观为「${res.def.name}」（能力保持当前最高阶）`);
    this.save();
    return res;
  }

  trackMaterial(matId) {
    const def = DRAGON_MATERIALS[matId];
    if (!def) return false;
    if (this.s.zone !== def.trackZone) {
      const targetExit = exitToward(this.s.zone, def.trackZone);
      const ex = this.objects.find((o) => o.id === targetExit);
      if (ex) {
        this.go(ex);
        this.guiding = true;
        this.note(`追踪「${def.name}」来源 · 前往${["铃兰小镇", "萤火月林", "沉星王庭", "风铃海湾"][def.trackZone]}`);
        return true;
      }
    }
    const obj =
      def.trackId === "mob"
        ? nearest(this.p, this.mobs)
        : this.objects.find((o) => o.id === def.trackId);
    if (obj) {
      this.go(obj);
      this.note(`已标记「${def.name}」获取点`);
      return true;
    }
    this.note(`${def.name} 获取途径：${def.sources}`);
    return false;
  }

  startEvolutionTrial(stageId) {
    if (this.arena) return false;
    const def = getDragonStageDef(stageId);
    if (!def.reqTrial) return false;
    this.load(2);
    this.evoTrial = { stageId: def.id, trialId: def.reqTrial, name: def.name };
    this.mobs = [];
    this.shots = [];
    this.hazards = [];
    this.domains = [];
    const s = this.s;
    s.hp = stats(s).max;
    this.p.energy = 100;
    if (def.id === 2) {
      this.spawn(4, 620, 490);
      this.spawn(6, 900, 490);
    } else if (def.id === 3) {
      this.spawn(4, 610, 480);
      this.spawn(5, 760, 440);
      this.spawn(6, 910, 480);
    } else if (def.id === 4) {
      this.spawn(5, 620, 500);
      this.spawn(6, 900, 500);
      this.spawn(3, 760, 445, { mode: "evoTrial" });
    } else {
      this.spawn(3, 760, 445, { mode: "evoTrial" });
    }
    this.refresh();
    this.note(`开启觉醒试炼 ·「${def.name}试炼」`);
    return true;
  }

  checkSoundscape() {
    const unlocked = syncSoundscape(this.s);
    for (const def of unlocked) {
      this.emit("fx", "soundRestore", this.p, def.id);
      this.note(`世界声音恢复 ·「${def.name}」已重现！`);
    }
    return unlocked;
  }

  claimSoundReward(id) {
    const res = claimSoundRewardState(this.s, id);
    if (!res) return null;
    const r = res.reward;
    if (r.ore) this.s.ore += r.ore;
    if (r.starlight) grantMaterial(this.s, "starlight", r.starlight);
    if (r.moonscale) grantMaterial(this.s, "moonscale", r.moonscale);
    if (r.soulcore) grantMaterial(this.s, "soulcore", r.soulcore);
    if (r.coins) this.s.coins += r.coins;
    this.emit("fx", "soundRestore", this.p, id);
    this.note(
      res.kind === "grand"
        ? `✦ 集齐全部铃谷回响 · 获得称号「${r.title}」与丰厚奖励！`
        : `领取回响奖励「${res.def.name}」· 金币 +${r.coins || 0}`,
    );
    this.save();
    return res;
  }

  addAvatarCharge(amount) {
    const p = this.p;
    if (!p || p.dragonForm > 0) return; // Never recharge while transformed (prevents infinite avatar)
    const st = stats(this.s);
    if (!st.dragon?.dragonAvatar) return;
    const gainAmt = amount * (st.talents?.avatarChargeMult || 1);
    p.avatarCharge = Math.min(AVATAR_MAX_CHARGE, (p.avatarCharge || 0) + gainAmt);
  }

  // ===== Stage 4: Talent Tree Gameplay & Preset Wrappers =====
  allocateTalent(nodeId) {
    const res = changeBuild(this.s, allocateTalentState, nodeId);
    if (!res.ok) {
      this.note(res.reason);
      return res;
    }
    this.emit("fx", "loot", this.p);
    this.save();
    return res;
  }

  resetTalents() {
    const res = changeBuild(this.s, resetTalentsState);
    if (!res.ok) {
      this.note(res.reason);
      return res;
    }
    this.note(`天赋已重置 · 返还 ${res.refunded} 点天赋`);
    this.save();
    return res;
  }

  switchTalentPreset(idx) {
    const res = changeBuild(this.s, switchTalentPresetState, idx);
    if (!res.ok) {
      this.note(res.reason);
      return res;
    }
    this.note(`已切换至天赋方案 ${idx + 1}`);
    this.save();
    return res;
  }

  triggerStarburst(origin, st) {
    const rank = st.talents?.starburstRank || 0;
    if (rank <= 0) return;
    const r = 110 + rank * 20;
    const dmg = Math.max(6, Math.round(st.atk * 0.28 * rank * st.power * (st.talents?.elementMult || 1)));
    this.emit("fx", "coreDestroy", origin);
    for (const m of this.mobs) {
      if (m.hp > 0 && dist(origin, m) <= r + m.size * 0.2) {
        this.damage(m, dmg, false, "starburst");
      }
    }
  }

  summonMyriadSwords(st) {
    const p = this.p;
    const live = this.mobs.filter((m) => m.hp > 0);
    if (!live.length) return 0;
    const dmg = Math.max(8, Math.round(st.atk * 0.95 * st.power));
    for (let i = 0; i < 3; i++) {
      const ang = p.starAngle + (i * Math.PI * 2) / 3;
      this.shots.push({
        kind: "starsword",
        myriad: true,
        x: p.x + Math.cos(ang) * 58,
        y: p.y - 36 + Math.sin(ang) * 34,
        target: live[i % live.length],
        life: 2.2,
        speed: 680,
        d: dmg,
      });
    }
    this.emit("fx", "myriad", p);
    return 3;
  }

  deployAstralDescent(cx, cy, st) {
    const r = Math.round(225 * (st.talents?.domainRangeMult || 1));
    this.domains.push({
      kind: "astralDescent",
      x: cx,
      y: cy,
      r,
      life: 5.0,
      maxLife: 5.0,
      tick: 0.35,
      interval: 0.75,
      crit: true,
      dmg: Math.max(12, Math.round(st.atk * 1.15 * st.power * (1 + (st.talents?.harmonyDmgBonus || 0)))),
    });
    this.emit("fx", "astralDescent", { x: cx, y: cy });
  }

  // ===== Stage 5: Companion Bond, Gifts, Banter & Dual Combos =====
  sayBanter(category) {
    if (this.arena || this.s.stage < 3) return null;
    return triggerBanter(this.banter, this.s.pet || 0, category, this.time);
  }

  addComboCharge(amount) {
    const p = this.p;
    if (!p || (!isComboUnlocked(this.s) && !(this.s.sky?.saga?.party>=0))) return;
    const mult = stats(this.s).talents?.comboChargeMult || 1;
    p.comboCharge = Math.min(100, (p.comboCharge || 0) + amount * mult);
  }

  giveGift(petIdx, giftId) {
    const res = giveCompanionGift(this.s, petIdx, giftId);
    if (!res.ok) {
      this.note(res.reason);
      return res;
    }
    this.emit("fx", "loot", this.p);
    if (res.newlyUnlockedCombo) {
      const cname = COMPANION_PROFILES[petIdx].combo.name;
      this.note(`✦ 羁绊突破！解锁双人合击「${cname}」（自动合击）`);
    } else {
      this.note(res.reaction);
    }
    this.checkSoundscape();
    this.save();
    return res;
  }

  buyGift(giftId) {
    const res = buyGiftState(this.s, giftId);
    if (!res.ok) {
      this.note(res.reason);
      return res;
    }
    this.note(`购买「${res.gift.name}」×1`);
    this.save();
    return res;
  }

  triggerPartnerCombo() {
    const s = this.s,
      p = this.p;
    const petIdx = s.pet || 0;
    if (!isComboUnlocked(s, petIdx)) {
      this.note(`需将${COMPANION_PROFILES[petIdx].name}羁绊提升至 8 级解锁双人合击`);
      return false;
    }
    if (p.comboCool > 0) {
      this.note(`伙伴合击冷却中 (${p.comboCool.toFixed(1)}s)`);
      return false;
    }
    if ((p.comboCharge || 0) < 100) {
      this.note(`合击默契值不足 (${Math.floor(p.comboCharge || 0)}/100)`);
      return false;
    }
    const st = stats(s);
    const prof = COMPANION_PROFILES[petIdx];
    const harmMult = 1 + (st.talents?.harmonyDmgBonus || 0);
    const domScale = st.talents?.domainRangeMult || 1;

    this.stop();
    clearDodge(p);
    p.comboCharge = 0;
    p.comboCool = COMBO_COOLDOWN * st.artCoolMult;
    p.inv = Math.max(p.inv, 0.55);
    p.cast = 0.42;

    if (petIdx === 0) {
      // 小满合击：星火狐鸣（大范围星火风暴 + 全体强力点燃）
      const radius = Math.round(prof.combo.radius * domScale);
      const dmg = Math.round(st.atk * prof.combo.power * st.power * harmMult);
      for (const o of this.mobs) {
        if (o.hp > 0 && dist(p, o) <= radius + o.size * 0.25) {
          this.damage(o, dmg, true, "foxCombo", 18, {
            weight: 4,
            finisher: true,
            hitStun: 0.42,
            knockMult: 1.4,
          });
          if (o.hp > 0) {
            o.burnTimer = prof.combo.burnSec;
            o.burnTick = 0.5;
            o.burnDps = Math.max(
              10,
              Math.round(st.atk * 0.55 * (st.talents?.elementMult || 1)),
            );
          }
        }
      }
      this.emit("fx", "foxCombo", p);
      this.note("✦ 双人合击 · 星火狐鸣！");
    } else {
      // 青羽合击：月羽圣域（6 秒治疗 + 35% 减伤 + 持续星羽攻击）
      const radius = Math.round(prof.combo.radius * domScale);
      const tickDmg = Math.round(st.atk * prof.combo.tickPower * st.power * harmMult);
      this.domains.push({
        kind: "featherSanctuary",
        x: p.x,
        y: p.y,
        r: radius,
        life: prof.combo.duration,
        maxLife: prof.combo.duration,
        tick: 0.25,
        interval: 0.75,
        crit: true,
        dmg: tickDmg,
        healPct: prof.combo.healPct,
        drPct: prof.combo.drPct,
      });
      // Immediate heal burst
      const prevHp = s.hp;
      const burstHeal = Math.max(12, Math.round(st.max * 0.14 * st.healMult));
      s.hp = Math.min(st.max, s.hp + burstHeal);
      if (s.hp > prevHp) this.emit("fx", "heal", p, s.hp - prevHp);
      this.emit("fx", "featherCombo", p);
      this.note("✦ 双人合击 · 月羽圣域！");
    }
    return true;
  }

  // ===== Stage 6: 《龙角下的星光》 Awakening Storyline, Puzzle & Awakening Boss =====
  trackAwakening(enable = true) {
    if (!isAwakeningUnlocked(this.s)) {
      this.note("完成主线任一结局后解锁《龙角下的星光》");
      return false;
    }
    const aw = ensureAwakening(this.s);
    if (aw.step >= AWAKENING_NODES.length) {
      this.note("《龙角下的星光》已全章完成");
      return false;
    }
    aw.tracked = !!enable;
    if (enable) aw.trackedSide = null;
    this.save();
    if (enable) this.guide();
    return true;
  }

  trackAwakeningSide(sideId) {
    const def = AWAKENING_SIDES[sideId];
    if (!def) return false;
    if (!def.unlockCheck(this.s)) {
      this.note(def.hint);
      return false;
    }
    const aw = ensureAwakening(this.s);
    if ((aw.sides[sideId] || 0) >= def.steps.length) {
      this.note(`支线「${def.title}」已完成`);
      return false;
    }
    aw.trackedSide = sideId;
    aw.tracked = false;
    this.save();
    this.guide();
    return true;
  }

  grantAwakeningReward(r) {
    if (!r) return;
    const s = this.s;
    if (r.ore) s.ore += r.ore;
    if (r.starlight) grantMaterial(s, "starlight", r.starlight);
    if (r.moonscale) grantMaterial(s, "moonscale", r.moonscale);
    if (r.soulcore) grantMaterial(s, "soulcore", r.soulcore);
    if (r.points) {
      const aw = ensureAwakening(s);
      aw.bonusPoints = (aw.bonusPoints || 0) + r.points;
      s.points = (s.points || 0) + r.points;
    }
    if (r.bond) addBond(s, r.bond[0], r.bond[1]);
    if (r.gift) {
      const [gid, cnt] = r.gift;
      s.companion.gifts[gid] = (s.companion.gifts[gid] || 0) + cnt;
    }
    if (r.xp || r.coins) this.reward(r.xp || 0, r.coins || 0);
    if (r.gear) this.grantGear(r.gear, this.p);
  }

  spawnMirrorBoss() {
    if (this.mobs.some((m) => m.type === 8 && m.hp > 0)) return false;
    const boss = this.spawn(8, 754, 465);
    boss.cool = 1.4;
    this.emit("fx", "bossPhase3", boss);
    this.note("✦ 专属觉醒 Boss「镜渊星影」现身！");
    return true;
  }

  advanceAwakening(stepIdx, choice = null) {
    const s = this.s;
    const aw = ensureAwakening(s);
    if (!isAwakeningUnlocked(s) || aw.step !== stepIdx) return false;
    const node = AWAKENING_NODES[stepIdx];
    if (!node) return false;
    if (node.choiceKey) {
      if (choice !== 0 && choice !== 1) return false;
      aw.choices[node.choiceKey] = choice;
    }
    if (node.unlockTrial) completeEvolutionTrial(s, node.unlockTrial);
    if (!aw.claimedNodes[stepIdx]) {
      aw.claimedNodes[stepIdx] = true;
      this.grantAwakeningReward(node.reward);
    }
    aw.step = stepIdx + 1;
    if (node.spawnBoss) {
      this.spawnMirrorBoss();
    }
    if (aw.step >= AWAKENING_NODES.length) {
      aw.tracked = false;
      this.p.victory = 2.0;
    }
    this.checkSoundscape();
    this.refresh();
    this.save();
    return true;
  }

  solvePuzzleStep(idx) {
    const aw = ensureAwakening(this.s);
    if (aw.step !== 7 || aw.puzzleDone) return false;
    if (idx !== this.puzzleSeq) {
      this.puzzleSeq = 0;
      return false;
    }
    this.puzzleSeq++;
    if (this.puzzleSeq >= PUZZLE_SEQUENCE.length) {
      aw.puzzleDone = true;
      this.puzzleSeq = 0;
      const node = AWAKENING_NODES[7];
      this.emit("talk", node.lines, () => this.advanceAwakening(7));
    }
    return true;
  }

  advanceAwakeningSide(sideId) {
    const def = AWAKENING_SIDES[sideId];
    if (!def || !def.unlockCheck(this.s)) return false;
    const aw = ensureAwakening(this.s);
    const step = aw.sides[sideId] || 0;
    if (step >= def.steps.length) return false;
    aw.sides[sideId] = step + 1;
    if (aw.sides[sideId] >= def.steps.length) {
      if (aw.trackedSide === sideId) aw.trackedSide = null;
      if (!aw.claimedSides[sideId]) {
        aw.claimedSides[sideId] = true;
        this.grantAwakeningReward(def.reward);
      }
      this.checkSoundscape();
    }
    this.refresh();
    this.save();
    return true;
  }

  refresh() {
    if(this.room2) {this.objects=this.room2.objects;this.scan=0;return;}
    if (this.arena || this.nian || this.run199 || this.duel || this.traverse2) {
      this.scan = 0;
      return;
    }
    this.objects = places(this.s).filter(
      (o) => (!this.trial || o.id !== "dragon") && (!(this.trial || this.evoTrial) || o.sprite > -8),
    );
    // Preserve the exact actors used by active quest routes and interactions.
    const sky = weatherAt(this.s);
    for (const key of RESIDENT_KEYS) {
      const id = key === "bird" ? "blue" : key;
      const i = this.objects.findIndex(o => o.id === id);
      if (i < 0) this[key] = null;
      else if (this[key]) this.objects[i] = this[key];
      else this[key] = settleResident(this.objects[i], sky);
    }
    this.scan = 0;
  }

  note(msg) {
    this.emit("note", msg);
  }

  save() {
    if (!this.nian) this.emit("save");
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
    if (item.rarity >= 3) this.sayBanter("rareGear");
    this.save();
    return item;
  }

  change(z) {
    if(this.traverse2||this.duel||this.nian||this.run199||this.crossing||!Number.isInteger(z)||!spawns[z]) return false;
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
    const prevZone = s.zone;
    this.load(z, s.zone);
    if (prevZone !== z) this.sayBanter("newZone");
    if (follow && !intro) this.guide();
    this.save();
  }

  goal(main = false) {
    const s = this.s,
      n = s.stage,
      z = s.zone;
    let core = null;
    for (const m of this.mobs) {
      if (m.type === 7 && m.hp > 0 && (!core || dist(m,this.p) < dist(core,this.p))) core = m;
    }
    if (core) return core;
    if(this.room2)return this.objects[0];
    if(this.duel||this.run199||this.crossing)return null;
    if(z>=7)return skyGoal(this);
    if(z>=4&&!main)return trailSite(this);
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
      const aw = s.awakening;
      if (aw?.trackedSide && AWAKENING_SIDES[aw.trackedSide]) {
        const sDef = AWAKENING_SIDES[aw.trackedSide];
        const sIdx = aw.sides?.[aw.trackedSide] || 0;
        const sStep = sDef.steps[sIdx];
        if (sStep) {
          where = sStep.zone;
          id = sStep.targetId;
        }
      } else if (aw?.tracked && isAwakeningUnlocked(s)) {
        const node = currentAwakeningNode(s);
        if (node) {
          where = node.zone;
          id = node.targetId === "boss_mirror"
            ? (this.mobs.some((m) => m.type === 8 && m.hp > 0) ? "mob" : "aw_altar")
            : node.targetId;
        }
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
    if(this.nian) return false;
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
    const target = this.goal(true);
    if (!target) return this.note("稍等一下，新的目标就会出现");
    this.go(target);
    this.guiding = true;
  }

  go(o, act = true) {
    this.guiding = false;
    if (!o) return;
    this.path = route(this.s.zone, this.p, act && o.approach ? o.approach : o);
    this.target = act ? o : null;
  }

  stop() {
    this.guiding = false;
    this.path.length = 0;
    this.target = null;
  }

  // Carry the destination on the current exit only. Moving manually, fighting
  // or following another quest drops it together with the regular waypoint.
  seekHome(id = "cottage") {
    if (this.homeBlocked() || !trailHeads.has(id)) return false;
    const z = this.s.zone;
    const next = z === 0 ? OVERLAND_GATE.id : exitToward(z, 0);
    const target = this.objects.find(o => o.id === next);
    if (!target) return false;
    this.go({ ...target, homeTo:id, homeFrom:z });
    return this.path.length > 0;
  }

  homeBlocked() {
    return this.journeyBlocked() || this.nian || this.parade || this.room2;
  }

  leaveHome(area) {
    // Returning from a direct link may approach the south sign in town,
    // but must never warp an expedition or abandon a battle in another zone.
    if (this.s.zone !== 0 || this.homeBlocked() ||
        !["room","flowers","farm","pasture","yard"].includes(area)) return false;
    this.stop();
    Object.assign(this.p,OVERLAND_GATE.approach,{vx:0,vy:0});
    return true;
  }

  journeyBlocked() {
    return this.ko || this.traverse2 || this.duel || this.arena || this.trial || this.evoTrial || this.run199 || this.crossing ||
      this.mobs.some(m => m.hp > 0 && (m.type === 3 || m.type === 8 || m.nightEcho));
  }

  // Only advance the sky. Harvest, bounty and combat clocks keep their real
  // deadlines. A waypoint can be cancelled with the normal movement controls.
  seekWild(id) {
    if (this.wildBlocked()) return false;
    const s = this.s;
    const site = wildTarget(s,id);
    if (!site) return false;
    if (site.zone !== s.zone) {
      const way = this.objects.find(o => o.id === exitToward(s.zone,site.zone));
      if (!way) return false;
      this.go({ ...way, wildTo: id });
      return true;
    }
    if (site.wild === "star") {
      const wait = showerWait(s);
      if (wait) {
        s.cottage.offset += wait;
        this.save();
      }
      this.note("流星雨 · 前往南广场许愿");
    }
    this.refresh();
    const marker = this.objects.find(o => o.id === site.id);
    if (!marker) return false;
    this.go(marker);
    return true;
  }

  wildBlocked() {
    return !this.s.life?.wild || this.journeyBlocked();
  }

  wildAction(action) {
    if (this.wildBlocked()) {
      if (this.s.life?.wild) this.note("先结束眼前的战斗吧");
      return;
    }
    if (action === "wild:book") return "cottage";
    if (action === "wild:back") return "travel";
    if (/^wild:go:(cat|fox|star)$/.test(action)) {
      return this.seekWild(action.slice(8)) ? "travel" : "cottage";
    }
    const key = this.wildScene?.key;
    if (!key || dist(this.p, WILD_SITES[key]) > 110 || !wildVisible(this.s,key)) return;
    if (action === "wild:fish" && key === "cat2") {
      const pier = this.objects.find(o => o.id === "fish0");
      if (!pier) return;
      this.go(pier);
      return "travel";
    }
    const prefix = "wild:" + key + ":";
    if (!action.startsWith(prefix)) return;
    const result = visitWild(this.s, key, action.slice(prefix.length));
    if (!result) return;
    this.wildScene.result = result;
    if (result !== "retry") {
      this.emit("fx", "loot", this.p);
      this.refresh();
      this.save();
    }
    return "wild";
  }

  seekEcho(zone) {
    const s = this.s, d = ECHOES[zone];
    if (!d || !s.echoes || !s.cottage || s.stage < d.unlock || s.echoes.won[zone]) return false;
    if (zone !== s.zone) {
      const exit = this.objects.find(o => o.id === exitToward(s.zone, zone));
      if (!exit) return false;
      this.go({ ...exit, echoTo: zone });
      return true;
    }
    if (!s.echoes.step[zone]) {
      const wait = echoWait(s);
      if (wait) {
        s.cottage.offset += wait;
        this.note(d.forecast + " · " + d.anchor + "出现了");
        this.save();
      }
    }
    this.refresh();
    const marker = this.objects.find(o => o.id === "echo" + zone);
    if (!marker) return false;
    this.go(marker);
    return true;
  }

  echoAction(action) {
    const s = this.s, z = s.zone, d = ECHOES[z];
    if (!s.echoes || this.ko || this.arena || this.trial || this.evoTrial) return;
    if (action === "echo:back") return "travel";
    if (action === "echo:album") return "cottage";
    if (this.mobs.some(o => (o.nightEcho || o.type === 3 || o.type === 8) && o.hp > 0)) {
      this.note("先结束眼前的战斗吧");
      return;
    }
    if (/^echo:go:[0-3]$/.test(action)) return this.seekEcho(Number(action.at(-1))) ? "travel" : "cottage";
    // Actions sent by an obsolete panel or from another zone are inert.
    if (!d || dist(this.p, d) > 110 || !echoVisible(s)) return;
    const result = advanceEcho(s, action);
    if (result === "fight") {
      if (this.p.flying) this.command("fly");
      s.cottage.offset += echoWait(s, 45);
      const foe = this.spawn(1, this.p.x < d.x ? 1125 : 938, this.p.x < d.x ? 422 : 451, { noMutate: true });
      foe.nightEcho = true;
      foe.isElite = true;
      crest222(this,foe);
      foe.displayName = "雾影 · 守灯人";
      foe.size = 103;
      // An opening sword + stardrop combo should still leave time to see
      // the blink and dodge the undertow. Keep normal bat damage.
      foe.hp = foe.max = Math.round(foe.max * 5.5);
      foe.blinkCool = 0;
      this.emit("fx", "rush", foe);
      this.note("守灯人现身 · 闪避回潮圈，黎明前驱散雾影");
      this.save();
      return "travel";
    }
    if (result === "won") {
      const pantry = s.cottage.pantry;
      pantry[d.ingredient] = Math.min(999, pantry[d.ingredient] + 2);
      this.emit("fx", "loot", this.p);
      this.refresh();
      this.reward(d.xp, d.coins);
    } else if (result) {
      if (result === "retry") this.note(z === 1 ? "叶桥没能合拢，重新铺一座吧" : "顺序不对，重新试试吧");
      this.save();
    }
    return "echo";
  }

  primarySite(o = this.nearby()) {
    return o?.trail || o;
  }

  interact(o = this.primarySite()) {
    if ((o?.homeTo || o === OVERLAND_GATE || o?.trail || o?.id === "trailExit") && this.homeBlocked()) {
      this.stop();
      if (o?.trail || o?.id === "trailExit") this.note("先结束当前挑战再离开吧");
      return;
    }
    if (!o || this.traverse2 || this.duel || this.nian || this.crossing || this.run199) return;
    const s = this.s,
      n = s.stage,
      id = o.id;
    // Sites are rebuilt every scan. Validate both the current zone and the
    // live gate, never a cached waypoint's coordinates or destination alone.
    if (id === "trailExit" || o.trail) {
      const fork = o.trail || o;
      const gate = this.objects.find(site => site.trail?.zone === s.zone);
      if (!gate || fork.zone !== s.zone || fork.x !== gate.x || fork.y !== gate.y) return this.stop();
      if (id === "trailExit") {
        if (dist(this.p, gate) > 110) return this.go(gate.trail);
        this.stop();
        return this.emit("panel", "overland", "zone"+s.zone);
      }
    }
    if (dist(this.p, o) > 110) return this.go(o);
    if(id==="tidegate"&&s.zone===3){this.stop();return this.emit("tidegate");}
    const follow = this.guiding;
    this.stop();
    if (
      follow &&
      ["town", "bay", "back", "forest", "gate"].includes(id) &&
      (id !== "gate" || s.stage >= 7)
    )
      this.guiding = true;
    if (o.homeTo) {
      // Resolve this before ordinary sky/road exits so a cutscene or
      // challenge starting en route cannot turn a waypoint into a warp.
      const from=s.zone,area=trailHeads.get(o.homeTo);
      if (!area || from!==o.homeFrom) return;
      const gate=this.objects.find(site=>site.id===id);
      if (!gate || dist(this.p,gate)>110) return;
      if (!from) {
        if (gate === OVERLAND_GATE) this.emit("panel","overland",area);
        return;
      }
      if (id !== exitToward(from,0)) return;
      this.change(id === "back" ? 1 : 0);
      if (s.zone !== from) this.seekHome(o.homeTo);
      return;
    }
    if(o.sky||o.saga){
      if(o.sky==="home") return this.change(0);
      return this.emit("sky2",o);
    }
    if (o.road&&!o.wildTo&&!Number.isInteger(o.echoTo)){
      if(follow&&o.to>=0)this.guiding=true;
      return visitRoad(this,o);
    }
    if (id === "spring") {
      if (o !== SPRING_FAIR || s.zone !== 0 || s.spring?.decor === false || this.journeyBlocked()) return;
      return this.emit("panel","spring");
    }
    if (o.approach && o.home) {
      if (s.zone !== 0 || o !== OVERLAND_GATE) return;
      return this.emit("panel","overland",o.home);
    }
    if (o.wildTo) {
      if (this.wildBlocked()) return;
      const site = wildTarget(s,o.wildTo);
      if (!site || site.zone === s.zone || id !== exitToward(s.zone,site.zone)) return;
      const from = s.zone;
      this.change(id === "bay" ? 3 : id === "back" ? 1 : 0);
      if (s.zone !== from) this.seekWild(o.wildTo);
      return;
    }
    if (o.wild) {
      if (this.wildBlocked()) return this.note("先结束眼前的战斗吧");
      if (!wildVisible(s,o.wild) || dist(this.p,WILD_SITES[o.wild]) > 110)
        return this.note("去花园的望远镜旁打开星野手记，重新寻路吧");
      this.wildScene = { key:o.wild, result:"" };
      return this.emit("panel","wild");
    }
    if (Number.isInteger(o.echoTo) && id === exitToward(s.zone, o.echoTo) &&
        !this.arena && !this.trial && !this.evoTrial && s.stage >= ECHOES[o.echoTo]?.unlock) {
      const from = s.zone;
      this.change(id === "bay" ? 3 : id === "gate" ? 2 : id === "town" ? 0 : 1);
      if (from !== s.zone) this.seekEcho(o.echoTo);
      return;
    }
    if (id === "echo" + s.zone) {
      if (this.arena || this.trial || this.evoTrial || !echoVisible(s) || dist(this.p, ECHOES[s.zone]) > 110)
        return this.note("天色已变 · 可从小屋的奇遇手记重新寻路");
      if (this.mobs.some(m => m.nightEcho && m.hp > 0)) return this.note("先驱散雾中的守灯人吧");
      if (!s.echoes.step[s.zone]) {
        s.echoes.step[s.zone] = 1;
        this.save();
      }
      return this.emit("panel", "echo");
    }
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

    // Stage 6: Awakening Side Quests (prioritized when tracked or dedicated marker)
    const aw = ensureAwakening(s);
    for (const sideId of AWAKENING_SIDE_KEYS) {
      const sDef = AWAKENING_SIDES[sideId];
      const sIdx = aw.sides?.[sideId] || 0;
      const sStep = sDef.steps[sIdx];
      if (
        sStep &&
        sDef.unlockCheck(s) &&
        sStep.zone === s.zone &&
        sStep.targetId === id &&
        (aw.trackedSide === sideId || id === "aw_starsand")
      ) {
        return talk(sStep.lines, () => this.advanceAwakeningSide(sideId));
      }
    }

    // Stage 6: Awakening Main Storyline 《龙角下的星光》
    if (isAwakeningUnlocked(s) && !this.trial && !this.evoTrial) {
      const awNode = currentAwakeningNode(s);
      if (
        awNode &&
        !awNode.needKills &&
        !awNode.needBoss &&
        awNode.zone === s.zone &&
        awNode.targetId === id &&
        (aw.tracked || id.startsWith("aw_"))
      ) {
        if (awNode.puzzle) {
          this.puzzleSeq = 0;
          return this.emit("panel", "awPuzzle");
        }
        if (awNode.choiceKey) {
          return this.emit("panel", "awChoice", awNode.index);
        }
        const lines = typeof awNode.lines === "function" ? awNode.lines(aw) : awNode.lines;
        return talk(lines, () => this.advanceAwakening(awNode.index));
      }
      if (id === "aw_altar" && aw.step === 18 && !this.mobs.some((m) => m.type === 8 && m.hp > 0)) {
        this.spawnMirrorBoss();
        return;
      }
      if (id === "aw_altar" && aw.step >= AWAKENING_NODES.length) {
        this.spawnMirrorBoss();
        return;
      }
    }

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

    // Stage 3 Flight-unlocked Sky Secret Chests
    if (skySecretDefs[id]) {
      const def = skySecretDefs[id];
      const d = ensureDragon(s);
      if (d.stage < 3) return this.note("进化至三阶「月华翼龙」后可御风开启天空秘境");
      if (d.skyChests[id]) return;
      d.skyChests[id] = true;
      if (def.ore) s.ore += def.ore;
      if (def.starlight) grantMaterial(s, "starlight", def.starlight);
      if (def.moonscale) grantMaterial(s, "moonscale", def.moonscale);
      if (def.soulcore) grantMaterial(s, "soulcore", def.soulcore);
      this.reward(def.xp || 60, def.coins || 120);
      this.grantGear({ minRarity: def.rarity || 3, forceSet: true }, o);
      this.note(def.toast);
      this.refresh();
      this.emit("fx", "loot", o);
      this.save();
      return;
    }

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
        if (def.kind === "secret") {
          grantMaterial(s, def.zone === 3 || def.zone === 2 ? "moonscale" : "starlight", 1);
        }
        this.reward(def.xp || 22, def.coins || 50);
        if (def.rarity !== undefined)
          this.grantGear({ minRarity: def.rarity, forceSet: true }, o);
        this.note(def.toast);
        if (def.lore) talk([["n", def.lore]]);
      }
      this.checkSoundscape();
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
      const watch = weatherAt(s);
      if (watch.night && s.echoes?.won[3])
        return talk([["m", s.echoes.choice[3] === 0
          ? "今天有人从老码头寄来一只纸船。打开一看，写着两个人的名字。"
          : "以前，灯塔下总有位婆婆站到天明。昨晚她终于肯回家睡觉了。"]]);
      if (watch.phase === "dawn" && s.echoes?.won[0])
        return talk([["m", s.echoes.choice[0] === 0
          ? "早呀！今天小伞一听见你的脚步声，就自己撑开了。"
          : "我和小伞要去散步。你也来吗？它今天想去花田。"]]);
      if (s.soundscape?.unlocked?.chimes && n >= 3) {
        const echoLines = [["m", WORLD_SOUNDS[0].npcLine]];
        if (s.soundscape.unlocked.anthem) echoLines.push(["m", "星钟完整的主题曲又在风里回荡，每个人脸上都带着笑意。"]);
        return talk([
          ...echoLines,
          ["m", "米菈指了指镇西。她画了一座旧灯塔，旁边是三朵浪花。"],
        ]);
      }
      if (n >= 3 && watch.night && this.mira?.resting)
        return talk([["m", "店里最后一炉面包刚出炉。灯给你留着，等你从西边的灯塔回来。"]]);
      if (n >= 3 && watch.phase === "dusk")
        return talk([["m", "我去点亮花田那条路的灯。你要去镇西的灯塔？那就一起走一段吧。"]]);
      if (n >= 3)
        return talk([
          ["m", "米菈指了指镇西。她画了一座旧灯塔，旁边是三朵浪花。"],
          ...scenes.idle,
        ]);
      return talk(scenes.idle);
    }
    if (id === "blue") {
      const step = s.side.vigil.step;
      if (!step && s.echoes?.won[1] && weatherAt(s).phase === "dusk")
        return talk([["b", s.echoes.choice[1] === 0
          ? "不用担心萤火迷路。你家的窗台，早就是它们的第二个家了。"
          : "我数过啦，那三束光正好照亮了从你的小屋到森林的路！"]]);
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
        this.checkSoundscape();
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
        this.note("星龙试炼 · 第 " + (s.trial + 1) + " 重 · 绕背或完美闪避破鳞");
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
      this.checkSoundscape();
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
      s.bonds[s.pet] = Math.min(20, (s.bonds[s.pet] || 0) + r.bond);
    }
    grantMaterial(s, "starlight", 1);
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
    if (!result) return false;
    this.checkSoundscape();
    if (result.i < 2) return false;
    if (recordBountyProgress(this.s, "fish", 1)) {
      const st = this.s.bounties?.active;
      if (st?.status === "done") this.note("钓鱼委托完成 · 可前往委托板领奖");
      this.save();
      return true;
    }
    return false;
  }

  use(id) {
    if(this.nian) {this.note("年兽挑战中不能使用道具");return false;}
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
    clearDodge(p);
    cancelFollow(p);
    p.attack = this.buf = p.bufferSkill = 0;
    p.timed = p.hit = false;
    p.energy -= a.cost;
    const stArt = stats(this.s);
    const tbArt = stArt.talents || {};
    p.cooldowns[name] = Number((a.cd * stArt.artCoolMult).toFixed(3));
    if (tbArt.reflowEnergy > 0) {
      p.energy = Math.min(100, p.energy + tbArt.reflowEnergy);
    }
    if (tbArt.enchantMult > 0) {
      p.enchantTimer = 6.0;
    }
    p.queuedArt = null;
    p.art = name;
    p.artTime = 0;
    this.artSerial++;
    if (name === "guard") {
      p.shield = a.duration + (tbArt.shieldDurBonus || 0);
      p.shieldStart = p.shield;
      if (tbArt.shieldAbsorbPct > 0) {
        p.absorbShield = Math.round(stArt.max * tbArt.shieldAbsorbPct);
      }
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
        this.triggerStarburst(m, st);
        if (m.nightSeal && m.mode === "breath" && m.wind > 0) {
          m.nightSeal = false;
          m.safeZone = null;
          this.note("霜环打断吐息 · 夜幕破碎");
        }
        m.wind = 0;
        m.stun = Math.max(m.stun, m.type === 3 ? 0.32 : 0.7);
        m.slow = 2.2;
        m.cool = Math.max(0.8, m.cool);
      }
    }
  }

  command(name, dir) {
    if(this.fusion218)return false;
    this.care218=null;
    const p = this.p;
    if (this.ko || this.arena?.finished || this.nian?.finished) return;
    if(this.traverse2||this.crossing||duelBlocked(this,name))return false;
    const flowResult=flowCommand241(this,name,dir);
    if(flowResult!==undefined)return flowResult;
    if(name==="partnerCombo"&&this.s.sky?.saga?.party>=0&&!this.arena&&!this.nian)return partyCombo(this);
    if(name==="ride"||name==="pair"||name==="cuddle"){
      const accepted=commandCub(this,name,stats(this.s));
      if(accepted&&name==="ride"&&p.mounted&&!(this.s.odyssey.memories&2)){
        remember(this.s,2);this.save();this.note("相册 · 风经过耳边");
      }
      if(accepted&&name==="pair")evolveCub(this);
      return accepted;
    }
    if(name==="skill"&&p.follow==="air")return vault221(this,dir);
    if(name?.startsWith("weapon")&&name.length===7)return equipForm(this,+name[6]);
    if(name==="fly"&&p.mounted){
      if(p.buddy.air>0){p.buddy.air=0;this.emit("fx","flyLand",p);return true;}
      if(p.buddy.rest>0)return this.note("等小年兽歇 "+Math.ceil(p.buddy.rest)+" 秒");
      p.buddy.air=7;p.buddy.rest=10;this.emit("fx","flyTakeoff",p);return true;
    }
    if(name==="skill"&&p.mounted)return beginTechnique(this,4,stats(this.s),dir);
    if((p.mounted||p.buddy?.pose)&&name!=="chargeCancel"&&name!=="chargeRelease")cancelPose(p);
    if (this.arena?.lesson && name === "heal") return false;
    if (name === "ultimate") {
      if (p.energy < 100) return this.note("断夜需要 100 龙息");
      name = "skill";
    }
    this.syncWeaponStyle();
    const stNow = stats(this.s);
    const dAb = stNow.dragon || dragonAbilities(this.s);

    // Stage 3: Low-altitude Flight toggle
    if (name === "fly") {
      if (!dAb.canFly) {
        this.note("进化至三阶「月华翼龙」后解锁低空飞行");
        return false;
      }
      if (p.flying) {
        p.flying = false;
        p.landTimer = 0.22;
        this.emit("fx", "flyLand", p);
        return true;
      }
      if (p.flyStamina < FLY_MIN_TAKEOFF) {
        this.note("飞行体力不足，落地恢复中");
        return false;
      }
      if (p.dash || p.cast || p.art || p.charging) return false;
      clearDodge(p);
      cancelFollow(p);
      p.flying = true;
      p.landTimer = 0;
      p.attack = 0;
      this.buf = 0;
      this.emit("fx", "flyTakeoff", p);
      return true;
    }

    // Stage 4: Dragon Breath + Star Domain
    if (name === "breath") {
      if (!dAb.dragonBreath) {
        this.note("进化至四阶「星穹龙姬」后解锁龙息吐息");
        return false;
      }
      if (p.breathCool > 0 || p.dash || p.cast || p.art) return false;
      if (p.energy < 20) {
        this.note("龙息不足 · 需要 20");
        return false;
      }
      this.stop();
      clearDodge(p);
      cancelFollow(p);
      p.energy -= 20;
      p.breathCool = 10 * stNow.artCoolMult;
      if (stNow.talents?.reflowEnergy > 0) {
        p.energy = Math.min(100, p.energy + stNow.talents.reflowEnergy);
      }
      if (stNow.talents?.enchantMult > 0) p.enchantTimer = 6.0;
      p.inv = Math.max(p.inv, 0.35);
      p.cast = 0.36;
      const manual = dir && Math.hypot(dir.x, dir.y) > 0.2;
      const m = selectTarget(p, this.mobs, p.dir);
      const aim = manual
        ? unit(dir.x, dir.y)
        : m && dist(p, m) > 1
          ? toward(p, m)
          : { ...p.dir };
      p.dir = aim;
      if (Math.abs(aim.x) > 0.1) p.face = Math.sign(aim.x);
      const dmgMult = 1 + (stNow.talents?.harmonyDmgBonus || 0);
      const dmg = Math.round(stNow.atk * 3.4 * stNow.power * dmgMult);
      const len = 320,
        halfW = 74;
      for (const o of this.mobs) {
        if (o.hp <= 0) continue;
        const rx = o.x - p.x,
          ry = o.y - p.y;
        const proj = rx * aim.x + ry * aim.y;
        const perp = Math.abs(rx * -aim.y + ry * aim.x);
        if (proj >= -20 && proj <= len + o.size * 0.25 && perp <= halfW + o.size * 0.25) {
          this.damage(o, dmg, true, "breath", 10, {
            weight: 3,
            hitStun: 0.28,
            knockMult: 1.2,
          });
          this.triggerStarburst(o, stNow);
        }
      }
      // Deploy Star Domain at breath focus
      const domX = p.x + aim.x * 135;
      const domY = p.y + aim.y * 135;
      const domR = Math.round(175 * (stNow.talents?.domainRangeMult || 1));
      this.domains.push({
        kind: "starDomain",
        x: canFlyAt(this.s.zone, domX, domY) ? domX : p.x,
        y: canFlyAt(this.s.zone, domX, domY) ? domY : p.y,
        r: domR,
        life: 5.0,
        maxLife: 5.0,
        tick: 0.35,
        dmg: Math.max(8, Math.round(stNow.atk * 0.85 * stNow.power * dmgMult)),
      });
      if (stNow.talents?.astralDescent) {
        this.deployAstralDescent(
          canFlyAt(this.s.zone, domX, domY) ? domX : p.x,
          canFlyAt(this.s.zone, domX, domY) ? domY : p.y,
          stNow,
        );
      }
      this.addAvatarCharge(12);
      this.emit("fx", "dragonBreath", p);
      return true;
    }

    // Stage 5: Timed Astral Dragon Avatar
    if (name === "avatar") {
      if (!dAb.dragonAvatar) {
        this.note("进化至五阶「永夜星神」后解锁星龙化身");
        return false;
      }
      if (p.dragonForm > 0) return false;
      if ((p.avatarCharge || 0) < AVATAR_MAX_CHARGE) {
        this.note(`龙魂蓄能不足 (${Math.floor(p.avatarCharge || 0)}/100)`);
        return false;
      }
      this.stop();
      clearDodge(p);
      cancelFollow(p);
      p.avatarCharge = 0;
      p.dragonForm = AVATAR_BASE_DURATION + (stNow.talents?.avatarExtendSec || 0);
      p.dragonCombo = 0;
      p.dragonDomainTick = 0.2;
      p.flying = false;
      p.charging = false;
      p.charge = 0;
      p.chargeTier = 0;
      p.inv = Math.max(p.inv, 0.65);
      // Roar shockwave on transformation
      const roarDmg = Math.round(stNow.atk * 2.8 * stNow.power);
      for (const o of this.mobs) {
        if (o.hp > 0 && dist(p, o) <= 270) {
          this.damage(o, roarDmg, true, "avatar", 16, { weight: 4, hitStun: 0.4 });
        }
      }
      this.emit("fx", "avatarTransform", p);
      this.note(`星龙化身降临 · 持续 ${p.dragonForm.toFixed(1)} 秒！`);
      return true;
    }

    if (name === "partnerCombo") {
      return this.triggerPartnerCombo();
    }

    // Stage 3: Aerial Raid when pressing attack while flying
    if (name === "attack" && p.flying) {
      return this.performAirRaid(dir);
    }
    if (name === "chargeStart") {
      if (
        p.dragonForm || p.flying || p.mounted ||
        p.follow ||
        p.dash ||
        p.cast ||
        p.art ||
        p.charging
      )
        return false;
      this.stop();
      clearDodge(p);
      cancelFollow(p);
      p.quickCharging = p.quickCharge > 0;
      p.quickCharge = 0;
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
      const aim220=branch220(this,dir,chargeTierFor(p.charge));
      if(p.ars.weapon>=4)return release21(this,aim220,stats(this.s));
      if(!p.ars.weapon&&this.activeWeaponStyle().id==="flame")return this.releaseCharge(aim220);
      return release220(this,aim220,stats(this.s));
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
    if(name==="rise"){
      if(p.mounted||p.flying||p.dragonForm||p.attack||p.art||p.cast||p.dash||p.charging||p.follow||p.buff||p.hitTimer>0)return false;
      if(p.rise219>this.time){this.note("挑飞冷却 · "+(p.rise219-this.time).toFixed(1)+" 秒");return false;}
      clearDodge(p);
      // Enter beat 2 through the regular anticipation, range and hurtbox checks.
      p.chain=.15;p.combo=0;p.rise219=this.time+2.4;
      this.swing(dir);
      p.riseSerial219=this.swingSerial;
      return true;
    }
    if (name === "execute") {
      if (p.charging) return false;
      const target = executable(this);
      if (!target) return false;
      clearDodge(p);
      return startFollow(this, target, true);
    }
    if (name === "attack") {
      if (p.charging) return;
      if (p.follow === "air") return extendAir(p);
      const opportunity = pursueTarget(this);
      if (opportunity) {
        clearDodge(p);
        return startFollow(this, opportunity, false);
      }
      if (p.dash && p.dash <= 0.055) p.dashSlashQueued = true;
      const baseBuf = Math.min(0.15, Math.max(0.1, p.attackBufferSec || 0.13));
      if (p.preciseReady) p.timed = true;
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
    if (name === "dash" && (p.dashCharges || 0) <= 0 && p.cool > 0 && p.cool < 0.13) {
      p.bufferDash = 0.14;
      return;
    }
    if (name === "skill" && p.energy < 100 && p.skill > 0 && p.skill < 0.16) {
      p.bufferSkill = 0.18;
      return;
    }
    if (name === "dash" && ((p.dashCharges || 0) > 0 || p.cool <= 0)) {
      if (dir && (dir.x || dir.y)) p.dir = unit(dir.x, dir.y);
      const offset = p.chain > 0 && !p.hit && p.combo < 4 && !p.follow &&
        !p.charging && !p.art && !p.cast && !p.dragonForm && !p.flying && !p.buff;
      p.queuedArt = null;
      p.art = null;
      p.shield = 0;
      p.charging = false;
      p.charge = 0;
      p.chargeTier = 0;
      clearDodge(p);
      cancelFollow(p);
      p.chargeRelease = p.airRaid = 0;
      p.bufferDash = 0;
      p.perfect = 0;
      p.vx = 0;
      p.vy = 0;
      if (Math.abs(p.dir.x) > 0.1) p.face = Math.sign(p.dir.x);
      this.stop();
      const dashCd = 0.86 * stNow.dashCoolMult;
      const maxC = dAb.maxDashCharges || 1;
      const curC = Math.min(maxC, Math.max(1, p.dashCharges || (p.cool <= 0 ? 1 : 0)));
      p.dashCharges = Math.max(0, curC - 1);
      if (p.dashCharges < maxC && !(p.dashRecharge > 0)) {
        p.dashRecharge = dashCd;
      }
      p.cool = p.dashCharges > 0 ? 0 : p.dashRecharge;
      p.chain = 0;
      p.attackAimDir = null;
      p.dashEligible = !p.dragonForm && !p.flying && !p.buff;
      if (offset) {
        p.dodgeCombo = p.combo;
        p.dodgeComboTimer = 0.45;
      }
      p.dash = 0.165;
      p.inv = Math.max(p.inv, 0.31);
      p.attack = 0;
      this.buf = 0;
      p.timed = false;
      p.hit = false;
      p.leap = { ...p.dir };
      dash222(this);
      this.emit("fx", "dash", p);
    }
    if(name==="skill"&&p.ars.weapon&&p.energy<100)
      return beginTechnique(this,p.ars.weapon,stNow,dir);
    if (name === "skill" && (p.skill <= 0 || p.energy >= 100) && !p.cast) {
      this.stop();
      clearDodge(p);
      cancelFollow(p);
      p.bufferSkill = 0;
      p.queuedArt = null;
      p.charging = false;
      p.charge = 0;
      p.chargeTier = 0;
      p.enhanced = p.energy >= 100;
      if (p.enhanced) p.energy = 0;
      else if (stNow.talents?.reflowEnergy > 0) {
        p.energy = Math.min(100, p.energy + stNow.talents.reflowEnergy);
      }
      if (stNow.talents?.enchantMult > 0) p.enchantTimer = 6.0;
      p.skill = this.kSpan241 = stats(this.s).cool*1.15;
      // Free sparring allows another charged film if the player refills the gauge.
      if(p.enhanced&&!this.arena)this.kLock241=p.skill;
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

  performAirRaid(dir) {
    const p = this.p;
    if (!p.flying) return false;
    const st = stats(this.s);
    const manual = dir && Math.hypot(dir.x, dir.y) > 0.2;
    const m = selectTarget(p, this.mobs, p.dir);
    const aim = manual
      ? unit(dir.x, dir.y)
      : m && dist(p, m) > 1
        ? toward(p, m)
        : { ...p.dir };
    p.dir = aim;
    if (Math.abs(aim.x) > 0.1) p.face = Math.sign(aim.x);
    // Dive along strictly walkable path so player can never clip out of bounds
    const diveDist = m ? Math.min(160, Math.max(40, dist(p, m) - 48)) : 120;
    const steps = 8;
    for (let i = 0; i < steps; i++) {
      move(this.s.zone, p, (aim.x * diveDist) / steps, (aim.y * diveDist) / steps);
    }
    p.flying = false;
    p.flyHeight = 0;
    p.landTimer = 0.28;
    p.aim = aim;
    clearDodge(p);
    cancelFollow(p);
    p.airRaid = 0.34;
    p.inv = Math.max(p.inv, 0.28);
    p.attack = p.total = 0.24;
    p.hit = false;
    this.swingSerial++;
    const dmg = Math.round(st.atk * 2.4 * st.power);
    for (const o of this.mobs) {
      if (o.hp > 0 && dist(p, o) <= 185 + o.size * 0.2) {
        this.damage(o, dmg, true, "airRaid", 16, {
          swingSerial: this.swingSerial,
          weight: 3,
          finisher: true,
          hitStun: 0.3,
          knockMult: 1.35,
        });
      }
    }
    this.addAvatarCharge(10);
    this.emit("fx", "airRaid", p);
    return true;
  }

  dragonSwing(moveDir = null) {
    const p = this.p;
    const st = stats(this.s);
    const manualVec =
      moveDir && Math.hypot(moveDir.x, moveDir.y) > 0.15
        ? unit(moveDir.x, moveDir.y)
        : p.attackAimDir || null;
    p.attackAimDir = null;
    if (manualVec) p.dir = manualVec;
    const m = selectTarget(p, this.mobs, manualVec || p.dir, !!manualVec);
    this.buf = 0;
    this.stop();
    const idx = p.chain > 0 ? (p.dragonCombo + 1) % dragonStrikes.length : 0;
    p.dragonCombo = idx;
    p.combo = idx;
    const ds = dragonStrikes[idx];
    this.swingSerial++;
    p.attack = p.total = ds.span;
    p.chain = ds.span + 0.52;
    p.focus = m;
    p.aim = m && dist(p, m) > 0.01 ? toward(p, m) : { ...p.dir };
    p.step = m
      ? Math.min(ds.step, Math.max(0, dist(p, m) - 72 - m.size * 0.12))
      : ds.step * 0.3;
    if (Math.abs(p.aim.x) > 0.1) p.face = Math.sign(p.aim.x);
    p.hit = true;
    p.dragonStrikePending = ds;
    this.emit("fx", "windup", p, idx);
  }

  detonate() {
    const p = this.p,
      full = p.enhanced,
      st = stats(this.s);
    if(full)finale(p);
    this.emit("fx", full ? "nova" : "spell", p);
    let hitAny = false;
    let firstHit = null;
    const harmMult = full ? 1 + (st.talents?.harmonyDmgBonus || 0) : 1;
    for (const o of this.mobs)
      if (dist(p, o) < (full ? 370 : 268)) {
        hitAny = true;
        if (!firstHit) firstHit = o;
        this.damage(
          o,
          Math.round(st.atk * 1.35 * (full ? 8.4 : 4.8) * st.power * harmMult),
          true,
          full ? "nova" : "spell",
        );
      }
    if (firstHit) this.triggerStarburst(firstHit, st);
    if (st.talents?.astralDescent) {
      const anchor = firstHit || p;
      this.deployAstralDescent(anchor.x, anchor.y, st);
    }
    if (hitAny && st.bellheart4) {
      const prevHp = this.s.hp;
      this.s.hp = Math.min(
        st.max,
        this.s.hp + Math.max(4, Math.round(st.max * 0.03 * st.healMult)),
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
    p.chargeRelease = 0.3;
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
        const critChance=st.critRate+(p.ars.weapon===1?this.flow241.meter*.022:0);
          const gearCrit = critChance>0 && Math.random()<critChance;
        const critical = tier >= 2 || p.buff > 0 || gearCrit;
        const dmg = Math.round(
          st.atk *
            CHARGE_MULT[tier] *
            st.power *
            (1 + (tier === 3 ? st.talents?.finisherDmgBonus || 0 : 0)) *
            (p.buff > 0 ? 1.5 : 1) *
            (tier === 1 && gearCrit ? st.critMult || 1.35 : 1),
        );
        this.damage(o, dmg, critical, "charge", tier === 3 ? 16 : 6, {
          swingSerial: this.swingSerial,
          chargeTier: tier,
          finisher: tier === 3,
          weight: tier + 1,
          hitStun: tier === 3 ? 0.45 : tier === 2 ? 0.28 : 0.18,
        });
        if (tier === 3 && st.talents?.finisherEnergy > 0) {
          p.energy = Math.min(100, p.energy + st.talents.finisherEnergy);
        }
        if (o.hp > 0) {
          o.burnTimer = 4.0;
          o.burnTick = 0.5;
          const enhMult =
            (st.dragon?.enhancedWeaponPassive ? 1.35 : 1) *
            (st.talents?.elementMult || 1);
          o.burnDps = Math.max(4, Math.round(st.atk * (0.28 + tier * 0.14) * enhMult));
        }
      }
    }
    if (connected) p.buff = 0;
    return true;
  }

  applyFrost(o, st, layers = 1) {
    if (!o || o.hp <= 0 || (layers === 1 && o.lastFrostSwing === this.swingSerial)) return;
    if (o.type === 7) return;
    if (o.type === 3 && o.frostImmune > 0) return;
    if (o.type !== 3 && o.frozen > 0) return;
    o.lastFrostSwing = this.swingSerial;
    o.frostStacks = Math.min(FROST_MAX_STACKS, (o.frostStacks || 0) + layers);
    o.frostTimer = FROST_DURATION;
    if (o.frostStacks >= FROST_MAX_STACKS) {
      if (o.type === 3 || o.type === 8) {
        // Boss frost poise break instead of infinite freeze
        o.frostStacks = 0;
        o.frostTimer = 0;
        o.frostImmune = o.challenge ? 4.25 : o.type === 3 ? 3.3 : FROST_BOSS_IMMUNE_SEC;
        // A passive freeze can still shatter scales but cannot cancel a trial
        // charge or its signature breath. Active frost remains a deliberate counter.
        if (o.type !== 3 || (!o.rush && !(o.wind && (o.mode === "rush" || o.mode === "breath")))) {
          o.wind = 0;
          o.rush = 0;
          o.stun = Math.max(o.stun || 0, o.challenge ? .55 : o.type === 3 ? 1.1 : 1.35);
        }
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
    const enh = st.dragon?.enhancedWeaponPassive;
    const radius = FROST_SHATTER_RADIUS + (enh ? 45 : 0);
    const dmg = Math.round(
      st.atk * (enh ? 2.35 : 1.85) * (st.talents?.elementMult || 1),
    );
    for (const target of this.mobs) {
      if (target.hp <= 0) continue;
      if (dist(o, target) <= radius + target.size * 0.2) {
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
    updateFormation(p, 0);
    p.starSwords = 0;
    const enhMult = st.dragon?.enhancedWeaponPassive ? 1.25 : 1;
    const dmg = Math.max(5, Math.round(st.atk * 0.9 * st.power * enhMult));
    for (let i = 0; i < count; i++) {
      const b = p.blades[i], delay = .035 + .033 * i;
      this.shots.push({
        kind: "starsword",
        x: p.x + b.x,
        y: p.y + b.y + 36,
        startAngle: b.angle, startDelay: delay, delay,
        target: live[i % live.length],
        life: 2.2 + delay,
        speed: 640,
        d: dmg,
      });
    }
    this.emit("fx", "starLaunch", p, count);
    return count;
  }

  damage(o, d, crit = false, source = "sword", lift = 0, hitMeta = null) {
    if (o.hp <= 0 || this.nian?.finished) return;
    if (o.type === 3 && o.phaseInv > 0) return;
    if (o.type === 8 && (o.phaseInv > 0 || o.duel?.sun&&o.phase===3)) return;
    if(hitMeta?.slot241===undefined&&this.flow241.exposed(o))d=Math.round(d*1.18);
    if(source==="sword"&&this.p.ars.weapon===1&&(this.p.x-o.x)*(o.face||1)<0)d=Math.round(d*1.3);
    const strike250=direct250(source,hitMeta),form250=hitMeta?.form??this.p.ars.weapon;
    if(strike250){
      const bonus=hitMeta?.extra244||form250===4&&hitMeta?.slot241===3||source==="starsword";
      const factor=factor250(this.flow241,form250,crit,hitMeta?.slot241!=null||source==="nova"||source==="pierce",o.hp<o.max*.4,bonus);
      if(factor!==1)d=Math.round(d*factor);
    }
    if(this.run199)d=expeditionHit(this,o,d);
    if(o.duel?.world){
      d=encounterHit21(this,o,d,source,hitMeta);
      if(d<=0)return;
    }
    d=disciplineHit(this,o,source,d,hitMeta);
    d=duelHit(this,o,d,source,hitMeta);
    if(d>0)d=crownHit(this,o,d,source,hitMeta);
    collapse250(this,o);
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
          // Frontal block (reduced penalty with Sunder Blade talent)
          const blockFactor = Math.min(0.65, 0.25 + (stats(this.s).talents?.sunderBonus || 0) * 1.5);
          d = Math.max(1, Math.round(d * blockFactor));
          crit = false;
          blockedFront = true;
          this.emit("fx", "block", o);
        }
      } else if (o.guardBroken > 0) {
        d = Math.round(d * 1.45);
      }
    }

    if(d>0&&brace221(this,o,source,hitMeta,heavySource)){
      blockedFront=true;crit=false;d=Math.max(1,Math.round(d*.35));
      this.emit("fx","block",o);
    }
    if(!blockedFront){
      d=flashStrike221(this,o,d,source,hitMeta);
      d=edge222(this,o,d,source,hitMeta);
      d=groundStrike230(this,o,d,source,hitMeta,crit,stats);
    }
    if(!o.nian&&!(o.duel?.sun&&o.phase===3))
      d=starHit220(this,o,d,source,hitMeta,crit,blockedFront);
    d=depthHit(this,o,d,source,hitMeta,blockedFront);

    // Sunder Blade talent debuff amplification
    if (o.sunder > 0 && o.sunderAmp > 0 && !passiveDot) {
      d = Math.round(d * (1 + o.sunderAmp));
    }

    // Boss modifiers: Star Core damage reduction shield, stun/finisher punish, low-HP finisher bonus
    if(o.nian) {
      d=nianDamage(this.nian,d,source);
      if(d<=0)return;
    } else if (o.type === 3) {
      if (o.challenge && o.parts?.mail!==0 && !o.coreShield && !o.stun && !o.finisherReady) {
        // Aim locks at telegraph start. Pass behind the telegraph, parry,
        // or perfect dodge to bypass the frontal scales.
        const flank = o.wind > 0 && o.aim &&
          (this.p.x-o.x)*o.aim.x + (this.p.y-o.y)*o.aim.y < -10;
        if (flank) d = Math.round(d * 1.35);
        else if (source !== "parry" && source !== "afterimage" && !this.p.buff)
          d = Math.max(1, Math.round(d * .56));
      }
      if (o.coreShield) d = Math.max(1, Math.round(d * (o.challenge ? 0.18 : 0.45)));
      if (o.finisherWindow > 0) d = Math.round(d * 1.75);
      else if (o.stun > 0) d = Math.round(d * 1.6);
      if (o.finisherReady && heavySource) {
        d = Math.round(d * 1.35);
        crit = true;
      }
      // The timed three-wave practice course still allows one-shot finishes.
      if (!this.arena) d = Math.min(d, dragonDamageLimit(o));
      if (d <= 0) return;
    } else if (o.type === 8 && o.finisherWindow > 0) {
      d = Math.round(d * 1.65);
    }

    // The tutor keeps a live hurtbox without any kills, loot or phase skips.
    if(o.duel?.boss && o.phase<3)d=Math.min(d,Math.max(1,o.hp-Math.floor(o.max*(o.phase===1?.65:.3))));
    if(o.duel?.tide&&o.phase===3)d=Math.min(d,Math.max(0,o.hp-Math.floor(o.max*.12)));
    const fixedPost=o.post242==="armor"||o.post242==="sentry";
    if(o.post242==="armor"&&!(o.broken>0)&&d>0)d=Math.max(1,Math.round(d*.55));
    const prevHp = Math.max(0, o.hp);
    if (!o.tutor) o.hp -= d;
    const realDmg = o.tutor ? 0 : Math.min(prevHp, Math.max(0, d));
    let shatteredCrest=false;
    if(strike250&&realDmg&&!blockedFront&&o.type!==9&&this.arena?.mode!=="dummy"){
      const heal=drain250(this.flow241,form250,realDmg);
      if(heal)this.s.hp=Math.min(stats(this.s).max,this.s.hp+heal);
    }
    if(realDmg&&!blockedFront){
      connect221(this,o,source,hitMeta);
      shatteredCrest=contact222(this,o,source,hitMeta);
    }
    if(realDmg&&o.duel?.mirror)recordMirror(this,o,source,hitMeta);
    creditStrike(this,realDmg,source,hitMeta);
    if(realDmg&&source==="sword"&&!blockedFront&&(this.p.ars.weapon!==2||dist(this.p,o)>132))this.flow241.gain();
    if(realDmg)gainBond(this,source,crit,!blockedFront&&echo230(this,o));
    if(realDmg&&o.hp<=0)earnStar220(this,o);
    if (this.bossReport && !this.bossReport.finalized && (o.type === 3 || o.type === 8) && realDmg > 0) {
      this.bossReport.damage += realDmg;
      if (source === "execute") this.bossReport.executions++;
    }
    if (this.arena?.stats && d > 0) {
      this.arena.dojo241?.hit(d,source,hitMeta,crit);
      const stA = this.arena.stats;
      stA.started = true;
      stA.totalDamage += d;
      if (d > stA.maxHit) stA.maxHit = d;
    }
    const secondary = source === "return" || source === "wall";
    const support = source === "pet" || passiveDot || source === "echo" || source === "enchant";
    if (!support && !secondary) o.lastImpact = d;
    o.flash = passiveDot ? Math.max(o.flash || 0, 0.03) : 0.078;
    if (!secondary && source !== "pet" && source !== "burn" && o.type !== 7) {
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
      const mult = (stats(this.s).energyGainMult || 1) * (this.arena?.lesson || blockedFront ? 1 : masteryGain(this.s,hitMeta?.form??this.p.ars.weapon));
      markHit(this.p, Math.round(eGain * mult));
      if (source === "sword" || source === "charge" || source === "pierce") {
        this.addAvatarCharge(crit ? 9 : 6);
        this.addComboCharge(crit ? 10 : 7);
      }
    }
    o.source = source;
    o.angle = Math.atan2(o.y - this.p.y, o.x - this.p.x);
    if (!support && !blockedFront) {
      o.pushX = Math.cos(o.angle);
      o.pushY = Math.sin(o.angle);
      const wt = hitMeta?.weight ?? (crit ? 3 : 1);
      o.recoilWeight = wt;
      if((wt>=3||crit)&&!giant(o)&&o.type!==7&&!o.duel&&!lift)o.stumble218=this.time+.32;
      if (!giant(o) && o.type !== 7 && source === "sword" && !lift) {
        const side = Math.abs(o.pushX) > .3 ? o.pushX : this.p.face;
        o.slashKick = side*(hitMeta?.beat === 3 ? -.21 : .09 + wt*.036);
      }
      o.recoil = crit || wt >= 3 ? 0.17 : 0.095;
      if (o.type === 0) {
        o.jellyAmp = Math.min(0.24, 0.12 + wt * 0.032);
        o.jellyPhase = 0;
      } else if (o.type === 3 || o.type === 8) {
        o.tremor = Math.max(o.tremor || 0, crit || wt >= 3 ? 0.14 : 0.085);
      }
    }
    if (!fixedPost && lift > 0 && !giant(o) && o.type !== 7 && !blockedFront) {
      o.liftV = Math.max(o.liftV || 0, lift * (o.type===5 ? 6 : 11));
    }
    o.blade =
      source === "sword" || source === "charge" || source === "echo" || secondary || source === "aircut" || source === "plunge" || source === "execute"
        ? this.p.style
        : null;
    o.tier = this.p.tier;
    const heavyBlade = this.p.style?.id === "flame" || hitMeta?.form===5;
    o.hitMeta = {
      break241:hitMeta?.break241,slot241:hitMeta?.slot241,accent241:hitMeta?.accent241,
      swingSerial: hitMeta?.swingSerial ?? this.swingSerial,
      weight: hitMeta?.weight ?? (crit ? 3 : 1),
      finisher: !!hitMeta?.finisher,
      chargeTier: hitMeta?.chargeTier || 0,
      heavyBlade,
      spiritForce:hitMeta?.spiritForce||0,
      form: hitMeta?.form ?? this.p.ars.weapon,
      edgeCue: hitMeta?.edgeCue || 0,
      crestBreak: !!shatteredCrest,
      blocked: blockedFront || !!o.coreShield,
      beat: hitMeta?.beat ?? -1,
      counter: !!hitMeta?.counter,
      precise: !!hitMeta?.precise,
      height: hitMeta?.height || 0,
      source,
    };
    o.hitMeta.ascend250=!!hitMeta?.ascend250;
    o.hitMeta.passive242=!!hitMeta?.passive242;
    contact242(this,o,d,source,hitMeta);
    if(d>0&&!o.hitMeta.blocked&&!hitMeta?.passive242&&hitMeta?.slot241==null&&
      o.hitMeta.form===this.flow241.weapon&&
      (o.hitMeta.direct242||source==="swordwave"||source==="return"))
      this.flow241.extreme.hit(this.flow241,o,null,source);
    if (source === "swordwave") {
      o.hitMeta.waveStyle = hitMeta?.waveStyle;
      o.hitMeta.waveAngle = hitMeta?.waveAngle;
    }
    const wasFinisherWind =
      (o.type === 3 || o.type === 8) && o.mode === "abyssFinisher" && o.wind > 0;
    if (d > 0 && !o.isSplitChild && o.type !== 7) {
      const serial = source === "frost" ? this.waveSerial : source === "pierce" ? this.artSerial
        : source === "spell" || source === "nova" || source === "breath" || source === "foxCombo"
          ? this.time : o.hitMeta.swingSerial;
      if(!hitMeta?.passive242)rate(this.p.rating, source, serial, o.hitMeta);
      this.syncBossStats();
      this.checkRatingHints();
    }
    const wasBroken = o.broken > 0;
    this.emit("fx", "hit", o, d, crit);
    applyPoise(this,o,blockedFront);
    if (!wasBroken && o.broken > 0) {
      this.triggerHint("break");
      if (this.bossReport && !this.bossReport.finalized && (o.type === 3 || o.type === 8)) {
        this.bossReport.breaks++;
      }
    }
    if (o.tutor && d > 0) recordLessonHit(this,o);
    // Interrupt Boss Phase 4 finisher charge via poise break, parry, or weak-point break
    if (wasFinisherWind && o.hp > 0) {
      if (o.broken > 0 || source === "parry") {
        this.interruptBossFinisher(o, true);
      } else if (!passiveDot && source !== "pet") {
        o.finisherWeakHp = (o.finisherWeakHp || 0) - d * (heavySource || crit ? 1.45 : 0.7);
        if (o.finisherWeakHp <= 0) this.interruptBossFinisher(o, true);
      }
    }
    if (!fixedPost && o.hp>0 && !blockedFront && source==="sword" && hitMeta?.beat===1 && !giant(o) && o.type!==7) {
      const rising=this.p.riseSerial219===o.hitMeta.swingSerial;
      o.launch = rising?.64:.46;
      if(rising){o.liftV=Math.max(o.liftV||0,320);o.stun=Math.max(.35,o.stun||0);}
      relay220(this,o,1);
      o.rollAge = 0;
      o.rollSide = Math.abs(o.pushX) > .2 ? Math.sign(o.pushX) : this.p.face;
      o.rollDuration = o.type === 5 ? .25 : .42;
      if (!this.p.launchTarget || dist(o,this.p)<dist(this.p.launchTarget,this.p)) this.p.launchTarget=o;
      this.triggerHint("air");
    }

    // 星蚀法师: interruptible channel
    if (o.type === 6 && o.hp > 0 && o.wind > 0 && !passiveDot && source !== "pet") {
      o.wind = 0;
      o.stun = Math.max(o.stun || 0, 0.75);
      o.cool = Math.max(o.cool || 0, 1.2);
      this.emit("fx", "interrupt", o);
    }

    const u = toward(this.p, o);
    if (!fixedPost && !giant(o) && o.type !== 7 && !support && !secondary && !blockedFront) {
      const kMult = hitMeta?.knockMult ?? 1;
      if (source === "charge") {
        o.knock = (crit ? 460 : 280) * (hitMeta?.chargeTier === 3 ? 1.15 : 1);
      } else if (source === "sword" && heavyBlade) {
        o.knock = (crit ? 420 : 165) * kMult;
      } else {
        o.knock = (crit ? 325 : 106) * kMult;
      }
      if(o.hitMeta.form===5&&o.hitMeta.finisher&&o.hitMeta.direct242&&source!=="plunge"&&source!=="execute"){
        o.knock=Math.max(o.knock,hitMeta?.chargeTier===3?515:370);
        o.liftV=Math.max(o.liftV||0,hitMeta?.chargeTier===3?232:137);
      }
      if(o.seal242>this.time)o.knock=0;
      if (o.type===5) o.knock *= .64;
      if (o.type===0) o.knock *= 1.16;
      o.force = u;
      if (hitMeta?.hitStun && o.wind <= 0) {
        o.stun = Math.max(o.stun || 0, hitMeta.hitStun);
      }
      if (crit && o.wind > 0) {
        // Crystal Guard heavySlam & ironclad elites resist normal crits during windup; heavy/parry/break still interrupts.
        const superArmor =
          (o.type === 5 && o.mode === "heavySlam" && !heavySource) ||
          (o.affixes?.includes("ironclad") && !heavySource);
        if (!superArmor) {
          o.wind = 0;
          o.stun = Math.max(o.stun || 0, hitMeta?.hitStun || 0.34);
        }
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
      // A lethal nested shatter already paid out this kill.
      if (o.hp <= 0) return;
    }

    // Check Boss phase transitions while still alive
    if (o.tutor) return;
    if (o.nian) return checkNian(this);
    if (o.duel) return duelHurt(this,o,source);
    if (o.type === 3 && o.hp > 0) {
      this.checkBossPhase(o);
    }
    if (o.type === 8 && o.hp > 0) {
      this.checkMirrorBossPhase(o);
    }

    if (o.isDummy || o.type === 9) {
      o.hp = o.max;
      return;
    }
    if (o.hp > 0) return;

    // Star Core destroyed: break Boss shield when all cores are down
    if (o.type === 7) {
      this.emit("fx", "coreDestroy", o);
      const boss = o.bossRef || this.mobs.find((m) => m.type === 3 && m.hp > 0);
      if (boss && boss.hp > 0 && boss.coreShield && --boss.coresLeft === 0) {
        boss.coreShield = false;
        boss.wind = 0;
        boss.rush = 0;
        boss.stun = Math.max(boss.stun || 0, 2.6);
        this.emit("fx", "coreBreak", boss);
        this.note("星核粉碎 · "+(this.run199?.name||"噬音星龙")+"陷入虚弱！");
      }
      return;
    }

    o.deathStyle = source === "burn" ? "flame" : source === "starsword" ? "night"
      : source === "frost" || source === "shatter" || o.frozen > 0 ? "frost"
        : o.hitMeta.waveStyle?.id || o.blade?.id || this.p.style?.id || "frost";
    this.p.finishPose = true;
    this.emit("fx", "pop", o);
    this.emit("fx", "orb", o, this.p);
    // Elite Split affix: spawns 2 weakened non-mutating, zero-reward split children on death
    if (o.affixes?.includes("split") && !o.isSplitChild) {
      this.spawnSplitChildren(o);
    }
    const s = this.s;
    if (o.type === 3) {
      // Clean up any leftover Star Cores, hazards, and Dark Night state
      for (const m of this.mobs) if (m.type === 7) m.hp = 0;
      this.hazards = [];
      this.darkNight = false;
    }
    if(this.run199)return;
    if(!this.arena&&!this.nian&&o.type===3&&s.nian.wins&&s.nian.follow)remember(s,8);
    if (this.arena) {
      this.arena.count++;
      if (o.type === 3 || o.type === 8) {
        const arenaRewards =
          this.arena.mode === "waves"
            ? ["经验 +24", "金币 +32", "星矿 +1"]
            : ["训练模式 · 不计入正式存档奖励"];
        this.finalizeBossReport(arenaRewards);
      }
      return;
    }
    if (this.evoTrial) {
      const aliveTrial = this.mobs.filter((m) => m.hp > 0 && m.type !== 7).length;
      if (aliveTrial === 0) {
        const tr = this.evoTrial;
        this.evoTrial = null;
        completeEvolutionTrial(s, tr.trialId);
        const matKey = tr.stageId >= 4 ? "soulcore" : tr.stageId === 3 ? "moonscale" : "starlight";
        const matLabel = matKey === "soulcore" ? "龙魂核心" : matKey === "moonscale" ? "月华龙鳞" : "星辉结晶";
        grantMaterial(s, matKey, 2);
        this.p.victory = 1.8;
        this.reward(160, 220);
        this.note(`觉醒试炼通过 · 已解锁「${tr.name}」进化资格！`);
        const rep = this.finalizeBossReport([
          `解锁「${tr.name}」进化资格`,
          `${matLabel} +2`,
          "经验 +160",
          "金币 +220",
        ]);
        this.save();
        if (rep) this.emit("panel", "bossSummary", rep);
      }
      return;
    }
    if (o.nightEcho) {
      // This foe is bound to its tale: no normal respawn, drops, bounty
      // credit or accidental progress on the grove's early battle tutorial.
      this.hazards = this.hazards.filter(h => !h.nightEcho);
      if (s.zone === 3 && s.echoes?.step[3] === 3) {
        s.echoes.step[3] = 4;
        this.save();
        this.note("海雾散去 · 回到幽船，点亮归航灯");
        if (dist(this.p, ECHOES[3]) <= 110) this.emit("panel", "echo");
      }
      return;
    }
    // The ordinary reward path below already saves after the kill. Roll once,
    // after training, sealed encounters and story-only opponents return.
    const relic=o.isSplitChild||o.isMirrorClone?"":relicDrop250(s,this.p.ars.weapon,o.type===3||o.type===8,o.isElite);
    if(relic&&o.type!==3&&o.type!==8)this.note(relic);
    if (o.type === 8) {
      // Dedicated Awakening Boss 「镜渊星影」 defeated
      for (const m of this.mobs) if (m.isMirrorClone) m.hp = 0;
      this.hazards = [];
      this.shots = [];
      this.p.victory = 1.8;
      const aw = ensureAwakening(s);
      aw.bossDefeated = true;
      aw.bossKills = (aw.bossKills || 0) + 1;
      completeEvolutionTrial(s, "trial_astral");
      if (aw.step === 18) {
        const node = AWAKENING_NODES[18];
        const rep = this.finalizeBossReport([
          "觉醒篇章推进",
          "星界龙魂试炼达成",relic,
        ]);
        this.emit("talk", node.lines, () => {
          this.advanceAwakening(18);
          if (rep) this.emit("panel", "bossSummary", rep);
        });
      } else {
        grantMaterial(s, "soulcore", 2);
        grantMaterial(s, "moonscale", 1);
        grantMaterial(s, "starlight", 1);
        const xpPaid = rewardStyle(this, o, 220);
        this.reward(xpPaid, 280);
        const bonus219=dragonLoot219(this,o);
        const dropped = this.grantGear({ minRarity: 4, tierBonus: 0.3, forceSet: true }, o);
        this.note("击败镜渊星影 · 龙魂核心 +2  月华龙鳞 +1");
        const rep = this.finalizeBossReport([
          `经验 +${xpPaid}`,
          "金币 +280",
          "龙魂核心 +2",
          "月华龙鳞 +1",
          "星辉结晶 +1",
          dropped ? `装备「${dropped.name}」` : null, bonus219,relic,
        ]);
        if (rep) this.emit("panel", "bossSummary", rep);
      }
      this.sayBanter("bossKill");
      this.checkSoundscape();
      this.refresh();
      this.save();
      return;
    }
    if (o.type === 3) {
      this.p.victory = 1.6;
      const wasTrial = !!this.trial;
      if (this.trial) {
        s.trial++;
        this.trial = false;
        grantMaterial(s, "moonscale", 1);
        grantMaterial(s, "soulcore", 1);
        this.note("试炼成功 · 星矿 +5  月华龙鳞 +1  龙魂核心 +1");
      } else {
        s.stage = 9;
        grantMaterial(s, "starlight", 2);
        this.note("噩梦散去 · 和晚安对话");
      }
      s.ore += 5;
      this.shots = [];
      this.sayBanter("bossKill");
      this.checkSoundscape();
      this.refresh();
      const xpPaid = rewardStyle(this, o, 130);
      this.reward(xpPaid, 180);
      const bonus219=dragonLoot219(this,o);
      const dropped = this.grantGear({ minRarity: 3, tierBonus: 0.25, forceSet: true }, o);
      const rep = this.finalizeBossReport([
        `经验 +${xpPaid}`,
        "金币 +180",
        "星矿 +5",
        wasTrial ? "月华龙鳞 +1" : "星辉结晶 +2",
        wasTrial ? "龙魂核心 +1" : null,
        dropped ? `装备「${dropped.name}」` : null, bonus219,relic,
      ]);
      if (rep) this.emit("panel", "bossSummary", rep);
    } else {
      if (o.isSplitChild) return;
      eliteLoot219(this,o);
      if (!o.isMirrorClone&&!o.world219) {
        this.queue.push({ at: this.time + 14, type: o.type, ...o.home });
      }
      s.ore++;
      s.kills++;
      spiritKill(this);
      // Stage 6 Step 4: Partner Co-op defeat 2 enemies in Moon Grove
      const awKill = ensureAwakening(s);
      if (isAwakeningUnlocked(s) && awKill.step === 4 && s.zone === 1) {
        awKill.kills = (awKill.kills || 0) + 1;
        if (awKill.kills >= 2) {
          const node4 = AWAKENING_NODES[4];
          this.emit("talk", node4.lines, () => this.advanceAwakening(4));
        } else {
          this.note(`狐火协力驱散暗影 ${awKill.kills}/2`);
        }
      }
      if (o.type === 4 || o.type === 5 || o.type === 6) {
        if (Math.random() < 0.45) {
          grantMaterial(s, "starlight", 1);
          this.note("精英掉落 · 星辉结晶 +1");
        }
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
      const rMult = o.rewardMult || 1;
      this.reward(
        rewardStyle(this, o, o.xpReward ?? Math.round((mobXp[o.type] ?? 24) * rMult)),
        o.coinReward ?? Math.round((mobCoins[o.type] ?? 20) * rMult),
      );
      const tierIdx = Math.min(3, o.type);
      const dropChance = o.isSplitChild
        ? 0
        : (0.32 + tierIdx * 0.1) * (o.isElite ? 1.85 : 1) * Math.min(1.4, rMult);
      if (dropChance > 0 && Math.random() < Math.min(0.95, dropChance)) {
        this.grantGear(
          {
            minRarity: o.isElite ? 2 : 0,
            tierBonus: tierIdx * 0.08 + (o.isElite ? 0.28 : 0) + (rMult - 1) * 0.15,
            forceSet: o.isElite && o.affixes?.length >= 2,
          },
          o,
        );
      }
    }
  }

  returnBlade241(attacker){
    const p=this.p,st=stats(this.s);
    p.starGuard=.42;p.inv=Math.max(p.inv,.35);p.energy=Math.min(100,p.energy+24);
    rate(p.rating,"parry",this.swingSerial);
    if(this.bossReport&&!this.bossReport.finalized)this.bossReport.parries++;
    this.syncBossStats();this.checkRatingHints();
    rewardGuard(p);mirrorReady(this,attacker);
    if(!sendBack220(this,attacker,st))reflect21(this,attacker,arts.guard.range+(st.talents?.parryRangeBonus||0));
    this.emit("fx","parry",p);
  }

  hurt(d, attacker = null) {
    const p = this.p,
      s = this.s;
    if (this.ko || this.arena?.finished || this.nian?.finished) return;
    if (p.inv > 0) {
      if (p.dash > 0 && p.buff <= 0) {
        const st = stats(s);
        clearDodge(p);
        p.buff = 2.5;
        p.counterTarget = attacker && this.mobs.includes(attacker) ? attacker : null;
        p.energy = Math.min(100, p.energy + 32 + (st.moonwing4 ? 15 : 0));
        p.perfect = 0.65;
        perfect220(this);this.flow241.dodge();
        p.skill = Math.max(0, p.skill - 3);
        this.kLock241=Math.min(this.kLock241,p.skill);
        if (this.activeWeaponStyle().id === "bell") p.bellGrace = true;
        this.addAvatarCharge(15);
        rate(p.rating, "perfect", this.time);
        if (this.bossReport && !this.bossReport.finalized) this.bossReport.perfectDodges++;
        this.syncBossStats();
        this.triggerHint("perfect");
        this.checkRatingHints();
        this.emit("fx", "perfect", p);gainBond(this,"perfect");
        // Stage 2: Perfect-dodge Starlight Afterimage counter-burst
        if (st.dragon?.starAfterimage) {
          const afterDmg = Math.round(
            st.atk * (1.15 + (st.talents?.afterimageMult || 0)) * st.power,
          );
          this.emit("fx", "starAfterimage", p);
          for (const m of this.mobs) {
            if (m.hp > 0 && dist(p, m) <= 155 + m.size * 0.2) {
              this.damage(m, afterDmg, true, "afterimage");
            }
          }
        }
      }
      return;
    }
    const stance=this.flow241.cast,waiting=stance?.id===17&&!stance.parried;
    d=this.flow241.defend(d,attacker);
    if(waiting&&stance.parried===2)this.returnBlade241(attacker);
    if(d<=0)return;
    const draw=p.ars.skill;
    if(draw.weapon===5&&draw.life>0&&draw.age<=.175&&!draw.counter&&!p.dash){
      draw.counter=1;
      p.shield=arts.guard.duration+(stats(s).talents?.shieldDurBonus||0);
      p.shieldStart=p.shield;
    }
    if (p.shield > 0) {
      const a = arts.guard;
      const stG = stats(s);
      const totalDur = a.duration + (stG.talents?.shieldDurBonus || 0);
      if (p.shield > totalDur - a.parry + 1e-9) {
        p.shield = 0;
        p.absorbShield = 0;
        p.inv = 0.35;
        p.counterAnim = 0.35;
        p.energy = Math.min(100, p.energy + 24);
        const st = stG;
        const maxSwords = STAR_SWORD_MAX + (st.dragon?.enhancedWeaponPassive ? 2 : 0);
        const weapon = this.activeWeaponStyle().id;
        if (weapon === "night") {
          // Two enter orbit on impact. The third resolves on the next combat tick.
          p.starSwords = Math.min(maxSwords, (p.starSwords || 0) + 2);
          p.pendingStar = p.starSwords < maxSwords ? 1 : 0;
          this.emit("fx", "starGain", p, p.starSwords);
        } else if (weapon === "bell") {
          p.bellDance = st.dragon?.enhancedWeaponPassive ? 6.8 : BELL_DANCE_SEC;
          p.dashCharges = st.dragon?.maxDashCharges || 1;
          p.dashRecharge = p.cool = 0;
          this.emit("fx", "bellDance", p);
        } else if (weapon === "flame") {
          p.quickCharge = 3;
        }
        this.swingSerial++;
        this.addAvatarCharge(15);
        rate(p.rating, "parry", this.swingSerial);
        if (this.bossReport && !this.bossReport.finalized) this.bossReport.parries++;
        this.syncBossStats();
        this.checkRatingHints();
        p.starGuard = .42;
        rewardGuard(p);
        mirrorReady(this,attacker);
        if(!sendBack220(this,attacker,st))reflect21(this,attacker,a.range + (st.dragon?.dragonCounter ? 70 : 0) + (st.talents?.parryRangeBonus || 0));
        this.emit("fx", "parry", p);
        const parryRange =
          a.range +
          (st.dragon?.dragonCounter ? 70 : 0) +
          (st.talents?.parryRangeBonus || 0);
        const parryMult =
          a.power +
          (st.dragon?.dragonCounter ? 1.4 : 0) +
          (st.talents?.parryDmgBonus || 0);
        if (st.dragon?.dragonCounter) {
          this.emit("fx", "dragonCounter", p);
        }
        if (st.talents?.parryHealPct > 0) {
          const prevHp = s.hp;
          const healAmt = Math.max(4, Math.round(st.max * st.talents.parryHealPct * st.healMult));
          s.hp = Math.min(st.max, s.hp + healAmt);
          if (s.hp > prevHp) this.emit("fx", "heal", p, s.hp - prevHp);
        }
        for (const m of this.mobs) {
          if (m.hp <= 0 || dist(m, p) > parryRange) continue;
          if (weapon === "frost") this.applyFrost(m, st, 2);
          this.damage(m, Math.round(st.atk * parryMult), true, "parry");
          m.wind = m.rush = 0;
          m.stun = Math.max(m.stun, st.dragon?.dragonCounter ? 0.9 : 0.5);
          if (!giant(m) && m.type !== 7) {
            m.knock = 600;
            m.force = toward(p, m);
          }
        }
        return;
      }
      d = Math.max(1, Math.round(d * 0.25));
      this.emit("fx", "block", p);
    }
    if(p.ars.weapon===5 && (p.charging || p.ars.skill.life>0 && p.ars.skill.weapon===6 && p.cast)){
      d=Math.max(1,Math.round(d*.58));
      this.emit("fx","block",p);
    }
    const stHurt = stats(s);
    const tbHurt = stHurt.talents || {};
    const armour=armour250(this.flow241),ward=ward250(this.flow241);
    if(ward<1&&d>0)d=Math.max(1,Math.round(d*ward));
    if (tbHurt.damageReducePct > 0) {
      d = Math.max(1, Math.round(d * (1 - tbHurt.damageReducePct)));
    }
    if (p.aegisBuff > 0) {
      d = Math.max(1, Math.round(d * 0.6));
    }
    if (p.dragonForm > 0) {
      d = Math.max(1, Math.round(d * 0.65));
    }
    // Companion Combo: Feather Sanctuary 35% DR while inside domain
    if (
      this.domains?.some(
        (dom) => dom.kind === "featherSanctuary" && dom.drPct && dist(dom, p) <= dom.r + 24,
      )
    ) {
      d = Math.max(1, Math.round(d * 0.65));
    }
    if(d>0&&(d=defend(this,guardSpirit(this,d)))<=0)return;
    // Guard Shield absorb barrier (gd_shield)
    if (p.absorbShield > 0) {
      const absorbed = Math.min(p.absorbShield, d);
      p.absorbShield -= absorbed;
      d -= absorbed;
      if (d <= 0) {
        this.emit("fx", "block", p);
        return;
      }
    }
    // Guard Capstone: Immortal Dragon Heart (gd_immortal) — prevents lethal hit once per 90s
    if (s.hp - d <= 0 && tbHurt.immortalHeart && !(p.immortalCool > 0)) {
      p.immortalCool = 90;
      p.inv = 1.5;
      p.energy = Math.min(100, p.energy + 50);
      const healAmt = Math.max(10, Math.round(stHurt.max * 0.4 * stHurt.healMult));
      s.hp = Math.min(stHurt.max, healAmt);
      this.emit("fx", "immortal", p);
      this.emit("fx", "heal", p, healAmt);
      this.note("✦ 不灭龙心触发 · 龙心复苏！");
      for (const m of this.mobs) {
        if (m.hp > 0 && dist(p, m) <= 230) {
          this.damage(m, Math.round(stHurt.atk * 2.2 * stHurt.power), true, "immortal");
          m.wind = m.rush = 0;
          m.stun = Math.max(m.stun || 0, 1.4);
          if (m.type !== 3) {
            m.knock = 620;
            m.force = toward(p, m);
          }
        }
      }
      this.save();
      return;
    }
    if(!armour)this.flow241.extreme.hurt();
    this.flow241.ascend.focus=0;
    this.flow241.weave.drop('受击');this.flow241.rhythm.reset(true);
    interruptRating(p.rating);
    p.streak = 0;
    const prevPlayerHp = s.hp;
    if(this.run199?.powers&64)d=Math.max(1,Math.ceil(d*.7));
    s.hp = Math.max(0, s.hp - d);
    soothe(this,stHurt.max);protect(this,stHurt);
    blood220(this,attacker,d,stHurt);
    if(d>0)cancelPose(p);
    if (s.hp < prevPlayerHp && this.bossReport && !this.bossReport.finalized) {
      this.bossReport.hitsTaken++;
      this.bossReport.noHit = false;
    }
    // Bluebird danger auto-shield when HP drops below 40%
    if (
      s.stage >= 7 &&
      s.pet === 1 &&
      s.hp > 0 &&
      s.hp < stHurt.max * 0.4 &&
      !(this.pet.shieldCool > 0)
    ) {
      this.pet.shieldCool = 16;
      const bar = Math.max(12, Math.round(stHurt.max * (0.16 + Math.min(20, s.bonds[1] || 0) * 0.008)));
      p.absorbShield = Math.max(p.absorbShield || 0, bar);
      this.emit("fx", "guard", p);
      this.sayBanter("lowHp");
    } else if (s.hp > 0 && s.hp < stHurt.max * 0.3) {
      this.sayBanter("lowHp");
    }
    // Near-death Aegis Shield (gd_aegis)
    if (s.hp > 0 && s.hp < stHurt.max * 0.25 && tbHurt.aegisRank > 0 && !(p.aegisCool > 0)) {
      p.aegisCool = 45;
      p.aegisBuff = 2.5;
      const pct = (15 + tbHurt.aegisRank * 8) / 100;
      const healAmt = Math.max(8, Math.round(stHurt.max * pct * stHurt.healMult));
      const prevHp = s.hp;
      s.hp = Math.min(stHurt.max, s.hp + healAmt);
      this.emit("fx", "aegis", p);
      this.emit("fx", "heal", p, Math.max(0, s.hp - prevHp));
      this.note("濒死守护触发 · 不屈星盾！");
    }
    p.inv = 0.67;
    p.flash = 0.22;
    if (p.follow) {
      cancelFollow(p);
      p.attack = 0;
    }
    if (p.dodgeComboTimer || p.dashSlashTimer) clearDodge(p);
    if(!armour)p.hitTimer = 0.24;
    if (attacker?.affixes?.includes("frostbite") || attacker?.frostbite) {
      p.slow = Math.max(p.slow || 0, 1.6);
    }
    if (!armour && d >= Math.max(18, stats(s).max * 0.12)) p.knockbackTimer = 0.28;
    this.emit("fx", "hurt", p, d);
    if (s.hp === 0) {
      if (this.nian) return finishNian(this,false);
      if (this.arena) return this.finishArena(false);
      resetWeaponState(p);
      this.clearBossReport();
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
    p.salute = 0;
    p.finishPose = false;
    const manualVec =
      moveDir && Math.hypot(moveDir.x, moveDir.y) > 0.15
        ? unit(moveDir.x, moveDir.y)
        : p.attackAimDir || null;
    p.attackAimDir = null;
    if (manualVec) p.dir = manualVec;
    const marked = counterMark(this);
    const rear = !manualVec && p.dashSlashTimer > 0 && !p.buff && behind222(this) && p.cross222;
    let m = marked || rear || selectTarget(p, this.mobs, manualVec || p.dir, !!manualVec);
    const returning=p.ars.weapon===1&&this.flow241.weave.ticket===-1;
    if(returning&&!marked&&!rear){
      // After a cross-through the movement key often still points away.
      // A reachable, explicitly aimed new enemy takes precedence over a turn.
      const last=this.flow241.weave.victim245;
      const aimed=manualVec&&m&&!(m.spawnInv>0)&&!m.gone&&!(m.phaseInv>0)&&
        dist(p,m)<=155&&visible(this.s.zone,p,m);
      if(!aimed&&last?.hp>0&&!last.gone&&!(last.phaseInv>0||last.spawnInv>0)&&
         this.mobs.includes(last)&&dist(p,last)<=205&&visible(this.s.zone,p,last))m=last;
    }
    this.buf = 0;
    this.stop();
    cancelFollow(p);
    p.airRaid = p.chargeRelease = p.counterAnim = 0;
    p.hitTimer = p.knockbackTimer = 0;
    // Perfect-dodge counter-warp: safely blink near target if walkable and unobstructed.
    if (marked) {
      const warpPt = computeCounterWarp(p, m, this.s.zone, walk, this.mobs);
      if (warpPt) {
        this.emit("fx", "warp", { x: p.x, y: p.y, face: p.face, style: p.style }, warpPt);
        p.x = warpPt.x;
        p.y = warpPt.y;
        p.counterWarp = 0.18;
      }
    }
    p.counterTarget = null;
    this.syncWeaponStyle();
    const weapon = this.activeWeapon();
    p.style = weaponStyle(weapon);
    p.tier = weaponTier(weapon?.rarity);
    this.swingSerial++;
    lockCounter221(this,marked);
    const offset = p.dodgeComboTimer > 0 && !p.buff;
    const dashSlash = p.dashSlashTimer > 0 && !p.buff;
    lock222(this,dashSlash,marked);
    p.combo = offset ? p.dodgeCombo + 1 : p.chain > 0 ? (p.combo + 1) % strikes.length : 0;
    if(returning)p.combo=this.flow241.weave.side===0?0:2;
    clearDodge(p);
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
          const enhBell = stats(this.s).dragon?.enhancedWeaponPassive;
          p.bellDance = enhBell ? 6.8 : BELL_DANCE_SEC;
          this.emit("fx", "bellDance", p);
        }
      } else {
        p.bellStreak = 0;
      }
    }
    const stSw = stats(this.s);
    p.atkSpeed = this.flow241.haste * weaponSpeedScale(p.style.id, p.bellDance) * (1 + (stSw.talents?.atkSpeedBonus || 0));
    p.attack = p.total = r.span / p.atkSpeed;
    p.chain = p.total + 0.46;
    p.focus = m;
    p.aim = m && dist(p, m) > 0.01 ? toward(p, m) : { ...p.dir };
    p.preciseWindow = (r.buffer + (stSw.talents?.preciseWinBonus || 0)) / p.atkSpeed;
    p.step = computeLungeStep(p, m, r, this.s.zone, manualVec);
    if(returning&&m&&dist(p,m)<=205&&visible(this.s.zone,p,m)){
      // Use the existing collision-tested anticipation step. Never teleport.
      p.step=Math.max(p.step,Math.min(78,dist(p,m)-112));
    }
    if (dashSlash && p.step > 0) {
      p.step += 38;
      this.emit("fx", "dashSlash", p);
    }
    adaptSwing(this);
    this.flow241.rhythm.start(this.flow241,-1,this.swingSerial);
    if (Math.abs(p.aim.x) > 0.1) p.face = Math.sign(p.aim.x);
    p.hit = true;
    p.spinReturned = false;
    p.sheatheCue = p.combo === 4;
    p.counterSwing = p.buff > 0;
    this.emit("fx", "windup", p, p.combo);
  }

  // Elite Affix helpers (thunder delayed lightning & split children)
  spawnAffixLightning(o) {
    if (!o?.affixes?.includes("thunder")) return;
    let cnt = 0;
    for (const h of this.hazards) if (h.kind === "lightning") cnt++;
    if (cnt >= 4) return;
    this.hazards.push({
      kind: "lightning",
      x: this.p.x,
      y: this.p.y,
      r: 62,
      delay: 0.92,
      maxDelay: 0.92,
      dmg: Math.round(o.dmg * 0.92),
    });
  }

  spawnSplitChildren(o) {
    const z = this.s.zone;
    this.emit("fx", "split", o);
    for (const side of [-1, 1]) {
      const cx = o.x + side * 46;
      const cy = o.y + side * 14;
      const sx = walk(z, cx, cy) ? cx : o.x;
      const sy = walk(z, cx, cy) ? cy : o.y;
      const child = this.spawn(o.type, sx, sy, {
        isSplitChild: true,
        noMutate: true,
        mode: "splitChild",
      });
      child.cool = 1.0;
    }
  }

  // Group melee coordinator: cap simultaneous active melee attackers so crowds don't stunlock the player.
  canStartMeleeAttack(o) {
    if (o.type === 3 || o.type === 8 || o.type === 6) return true;
    const cap = getDifficultyPreset(this.difficulty).nightmareAI ? 3 : 2;
    let active = 0;
    for (const m of this.mobs) {
      if (m === o || !(m.hp > 0) || m.type === 3 || m.type === 7 || m.type === 8 || m.type === 9) continue;
      if (m.wind > 0 || m.rush > 0 || m.pounce > 0 || m.leap > 0) active++;
    }
    return active < cap;
  }

  enemy(o, dt) {
    if (o.isDummy || o.type === 9) {
      for (const k of ["flash", "stun", "sunder"]) {
        if (o[k] > 0) o[k] = Math.max(0, o[k] - dt);
      }
      updateReaction(this, o, dt);
      o.recoil = Math.max(0, (o.recoil || 0) - dt);
      if (o.slow > 0) o.slow -= dt;
      if (o.frostTimer > 0) {
        o.frostTimer = Math.max(0, o.frostTimer - dt);
        if (o.frostTimer <= 0 && !(o.frozen > 0)) o.frostStacks = 0;
      }
      if (o.frozen > 0) {
        o.frozen = Math.max(0, o.frozen - dt);
        if (o.frozen <= 0) o.frostStacks = 0;
      }
      if (o.burnTimer > 0) {
        o.burnTimer = Math.max(0, o.burnTimer - dt);
        o.burnTick = (o.burnTick || 0) - dt;
        if (o.burnTick <= 0) {
          o.burnTick += 0.5;
          this.damage(o, o.burnDps || 4, false, "burn");
        }
      }
      if (o.hp < o.max) o.hp = o.max;
      return;
    }
    const p = this.p,
      z = this.s.zone,
      boss = o.type === 3,
      d = dist(p, o),
      u = toward(o, p);
    for (const k of ["cool", "flash", "stun", "phaseInv", "whiffStun", "breathPunish", "retreatCool", "sunder", "blinkCool", "finisherCool", "finisherWindow"]) {
      if (o[k] > 0) o[k] = Math.max(0, o[k] - dt);
    }
    if (o.ringWave2 > 0) {
      o.ringWave2 -= dt;
      if (o.ringWave2 <= 0) {
        o.ringWave2 = 0;
        this.fireGappedRing(o, 215, 0.18);
      }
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
    updateReaction(this,o,dt);
    if(o.hp<=0) return;
    o.recoil = Math.max(0, (o.recoil || 0) - dt);
    if (o.tremor > 0) o.tremor = Math.max(0, o.tremor - dt);
    if (o.jellyAmp > 0.004) {
      o.jellyPhase = (o.jellyPhase || 0) + dt * 34;
      o.jellyAmp *= Math.exp(-dt * 9.5);
    } else {
      o.jellyAmp = 0;
    }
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
    if (o.nian) return tickNian(this,dt);
    if (o.duel && duelAI(this,o,dt)) return;
    if ((boss || o.type === 8) && o.phaseInv > 0) return;
    if (o.stun > 0) return;
    if (o.tutor) return tutorTurn(this,o,dt);

    // Dedicated Awakening Boss 「镜渊星影」 (type 8) 4-Phase AI
    if (o.type === 8) {
      if (o.fanSweep > 0) {
        o.fanSweep = Math.max(0, o.fanSweep - dt);
        const frac = 1 - o.fanSweep / (o.fanSweepDur || 1.05);
        o.fanSweepAng = o.fanSweepStart + o.fanSweepSpan * frac;
        o.fanSweepTick = (o.fanSweepTick || 0) - dt;
        if (o.fanSweepTick <= 0) {
          o.fanSweepTick = 0.22;
          const angP = Math.atan2(p.y - o.y, p.x - o.x);
          const diff = Math.abs(Math.atan2(Math.sin(angP - o.fanSweepAng), Math.cos(angP - o.fanSweepAng)));
          if (d <= (o.fanSweepRadius || 255) && diff <= 0.28) {
            this.hurt(Math.round(o.dmg * 1.12), o);
          }
        }
        if (o.fanSweep <= 0) {
          o.cool = (o.frenzy ? 0.72 : 0.95) * (o.cadence || 1);
        }
        return;
      }
      if (o.rush > 0) {
        o.rush -= dt;
        move(z, o, o.aim.x * 780 * dt, o.aim.y * 780 * dt);
        if (d < 78) this.hurt(o.dmg, o);
        if (o.rush <= 0) {
          this.hazards.push({
            kind: "sigil",
            x: o.x,
            y: o.y,
            r: 86,
            delay: 0.95,
            maxDelay: 0.95,
            dmg: Math.round(o.dmg * 1.1),
          });
          o.stun = 0.75;
        }
        return;
      }
      if (o.wind > 0) {
        o.wind -= dt;
        if (o.wind <= 0) {
          const fMult = o.frenzy ? 0.76 : 1;
          if (o.mode === "rush") {
            o.rush = 0.38;
            this.emit("fx", "rush", o);
          } else if (o.mode === "claw") {
            const toP = toward(o, p);
            const dot = toP.x * o.aim.x + toP.y * o.aim.y;
            if (d < o.radius + 12 && dot > 0.1) this.hurt(Math.round(o.dmg * (o.clawSeq > 0 ? 1.12 : 1)), o);
            this.emit("fx", "strike", { x: o.x + o.aim.x * 85, y: o.y + o.aim.y * 85 });
            if (o.clawSeq === 0 && d < 220) {
              o.clawSeq = 1;
              o.mode = "claw";
              o.aim = toward(o, p);
              o.mark = pos(p.x, p.y);
              o.radius = 165;
              o.duration = o.wind = 0.42;
              return;
            }
            o.clawSeq = 0;
          } else if (o.mode === "fanBreath") {
            const baseA = Math.atan2(o.aim.y, o.aim.x);
            const dir = o.cycle % 2 ? 1 : -1;
            o.fanSweepStart = baseA - 0.68 * dir;
            o.fanSweepSpan = 1.36 * dir;
            o.fanSweepAng = o.fanSweepStart;
            o.fanSweepDur = o.fanSweep = 1.05;
            o.fanSweepTick = 0.08;
            this.emit("fx", "breath", o);
            return;
          } else if (o.mode === "ringBarrage") {
            this.fireGappedRing(o, 170, 0);
            o.ringWave2 = 0.36;
            this.emit("fx", "rush", o);
          } else if (o.mode === "abyssFinisher") {
            if (d < (o.radius || 340)) this.hurt(Math.round(o.dmg * 2.65), o);
            this.emit("fx", "abyssFinisher", o);
            o.finisherCool = 11.5;
          } else if (o.mode === "bolt") {
            const count = o.phase >= 2 ? 4 : 2;
            for (let j = 0; j < count; j++) {
              const ang = Math.atan2(u.y, u.x) + (j - (count - 1) / 2) * 0.34;
              this.shots.push({
                owner:o,
                kind: "homing",
                x: o.x,
                y: o.y,
                vx: Math.cos(ang) * 215,
                vy: Math.sin(ang) * 215,
                speed: 215,
                turn: 1.65,
                d: Math.round(o.dmg * 0.85),
                life: 3.0,
              });
            }
            this.emit("fx", "strike", o);
          } else if (o.mode === "tail") {
            if (d < o.radius + 10) this.hurt(Math.round(o.dmg * 1.15), o);
            this.emit("fx", "sigilHit", { x: o.x, y: o.y, r: o.radius });
          }
          o.cool = (o.phase >= 2 ? 0.85 : 1.05) * fMult * (o.cadence || 1);
        }
        return;
      }
      o.face = u.x > 0 ? -1 : 1;
      if (o.cool <= 0 && d < 420) {
        if (o.finalPhase && o.finisherCool <= 0) {
          o.mode = "abyssFinisher";
          o.aim = u;
          o.mark = pos(o.x, o.y);
          o.radius = 340;
          o.duration = o.wind = 2.35;
          o.finisherWeakHp = o.finisherWeakMax = Math.max(85, Math.round(o.max * 0.045));
          o.finisherCool = 11.5;
          this.note("⚡ 镜影终结蓄力 · 破韧 / 星反 / 强攻弱点打断！");
          return;
        }
        const seq =
          o.phase >= 3
            ? ["ringBarrage", "fanBreath", "claw", "rush", "tail"]
            : o.phase >= 2
              ? ["fanBreath", "claw", "tail", "bolt", "rush"]
              : ["claw", "bolt", "rush"];
        const mode = seq[o.cycle++ % seq.length];
        o.mode = mode;
        o.clawSeq = 0;
        o.aim = u;
        o.mark = pos(p.x, p.y);
        if (mode === "fanBreath") {
          o.radius = o.fanSweepRadius || 255;
          o.duration = o.wind = 0.82;
        } else if (mode === "ringBarrage") {
          o.ringGapAngle = Math.atan2(u.y, u.x) + (o.cycle % 2 ? 0.55 : -0.55);
          o.radius = 220;
          o.duration = o.wind = 0.84;
        } else {
          o.radius = mode === "tail" ? 185 : mode === "claw" ? 165 : 140;
          o.duration = o.wind = mode === "tail" ? 0.82 : 0.7;
        }
      } else if (d > 110) {
        const stepM = o.speed * dt * (o.slow > 0 ? 0.45 : 1) * (o.frenzy ? 1.15 : 1);
        move(z, o, u.x * stepM, u.y * stepM);
      }
      return;
    }

    if (boss && o.seal && lordCast(this,o,dt)) return;
    // A delayed mark pressures camping without tracking the player after lock.
    if (boss && o.challenge) {
      if (o.nightSeal || o.rush > 0 || (o.wind > 0 && (o.mode === "breath" || o.mode === "rush")) ||
          Math.hypot(p.x-o.anchorX, p.y-o.anchorY) > 78) {
        o.anchorTime = 0;
        o.anchorX = p.x;
        o.anchorY = p.y;
      } else if ((o.anchorTime += dt) >= 1.65 && !this.hazards.length) {
        this.hazards.push({
          kind: "brand", x: p.x, y: p.y, r: 91, delay: .94, maxDelay: .94,
          dmg: Math.round(o.dmg * 1.32),
        });
        o.anchorTime = -.7;
      }
    }

    // Boss Phase 2 periodic meteors (never overlapping active breath/rush)
    if (boss && o.phase === 2 && !(o.wind > 0) && !(o.rush > 0)) {
      o.meteorCool = (o.meteorCool || 0) - dt;
      if (o.meteorCool <= 0 && !this.hazards.length) {
        this.spawnMeteors(o);
        o.meteorCool = o.trialTier >= 2 ? 3.2 : 4.1;
      }
    }

    // Boss Phase 2+ sweeping fan dragon breath active state
    if (boss && o.fanSweep > 0) {
      o.fanSweep = Math.max(0, o.fanSweep - dt);
      const frac = 1 - o.fanSweep / (o.fanSweepDur || 1.15);
      o.fanSweepAng = o.fanSweepStart + o.fanSweepSpan * frac;
      o.fanSweepTick = (o.fanSweepTick || 0) - dt;
      if (o.fanSweepTick <= 0) {
        o.fanSweepTick = 0.22;
        const angP = Math.atan2(p.y - o.y, p.x - o.x);
        const diff = Math.abs(Math.atan2(Math.sin(angP - o.fanSweepAng), Math.cos(angP - o.fanSweepAng)));
        if (d <= (o.fanSweepRadius || 290) && diff <= 0.28) {
          this.hurt(Math.round(o.dmg * 1.18), o);
        }
      }
      if (o.fanSweep <= 0) {
        o.cool = (o.frenzy ? 0.82 : 1.1) * (o.cadence || 1);
      }
      return;
    }

    // Active dash/rush/pounce/retreat states
    if (o.rush > 0) {
      o.rush -= dt;
      const stride=(o.wing221===0?615:860)*dt;
      move(z,o,o.aim.x*stride,o.aim.y*stride);
      if (d < 73) this.hurt(o.dmg, o);
      if (o.rush <= 0 && o.hp > 0 && !o.phaseInv && !o.stun) {
        // Phase 2+ consecutive 2nd rush (keeps Phase 1 single rush -> echoRing intact)
        if (
          boss &&
          o.phase >= 2 &&
          o.rushChain === 0 &&
          (o.trialTier >= 1 || o.phase >= 3 || getDifficultyPreset(this.difficulty).nightmareAI)
        ) {
          o.rushChain = 1;
          o.mode = "rush";
          o.aim = toward(o, p);
          o.mark = pos(p.x, p.y);
          o.radius = 146;
          o.duration = o.wind = 0.52;
          return;
        }
        o.rushChain = 0;
        o.stun = boss ? 0.95 : 1.3;
        if (boss && o.challenge) {
          this.hazards.push(echoRing(o));
          o.cool = (o.frenzy ? 0.94 : 1.24);
          this.note("逆鳞回响 · 贴近龙身或撤出红环");
        }
      }
      return;
    }
    // Elite Affix: Frenzy (<=45% HP boosts speed & cadence) & Starfire burning trail
    const affixFrenzy = !!(o.affixes?.includes("frenzy") && o.hp / o.max <= 0.45);
    o.affixFrenzy = affixFrenzy;
    if (o.affixes?.includes("starfire") && d < 320) {
      o.starfireCool = Math.max(0, (o.starfireCool || 0) - dt);
      if (o.starfireCool <= 0) {
        let sfCnt = 0;
        for (const h of this.hazards) if (h.kind === "starfire") sfCnt++;
        if (sfCnt < 6) {
          this.hazards.push({
            kind: "starfire",
            x: o.x,
            y: o.y,
            r: 50,
            delay: 3.0,
            maxDelay: 3.0,
            tick: 0.4,
            dmg: Math.round(o.dmg * 0.45),
          });
        }
        o.starfireCool = 1.45;
      }
    }

    // Type 0: 梦魇史莱姆 airborne leap pounce + landing shockwave
    if (o.type === 0 && o.leap > 0) {
      o.leap = Math.max(0, o.leap - dt);
      const frac = 1 - o.leap / (o.leapDur || 0.36);
      if (o.leapFrom && o.leapTo) {
        const tx = o.leapFrom.x + (o.leapTo.x - o.leapFrom.x) * frac;
        const ty = o.leapFrom.y + (o.leapTo.y - o.leapFrom.y) * frac;
        move(z, o, tx - o.x, ty - o.y);
      }
      o.lift = Math.sin(frac * Math.PI) * 58;
      if (o.leap <= 0) {
        o.lift = 0;
        o.landing = 0.22;
        if (dist(p, o) <= (o.radius || 78)) this.hurt(Math.round(o.dmg * 1.15), o);
        this.spawnAffixLightning(o);
        this.emit("fx", "touchdown", o);
        this.emit("fx", "sigilHit", { x: o.x, y: o.y, r: o.radius || 78 });
        o.cool = 1.45 * (o.cadence || 1) * (affixFrenzy ? 0.72 : 1);
      }
      return;
    }
    if (o.type === 4 && o.pounce > 0) {
      o.pounce -= dt;
      move(z, o, o.aim.x * 700 * dt, o.aim.y * 700 * dt);
      if (!o.pounceHit && d < 68) {
        o.pounceHit = true;
        this.hurt(o.dmg, o);
      }
      if (o.pounce <= 0) {
        if (!o.pounceHit) {
          // Whiffed pounce creates clear counter-attack window (larger after 2nd chain)
          const whiff = o.pounceChain > 0 ? 1.35 : 1.15;
          o.stun = whiff;
          o.whiffStun = whiff;
          o.pounceChain = 0;
          o.cool = 1.35 * (o.cadence || 1) * (affixFrenzy ? 0.72 : 1);
        } else if (o.pounceChain === 0 && (this.s.level >= 5 || getDifficultyPreset(this.difficulty).nightmareAI)) {
          // Connected 1st pounce chains into a swift 2nd pounce with clear telegraph
          o.pounceChain = 1;
          o.mode = "pounce";
          o.aim = toward(o, p);
          o.mark = pos(p.x, p.y);
          o.radius = 68;
          o.duration = o.wind = 0.44;
        } else {
          o.pounceChain = 0;
          o.cool = 1.35 * (o.cadence || 1) * (affixFrenzy ? 0.72 : 1);
        }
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
        } else if (o.mode === "leap") {
          o.leapFrom = pos(o.x, o.y);
          o.leapTo = walk(z, o.mark.x, o.mark.y) ? pos(o.mark.x, o.mark.y) : pos(o.x, o.y);
          o.leapDur = o.leap = 0.36;
          this.emit("fx", "rush", o);
          return;
        } else if (o.mode === "blink") {
          // The keeper leaves a delayed, telegraphed undertow at its old
          // position. Dodging through the slash is safe toward the shore.
          if (o.nightEcho) this.hazards.push({
            kind: "sigil", nightEcho: true, x: o.x, y: o.y, r: 64,
            delay: 1.25, maxDelay: 1.25, dmg: Math.round(o.dmg * .8),
          });
          if (o.mark && walk(z, o.mark.x, o.mark.y)) {
            o.x = o.mark.x;
            o.y = o.mark.y;
          }
          o.blinkCool = (o.nightEcho ? 2.4 : 3.8) * (o.cadence || 1);
          // Follow blink with a clearly telegraphed flank slash (never zero-warning damage)
          o.mode = "smash";
          o.aim = toward(o, p);
          o.mark = pos(p.x, p.y);
          o.radius = 70;
          o.duration = o.wind = 0.4;
          this.emit("fx", "rush", o);
          return;
        } else if (o.mode === "shieldBash") {
          const dot = u.x * o.aim.x + u.y * o.aim.y;
          if (d < o.radius + 10 && dot > 0.15) {
            this.hurt(Math.round(o.dmg * 0.92), o);
            move(z, p, o.aim.x * 36, o.aim.y * 36);
          }
          this.spawnAffixLightning(o);
          this.emit("fx", "strike", { x: o.x + o.aim.x * 52, y: o.y + o.aim.y * 52 });
        } else if (o.mode === "heavySlam") {
          if (d < o.radius + 8) this.hurt(Math.round(o.dmg * 1.45), o);
          this.spawnAffixLightning(o);
          this.emit("fx", "touchdown", o);
          this.emit("fx", "sigilHit", { x: o.x, y: o.y, r: o.radius });
        } else if (o.mode === "pounce") {
          o.pounce = 0.34;
          o.pounceHit = false;
          this.spawnAffixLightning(o);
          this.emit("fx", "rush", o);
        } else if (o.mode === "claw") {
          const dot = u.x * o.aim.x + u.y * o.aim.y;
          const clawMult = o.delayedStrike ? 1.72 : o.clawSeq > 0 ? 1.12 : 1;
          if (o.remoteClaw ? dist(o.mark, p) < o.radius : d < o.radius && dot > Math.cos(1.05))
            this.hurt(Math.round(o.dmg * clawMult), o);
          this.emit("fx", "strike", o.remoteClaw ? o.mark : {
            x: o.x + o.aim.x * 90,
            y: o.y + o.aim.y * 90,
          });
          // Melee dual-claw combo: 1st swipe chains into a swift 2nd directional swipe
          if (boss && !o.remoteClaw && !o.delayedStrike && o.clawSeq === 0 && d < 245) {
            o.clawSeq = 1;
            o.mode = "claw";
            o.aim = toward(o, p);
            o.mark = pos(p.x, p.y);
            o.radius = 175;
            o.duration = o.wind = 0.42;
            return;
          }
          o.clawSeq = 0;
          o.delayedStrike = false;
        } else if (o.mode === "fanBreath") {
          const baseA = Math.atan2(o.aim.y, o.aim.x);
          const dir = o.cycle % 2 ? 1 : -1;
          o.fanSweepStart = baseA - 0.72 * dir;
          o.fanSweepSpan = 1.44 * dir;
          o.fanSweepAng = o.fanSweepStart;
          o.fanSweepDur = o.fanSweep = 1.15;
          o.fanSweepTick = 0.08;
          this.emit("fx", "breath", o);
          return;
        } else if (o.mode === "ringBarrage") {
          this.fireGappedRing(o, 170, 0);
          o.ringWave2 = 0.36;
          this.emit("fx", "rush", o);
        } else if (o.mode === "abyssFinisher") {
          if (d < (o.radius || 360)) this.hurt(Math.round(o.dmg * 2.75), o);
          this.emit("fx", "abyssFinisher", o);
          o.finisherCool = 11.5;
        } else if (o.mode === "tail") {
          if (d < o.radius) this.hurt(o.dmg, o);
          this.emit("fx", "strike", o);
        } else if (o.mode === "breath") {
          o.nightSeal = false;
          this.emit("fx", "breath", o);
          const inSafe = o.safeZone && dist(p, o.safeZone) <= o.safeZone.r;
          const stance=this.flow241.cast;
          const deflect=stance?.id===17&&!stance.parried&&stance.age<=.32;
          const parried = deflect||
            p.shield > arts.guard.duration + (stats(this.s).talents?.shieldDurBonus || 0) - arts.guard.parry + 1e-9;
          if (inSafe || parried) {
            if(deflect){
              this.flow241.defend(o.dmg,o);this.returnBlade241(o);
            }else if (parried) {
              p.shield = 0;
              p.inv = 0.4;
              p.energy = Math.min(100, p.energy + 24);
              rate(p.rating, "parry", this.time);
              if (this.bossReport && !this.bossReport.finalized) this.bossReport.parries++;
              this.syncBossStats();
              this.checkRatingHints();
              p.starGuard = .42;
              mirrorReady(this,o);
              this.emit("fx", "parry", p);
            }
            o.stun = Math.max(o.stun || 0, 1.9);
            o.breathPunish = 1.9;
            this.emit("fx", "bossPunish", o);
            this.note("看破吐息 · 抓住反击破绽！");
          } else if (d < o.radius) {
            this.hurt(Math.round(o.dmg * (o.challenge ? 1.8 : 1.25)), o);
          }
          o.safeZone = null;
        } else if (o.mode === "nova") {
          const n = o.phase >= 3 || o.trialTier >= 1 ? 16 : 12;
          for (let j = 0; j < n; j++)
            if (j % 4 !== 0) {
              const t = (j * Math.PI * 2) / n + o.cycle;
              this.shots.push({
                owner:o,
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
          const isNightmare = getDifficultyPreset(this.difficulty).nightmareAI;
          const offsets = isNightmare ? [-0.34, 0, 0.34] : [-0.28, 0.28];
          for (const off of offsets) {
            const ang = Math.atan2(u.y, u.x) + off;
            this.shots.push({
              owner:o,
              kind: "homing",
              x: o.x,
              y: o.y,
              vx: Math.cos(ang) * 195,
              vy: Math.sin(ang) * 195,
              speed: 195,
              turn: 1.55,
              d: o.dmg,
              life: 3.2,
              frostbite: !!o.affixes?.includes("frostbite"),
            });
          }
          this.spawnAffixLightning(o);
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
            frostbite: !!o.affixes?.includes("frostbite"),
          });
          if (getDifficultyPreset(this.difficulty).nightmareAI) {
            const side = pos(o.mark.x + -u.y * 118, o.mark.y + u.x * 118);
            if (walk(z, side.x, side.y)) {
              this.hazards.push({
                kind: "sigil",
                x: side.x,
                y: side.y,
                r: 72,
                delay: 1.28,
                maxDelay: 1.28,
                dmg: Math.round(o.dmg * 1.05),
                frostbite: !!o.affixes?.includes("frostbite"),
              });
            }
          }
          this.spawnAffixLightning(o);
          this.emit("fx", "strike", o.mark);
        } else {
          if (dist(p, o.mark) < o.radius + 8) this.hurt(o.dmg, o);
          this.spawnAffixLightning(o);
          this.emit("fx", "strike", o.mark);
        }
        const cadence = boss ? o.cadence * (o.frenzy ? 0.76 : 1) : (o.cadence || 1) * (affixFrenzy ? 0.72 : 1);
        o.cool =
          (boss ? (o.mode === "breath" || o.mode === "abyssFinisher" ? 1.55 : 0.98) : 1.35) * cadence;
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
    const step = o.speed * dt * (o.slow > 0 ? 0.45 : 1) * (affixFrenzy ? 1.35 : 1);

    if(!boss&&tactics250(this,o,dt,u,d,step))return;
    if(!boss&&tactics221(this,o,dt,u,d,step))return;

    // Type 4: 月影狼 (flanking + charged 2-stage pounce + group slot awareness)
    if (o.type === 4) {
      if (o.cool <= 0 && d < 250 && this.canStartMeleeAttack(o)) {
        o.mode = "pounce";
        o.pounceChain = 0;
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

    // Type 5: 晶甲守卫 (frontal shield tracking + alternating shield bash & charged heavy slam)
    if (o.type === 5) {
      o.guardDir = u;
      if (o.cool <= 0 && d < 105 && this.canStartMeleeAttack(o)) {
        const useHeavy = o.cycle++ % 2 === 1;
        o.mode = useHeavy ? "heavySlam" : "shieldBash";
        o.aim = u;
        o.mark = pos(p.x, p.y);
        o.radius = useHeavy ? 118 : 92;
        o.duration = o.wind = useHeavy ? 0.92 : 0.52;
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

    // Type 3: 噬音星龙 4-Phase AI
    if (boss) {
      if (o.cool <= 0 && (d < 460 || o.nightSeal)) {
        const isNightmare = getDifficultyPreset(this.difficulty).nightmareAI;
        let mode;
        if (o.nightSeal) {
          mode = "breath";
          o.cycle = 1;
        } else if (o.finalPhase && o.finisherCool <= 0) {
          mode = "abyssFinisher";
          o.finisherCool = 11.5;
        } else if (o.phase === 1) {
          mode = ["claw", "rush", "tail"][o.cycle++ % 3];
        } else if (o.phase === 2) {
          const seq = o.trialTier >= 1 || isNightmare ? ["fanBreath", "claw", "rush", "nova"] : ["fanBreath", "claw", "rush", "tail"];
          mode = seq[o.cycle++ % seq.length];
        } else {
          // Phase 3 & 4 (深渊狂暴): opens with Dark Night breath (index 0), then mixes ringBarrage, dual claw, fanBreath & rush
          const seq = ["breath", "ringBarrage", "claw", "fanBreath", "rush"];
          mode = seq[o.cycle++ % seq.length];
        }
        mode=read221(this,o,mode,d);
        mode=read250(this,o,mode,d);
        o.mode = mode;
        o.clawSeq = 0;
        o.rushChain = 0;
        o.delayedStrike = false;
        o.aim = u;
        o.mark = pos(p.x, p.y);
        o.remoteClaw = mode === "claw" && d > 174;
        if (mode === "claw") {
          o.radius = o.remoteClaw ? 101 : 175;
          if (!o.remoteClaw && ++o.clawCount % 2 === 0) {
            // Delayed heavy claw strike tests player dodge/parry timing
            o.delayedStrike = true;
            o.duration = o.wind = 0.96;
          } else {
            o.duration = o.wind = o.remoteClaw ? 0.82 : o.challenge ? 0.6 : 0.72;
          }
        } else if (mode === "tail") {
          o.radius = Math.min(255, Math.max(168, d + 24));
          o.duration = o.wind = 0.82;
        } else if (mode === "rush") {
          // The inner refuge must not be covered by a previous player mark.
          if (o.challenge && this.hazards.length) {
            this.hazards = this.hazards.filter(h => h.kind !== "brand" && h.kind !== "meteor");
          }
          o.radius = 146;
          o.duration = o.wind = o.challenge ? 0.69 : 0.8;
        } else if (mode === "fanBreath") {
          o.radius = o.fanSweepRadius || 290;
          o.duration = o.wind = 0.85;
        } else if (mode === "ringBarrage") {
          o.ringGapAngle = Math.atan2(u.y, u.x) + (o.cycle % 2 ? 0.55 : -0.55);
          o.radius = 230;
          o.duration = o.wind = 0.84;
        } else if (mode === "abyssFinisher") {
          o.mark = pos(o.x, o.y);
          o.radius = 360;
          o.duration = o.wind = 2.35;
          o.finisherWeakHp = o.finisherWeakMax = Math.max(85, Math.round(o.max * 0.045));
          this.note("⚡ 深渊终结蓄力 · 破韧 / 星反 / 击破弱点打断！");
        } else if (mode === "breath") {
          o.radius = o.challenge ? 1500 : 460;
          o.duration = o.wind = o.challenge ? 1.32 : 1.45;
          this.hazards = this.hazards.filter(h => h.kind !== "meteor" && h.kind !== "echoRing" && h.kind !== "brand");
          o.safeZone = breathShelter(z, p, o);
          this.note("暗夜吐息 · 进青圈，或在命中瞬间格挡");
        } else {
          o.radius = 164;
          o.duration = o.wind = 0.88;
        }
      } else if (d > 124) {
        move(z, o, u.x * step * (o.frenzy ? 1.16 : 1), u.y * step * (o.frenzy ? 1.16 : 1));
      }
      return;
    }

    // Type 0: 梦魇史莱姆 (charged leap pounce with squash anticipation + landing shockwave)
    if (o.type === 0) {
      if (o.cool <= 0 && d < 210 && this.canStartMeleeAttack(o)) {
        if (d > 82) {
          o.mode = "leap";
          o.aim = u;
          o.mark = pos(p.x, p.y);
          o.radius = 78;
          o.duration = o.wind = 0.58;
        } else {
          o.mode = "smash";
          o.aim = u;
          o.mark = pos(p.x, p.y);
          o.radius = 66;
          o.duration = o.wind = 0.62;
        }
      } else if (d > 70) {
        const allow = this.canStartMeleeAttack(o);
        if (allow || d > 155) move(z, o, u.x * step, u.y * step);
        else move(z, o, -u.y * step * 0.55, u.x * step * 0.55);
      }
      return;
    }

    // Type 1: 梦魇幽灵 (lateral drift + telegraphed flank blink behind/beside player)
    if (o.type === 1) {
      o.strafeTimer = (o.strafeTimer || 0) - dt;
      if (o.strafeTimer <= 0) {
        o.strafeDir = -(o.strafeDir || 1);
        o.strafeTimer = 1.25;
      }
      if (o.cool <= 0 && d < 245 && this.canStartMeleeAttack(o)) {
        if (o.blinkCool <= 0 && (d > 85 || o.nightEcho)) {
          const flankSide = o.strafeDir || 1;
          const backPt = pos(
            p.x - (p.face || 1) * 76 + -u.y * 28 * flankSide,
            p.y + u.x * 28 * flankSide,
          );
          const sidePt = pos(p.x + -u.y * 80 * flankSide, p.y + u.x * 80 * flankSide);
          // Both flanks may be water on the narrow pier. The shadow can
          // then target Lumi's last footprint, with the same warning window.
          const dest = walk(z, backPt.x, backPt.y)
            ? backPt
            : walk(z, sidePt.x, sidePt.y)
              ? sidePt
              : o.nightEcho ? pos(p.x, p.y) : null;
          if (dest) {
            o.mode = "blink";
            o.aim = u;
            o.mark = dest;
            o.radius = 58;
            o.duration = o.wind = 0.62;
            return;
          }
        }
        if (d < 88) {
          o.mode = "smash";
          o.aim = u;
          o.mark = pos(p.x, p.y);
          o.radius = 66;
          o.duration = o.wind = 0.6;
          return;
        }
      }
      if (d > 92 && d < 225) {
        const px = -u.y * (o.strafeDir || 1);
        const py = u.x * (o.strafeDir || 1);
        move(z, o, (px * 0.65 + u.x * 0.45) * step, (py * 0.65 + u.y * 0.45) * step);
      } else if (d >= 225) {
        move(z, o, u.x * step, u.y * step);
      }
      return;
    }

    // Type 2: 梦魇重影 (heavy melee with group coordination)
    if (o.cool <= 0 && d < 88 && this.canStartMeleeAttack(o)) {
      o.mode = "smash";
      o.aim = u;
      o.mark = pos(p.x, p.y);
      o.radius = 70;
      o.duration = o.wind = 0.66;
    } else if (d > 64) {
      const allow = this.canStartMeleeAttack(o);
      if (allow || d > 155) move(z, o, u.x * step, u.y * step);
      else move(z, o, -u.y * step * 0.5, u.x * step * 0.5);
    }
  }

  tick(dt, input = {}) {
    if(advanceFusion(this,dt))return;
    if(this.gain218>0)this.gain218-=dt;
    if(this.guard218>0)this.guard218-=dt;
    if(this.care218 && ((this.care218.t+=dt)>3||input.x||input.y||input.attack||this.inCombat()))this.care218=null;
    const s = this.s,
      p = this.p;
    if (this.ko || this.arena?.finished || this.nian?.finished) return;
    if (this.arena) {
      const a = this.arena;
      a.elapsed += dt;
      if (a.lesson && tickLesson(this, dt)) return;
      if (a.stats?.started) {
        a.stats.combatTime += dt;
        a.stats.maxCombo = Math.max(a.stats.maxCombo, p.maxCombo || 0, p.comboHits || 0);
      }
      if (!this.mobs.length && a.mode !== "dummy") {
        if (!a.interval) {
          a.interval = 1.08;
          this.shots = [];
        }
        // nextWave resets the cast. Let an active Nightfall resolve before that reset.
        if (a.interval > dt) a.interval -= dt;
        else if (!(p.enhanced && p.pulse > 0)) {
          if (a.mode === "waves") {
            if (a.wave === waves.length) return this.finishArena(true);
            this.nextWave();
          } else if (a.mode === "boss") {
            return this.finishArena(true);
          } else {
            this.spawnArenaTarget();
          }
        }
      }
    }

    if (this.nian) {
      this.nian.elapsed += dt;
      this.nian.impact.age += dt;
    } else s.clock += dt;
    const sky = weatherAt(s);
    if(this.crossing)return tickCross(this,dt,input);
    if(this.run199){
      const prev=this.run199;
      tickRun(this,dt);
      if(prev!==this.run199||prev.choices)return;
    }
    if(tickDuel(this,dt))return;
    if(tickSky(this,dt,input))return;
    tickBuddy(this,dt,input,sky);
    if(p.buddy.pose==="cover"&&p.buddy.age>=.86&&!(s.odyssey.memories&16)){
      remember(s,16);this.save();this.note("相册 · 小小屋檐");
    }
    if (s.zone === 3 && !sky.night && !this.arena) {
      for (const o of this.mobs) if (o.nightEcho && o.hp > 0) {
        o.hp = 0;
        this.hazards = this.hazards.filter(h => !h.nightEcho);
        this.note("守灯人隐入晨光 · 回到幽船即可再战");
      }
    }
    this.time += dt;
    tickRating(p.rating, dt);
    if (!this.arena && !this.nian && tickBountyTimer(s, dt)) {
      this.note("限时战斗委托已超时 · 可在委托板重新接取");
      this.save();
    }
    if ((this.scan += dt) > 0.65) this.refresh();
    const endingDash = p.dash > 0 && p.dash <= dt;
    for (let i = 0; i < PLAYER_TIMERS.length; i++) {
      const k = PLAYER_TIMERS[i];
      p[k] = Math.max(0, (p[k] || 0) - dt);
    }

    if (p.dashEligible && p.dash <= 0.055 && input.attack) p.dashSlashQueued = true;
    if (endingDash && p.dashEligible) {
      // An early tap may buffer a normal attack but cannot earn the dash bonus.
      if (this.buf <= 0 || p.dashSlashQueued) p.dashSlashTimer = 0.14;
      p.dashEligible = false;
    }
    const stTick = stats(s);
    flowStep241(this,dt,stTick);
    if(this.fusion218)return;
    if(!this.arena&&!this.parade&&!this.nian&&!this.ko&&!this.traverse2&&!this.crossing&&
      !this.flow241.cast&&!p.comboCool&&!p.follow&&!p.dash&&!p.attack&&!p.cast&&!p.mounted&&!p.flying&&
      !this.echo2?.seal&&p.comboCharge>=60){
      const j=s.sky.saga.party;
      if(p.comboCharge>=(j>=0&&(s.sky.saga.bond[j]||0)<40?60:100)&&this.mobs.some(m=>m.hp>0&&dist(m,p)<290)){
        if(j>=0)partyCombo(this);
        else if(isComboUnlocked(s,s.pet||0))this.triggerPartnerCombo();
      }
    }
    tickDepth(this,dt,stTick);
    advance220(this,dt,stTick);
    tickForms(this,dt,stTick);
    step221(this,stTick);
    stepEve222(this,stTick,dt);
    const dAbTick = stTick.dragon || dragonAbilities(s);

    // Stage 2: Double-dash independent charge recovery (keeps p.cool synced for 1-charge Stage 1 compat)
    const maxDashC = dAbTick.maxDashCharges || 1;
    const dashCdFull = 0.86 * stTick.dashCoolMult;
    if ((p.dashCharges || 0) < maxDashC) {
      if (!(p.dashRecharge > 0)) p.dashRecharge = dashCdFull;
      p.dashRecharge = Math.max(0, p.dashRecharge - dt);
      if (p.dashRecharge <= 0) {
        p.dashCharges = Math.min(maxDashC, (p.dashCharges || 0) + 1);
        if (p.dashCharges < maxDashC) p.dashRecharge = dashCdFull;
      }
      p.cool = p.dashCharges > 0 ? 0 : p.dashRecharge;
    } else {
      p.dashCharges = maxDashC;
      p.dashRecharge = 0;
      p.cool = 0;
    }

    // Stage 3: Flight stamina drain, recovery & smooth altitude interpolation
    if (p.flying) {
      p.flyStamina = Math.max(0, (p.flyStamina ?? FLY_MAX_STAMINA) - FLY_DRAIN_PER_SEC * dt);
      p.flyHeight = Math.min(34, (p.flyHeight || 0) + 140 * dt);
      if (p.flyStamina <= 0 || !dAbTick.canFly) {
        p.flying = false;
        p.landTimer = 0.24;
        this.emit("fx", "flyLand", p);
      }
    } else {
      p.flyStamina = Math.min(
        FLY_MAX_STAMINA,
        (p.flyStamina ?? FLY_MAX_STAMINA) + FLY_RECOVER_PER_SEC * dt,
      );
      p.flyHeight = Math.max(0, (p.flyHeight || 0) - 180 * dt);
    }

    // Stage 5: Timed Astral Dragon Avatar countdown & Dragon Soul Domain pulse
    if (p.dragonForm > 0) {
      p.dragonForm = Math.max(0, p.dragonForm - dt);
      p.dragonDomainTick = (p.dragonDomainTick || 0) - dt;
      if (p.dragonDomainTick <= 0 && p.dragonForm > 0) {
        p.dragonDomainTick = 0.8;
        const domRadius = Math.round(215 * (stTick.talents?.domainRangeMult || 1));
        const domDmg = Math.max(10, Math.round(stTick.atk * 0.95 * stTick.power));
        for (const o of this.mobs) {
          if (o.hp > 0 && dist(p, o) <= domRadius + o.size * 0.2) {
            this.damage(o, domDmg, false, "dragonDomain");
          }
        }
      }
      if (p.dragonForm <= 0) {
        p.dragonStrikePending = null;
        this.note("星龙化身时间结束");
      }
    }

    // Persistent ground domains (Stage 4 Star Domain, Talent Astral Descent, Feather Sanctuary)
    if (this.domains?.length) {
      let dAlive = 0;
      for (const dom of this.domains) {
        dom.life -= dt;
        dom.tick -= dt;
        if (dom.life > 0) {
          if (dom.tick <= 0) {
            dom.tick += dom.interval || 0.65;
            for (const o of this.mobs) {
              if (o.hp > 0 && dist(dom, o) <= dom.r + o.size * 0.2) {
                this.damage(o, dom.dmg, dom.crit || false, dom.kind);
                if (dom.kind === "starDomain") o.slow = Math.max(o.slow || 0, 1.0);
              }
            }
            if (dom.healPct && dist(dom, p) <= dom.r + 24) {
              const prevHp = s.hp;
              const healAmt = Math.max(6, Math.round(stTick.max * dom.healPct * stTick.healMult));
              s.hp = Math.min(stTick.max, s.hp + healAmt);
              if (s.hp > prevHp) this.emit("fx", "heal", p, s.hp - prevHp);
            }
          }
          this.domains[dAlive++] = dom;
        }
      }
      this.domains.length = dAlive;
    }

    this.syncWeaponStyle();
    if (p.pendingStar) {
      p.pendingStar = 0;
      p.starSwords = Math.min(STAR_SWORD_MAX + (dAbTick.enhancedWeaponPassive ? 2 : 0), p.starSwords + 1);
    }
    p.starAngle = ((p.starAngle || 0) + dt * 2.8) % (Math.PI * 2);
    if (p.charging) {
      const chargeScale = dAbTick.enhancedWeaponPassive ? 1.25 : 1;
      p.charge += dt * chargeScale * (p.quickCharging ? 1.6 : 1);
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
      if (o && (o.approach ? dist(p, o.approach) < 8 : dist(p, o) < 87)) {
        if (o.type !== undefined) {
          this.stop();
          this.buf = 0.18;
        } else this.interact(o);
        return;
      }
      if (dist(p, a) <= Math.max(3, dt * (p.mounted ? 565 : 355))) {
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

    const st = stTick;
    if (p.queuedArt && canUseArt(p, p.queuedArt))
      this.beginArt(p.queuedArt, p.queuedDir);
    const thrust = p.art === "pierce";
    this.updateArts(dt, st);
    advanceFollow(this, dt, st, x, y, input.attack);
    if (
      !p.art &&
      !p.charging &&
      !p.bufferDash &&
      !p.flying &&
      !this.flow241.cast && ((input.attack && !this.flow241.weave.count) || this.buf > 0) &&
      !p.dash &&
      !p.attack &&
      !p.cast
    ) {
      if (p.dragonForm > 0) this.dragonSwing(x || y ? { x, y } : null);
      else this.swing(x || y ? { x, y } : null);
    }
    this.buf -= dt;
    // Judge buffered input before spending the last fraction of each window.
    if (p.dodgeComboTimer > 0 && (p.dodgeComboTimer -= dt) < 1e-9) {
      p.dodgeComboTimer = 0;
      p.dodgeCombo = -1;
    }
    if (!endingDash) p.dashSlashTimer = Math.max(0, p.dashSlashTimer - dt);

    let speed = (thrust || p.follow
      ? 0
      : p.charging
        ? 124 * st.speedMult
        : p.art
          ? 96
          : (p.attack ? (p.hit ? 82 : 148) : p.cast ? 120 : 258) *
            st.speedMult *
            (s.moments?.warmth>0&&!this.arena&&!this.nian&&!this.trial&&!this.evoTrial&&!this.run199?1.12:1) *
            (this.run199?.powers&16?1.22:1) *
            (p.mounted ? (this.path.length?1.32:p.buddy.air>0?1.9:1.54) : p.flying ? 1.26 : p.dragonForm > 0 ? 1.25 : 1)) *
      (p.slow > 0 ? 0.72 : 1) * (this.duel?.lord?.duel?.dream > 0 ? .76 : 1) *
      (this.duel?.kind==="sun"&&this.duel.lord.phase===3?1.52:1);
    speed*=this.flow241.moveScale;
    const enchant=this.duel?.lord?.duel;
    if(enchant?.charm>0&&!p.dash){
      const pull=toward(p,this.duel.lord);
      x=x*.68+pull.x*.32;y=y*.68+pull.y*.32;
    }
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

    const ready = p.attack > 0 && !p.hit && p.chain > 0 && !p.follow &&
      !p.chargeRelease && !p.dragonForm && p.attack <= p.preciseWindow;
    if (ready && !p.preciseReady) p.preciseFlash = 0.09;
    p.preciseReady = ready;
    const strike = p.dragonStrikePending || strikes[p.combo];
    const hitTime = strike.hit / (p.dragonStrikePending ? 1 : p.atkSpeed || 1);
    if (p.attack && p.hit) {
      const u = Math.max(0, Math.min(1, (p.total - p.attack) / hitTime));
      const v = Math.max(0, Math.min(1, (p.total - p.attack + dt) / hitTime));
      let step = p.step * ((1 - u) ** 2 - (1 - v) ** 2);
      if (p.dragonStrikePending) {
        move(s.zone, p, p.aim.x * step, p.aim.y * step);
        step = 0;
      } else if (p.focus?.hp > 0) {
        // Leave a small cushion at contact as enemies close during anticipation.
        const gap = dist(p, p.focus) - sweetSpot(p.focus) + 1;
        step = Math.min(step, Math.max(0, gap));
        if (x * p.aim.x + y * p.aim.y < -0.25 &&
            !(p.ars.weapon===1&&this.flow241.weave.armed===-1)) step = 0;
      }
      // A lateral input lets twin blades orbit without steering the player
      // automatically. Total travel per swing is bounded by the hit time.
      if(p.ars.weapon===1&&p.focus?.hp>0&&dist(p,p.focus)<152&&p.combo<4){
        const side=x*(-p.aim.y)+y*p.aim.x;
        const tangent=side*(v-u)*18;
        if(Math.abs(side)>.31)move(s.zone,p,-p.aim.y*tangent,p.aim.x*tangent);
      }
      // Substep even the fastest dash thrust. Stop at a wall instead of sliding along it.
      while (step > 0) {
        const delta = Math.min(5, step);
        const nx = p.x + p.aim.x * delta, ny = p.y + p.aim.y * delta;
        if (!walk(s.zone, nx, ny)) break;
        p.x = nx;
        p.y = ny;
        step -= delta;
      }
    }

    if(p.returnPending && p.attack && (p.total-p.attack)*p.atkSpeed >= RETURN_TIME) {
      // A returning edge deals the reserved share of the original strike.
      // No second combo point, proc roll, or resource gain.
      p.returnPending=false;
      p.spinReturned=true;
      this.emit("fx","reverse",p);
      for (const m of this.mobs) {
        if (m.spinId !== this.swingSerial || m.hp <= 0 ||
            dist(m,p) > strikes[3].reach + m.size*.25 + 28 || !visible(s.zone,p,m)) continue;
        this.damage(m,m.returnDamage,m.returnCrit,"return",0,{swingSerial:this.swingSerial,beat:3});
      }
    }
    if (p.sheatheCue && p.attack > 0 && !p.hit && p.combo === 4 && p.attack <= p.total * 0.16) {
      p.sheatheCue = false;
      this.emit("fx", "sheathe", p);
    }
    if (p.attack && p.hit && p.total - p.attack + dt + 1e-9 >= hitTime) {
      if (p.dragonStrikePending) {
        const ds = p.dragonStrikePending;
        p.dragonStrikePending = null;
        p.hit = false;
        const fxName =
          ds.id === "dragon_breath"
            ? "dragonBeam"
            : ds.id === "dragon_tail"
              ? "dragonTail"
              : "dragonClaw";
        this.emit("fx", fxName, p);
        const dmg = Math.round(
          st.atk * ds.power * st.power * (1 + (st.talents?.harmonyDmgBonus || 0)),
        );
        for (const o of this.mobs) {
          if (o.hp <= 0) continue;
          let hitOk = false;
          if (ds.fullCircle) {
            hitOk = dist(p, o) <= ds.reach + o.size * 0.25;
          } else if (ds.line) {
            const rx = o.x - p.x,
              ry = o.y - p.y;
            const proj = rx * p.aim.x + ry * p.aim.y;
            const perp = Math.abs(rx * -p.aim.y + ry * p.aim.x);
            hitOk = proj >= -20 && proj <= ds.reach + o.size * 0.25 && perp <= 78 + o.size * 0.25;
          } else {
            const u = toward(p, o);
            const dot = u.x * p.aim.x + u.y * p.aim.y;
            hitOk = dist(p, o) <= ds.reach + o.size * 0.25 && dot > -0.35;
          }
          if (hitOk) {
            this.damage(o, dmg, true, ds.id, 12, {
              swingSerial: this.swingSerial,
              weight: ds.weight,
              finisher: ds.id === "dragon_breath",
              hitStun: ds.hitStun,
              knockMult: ds.knockMult,
            });
            if (ds.id === "dragon_breath" && o.hp > 0) {
              o.burnTimer = 4.0;
              o.burnTick = 0.5;
              o.burnDps = Math.max(8, Math.round(st.atk * 0.55));
            }
          }
        }
      } else if(p.ars.weapon){
        formStrike(this,st);
      } else {
      let connected = false;
      p.hit = false;
      const wId = p.style?.id || "frost";
      const bellPiercing = wId === "bell" && p.bellDance > 0;
      const wide = strike.aoe || strike.finisher;
      // The innate finishing wave extends reach. Only a learned wave can hit twice.
      const extension = strike.finisher && !(st.talents?.swordWaveMult > 0) ? new Set() : null;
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
          angleOk && visible(s.zone, p, o)
        ) {
          connected = true;
          extension?.add(o);
          const critChance=st.critRate+(p.ars.weapon===1?this.flow241.meter*.022:0);
          const gearCrit = critChance>0 && Math.random()<critChance;
          const critical =
            strike.finisher || p.buff > 0 || p.precise || gearCrit;
          let dmg = Math.round(
            st.atk *
              strike.power *
              (bellPiercing ? 1.15 : 1) *
              (p.precise ? 1.35 : 1) *
              (p.buff > 0 ? 2 : 1) *
              (1 + (strike.finisher ? st.talents?.finisherDmgBonus || 0 : 0)) *
              (gearCrit && !strike.finisher && !p.precise && p.buff <= 0
                ? st.critMult || 1.4
                : 1),
          );
          const wasFrozen = o.frozen > 0;
          const fullStrike = dmg;
          if (p.combo === 3 && dmg > 1 && !p.buff) {
            o.spinId=this.swingSerial;
            o.returnDamage=Math.round(dmg*.42);
            o.returnCrit=critical;
            dmg-=o.returnDamage;
            p.returnPending=true;
          }
          this.damage(o, dmg, critical, "sword", strike.lift || 0, {
            beat:p.combo, counter:!!p.buff, precise:p.precise,
            swingSerial: this.swingSerial,
            weight: strike.weight || 1,
            finisher: !!strike.finisher,
            hitStun: strike.hitStun || 0.14,
            knockMult: strike.knockMult || 1,
          });
          this.flow241.assist(o);
          // Sword Talent: Sunder Blade (sw_sunder)
          if (st.talents?.sunderBonus > 0 && o.hp > 0) {
            o.sunder = 4.5;
            o.sunderAmp = st.talents.sunderBonus;
          }
          // Sword Talent: Finisher Energy (sw_finisher)
          if (strike.finisher && st.talents?.finisherEnergy > 0) {
            p.energy = Math.min(100, p.energy + st.talents.finisherEnergy);
          }
          // Sword Talent: Afterimage Follow-Up on Precise Strike (sw_afterimage)
          if (p.precise && st.talents?.afterimageMult > 0 && o.hp > 0) {
            const aiDmg = Math.max(4, Math.round(st.atk * st.talents.afterimageMult));
            this.damage(o, aiDmg, false, "afterimage");
          }
          // Dragon Soul Talent: Dragon Flame Enchantment (dr_enchant)
          if (p.enchantTimer > 0 && st.talents?.enchantMult > 0 && o.hp > 0) {
            const flDmg = Math.max(4, Math.round(st.atk * st.talents.enchantMult * (st.talents?.elementMult || 1)));
            this.damage(o, flDmg, false, "enchant");
            if (o.hp > 0) {
              o.burnTimer = Math.max(o.burnTimer || 0, 3.0);
              o.burnTick = o.burnTick || 0.5;
              o.burnDps = Math.max(o.burnDps || 0, Math.max(4, Math.round(st.atk * 0.22 * (st.talents?.elementMult || 1))));
            }
          }
          // Module A weapon passives (strictly non-recursive, independent damage sources)
          if (wId === "frost" && o.hp > 0 && !wasFrozen) {
            this.applyFrost(o, st);
          } else if (wId === "bell" && p.precise && o.hp > 0) {
            const echoRatio = st.dragon?.enhancedWeaponPassive ? 0.75 : 0.55;
            const echoDmg = Math.max(4, Math.round(fullStrike * echoRatio));
            this.emit("fx", "echo", p, o);
            this.damage(o, echoDmg, false, "echo");
          } else if (
            wId === "night" &&
            p.starSwordSwingSerial !== this.swingSerial
          ) {
            p.starPulse = .18;
            p.starSwordSwingSerial = this.swingSerial;
            const maxSwords = STAR_SWORD_MAX + (st.dragon?.enhancedWeaponPassive ? 2 : 0);
            if (p.starSwords < maxSwords) {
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
      // Sword Talent: Sword Wave Diffusion (sw_wave) on combo 3/4/5
      if ((p.combo >= 2 && st.talents?.swordWaveMult > 0) || (strike.finisher && !p.ars.weapon && !p.dragonForm)) {
        this.shots.push({
          kind: "swordwave",
          x: p.x + p.aim.x * 26,
          y: p.y + p.aim.y * 26,
          vx: p.aim.x * SWORD_WAVE_SPEED,
          vy: p.aim.y * SWORD_WAVE_SPEED,
          life: SWORD_WAVE_LIFE,
          // The wave keeps its release palette even if the player changes weapons.
          form:0,waveStyle: p.style,
          waveAngle: Math.atan2(p.aim.y, p.aim.x),
          waveRank: p.tier?.rank ?? 0,
          waveBeat: p.combo,
          d: Math.max(6, Math.round(st.atk * (st.talents?.swordWaveMult || .33) * st.power)),
          hitIds: extension || new Set(),
        });
      }
      // Sword Capstone: Myriad Swords Return to Stars (sw_myriad)
      if (st.talents?.myriadSwords && (strike.finisher || (p.precise && p.combo >= 3))) {
        this.summonMyriadSwords(st);
      }
      if (connected) p.buff = 0;
      else if(p.relic219)dreamWake219(this,null,strike.finisher);
      }
    }

    const dx = p.vx * dt,
      dy = p.vy * dt;
    const ox = p.x,
      oy = p.y;
    if (dx || dy) {
      if (p.flying) {
        // Strict flight boundary guard (never clips outside walkable area or across locked gates)
        if (canFlyAt(s.zone, p.x + dx, p.y + dy)) {
          p.x += dx;
          p.y += dy;
        } else if (dx && canFlyAt(s.zone, p.x + dx, p.y)) {
          p.x += dx;
        } else if (dy && canFlyAt(s.zone, p.x, p.y + dy)) {
          p.y += dy;
        }
      } else {
        move(s.zone, p, dx, dy);
      }
    }
    const groundDistance = Math.hypot(p.x - ox, p.y - oy);
    const stride = travelStride(dt > 0 ? groundDistance / dt : 0, 258, 1.08);
    const foot = advanceGait(p.gait, p.x - ox, p.y - oy, dt, 258, stride);
    p.run = p.gait.speed > 0.025;
    if (p.run || p.attack || p.dash || p.cast || p.art || p.flying) {
      p.idleSec = 0;
    } else {
      p.idleSec = (p.idleSec || 0) + dt;
    }
    if (foot && !p.flying && !p.attack && !p.art && !p.dash && !p.cast) {
      const snowy = !this.arena && !this.nian && !this.duel && !this.room2 && sky.weather === "snow";
      if (snowy && !p.mounted) stepInSnow(this.snowTrail, p, skyTime(s));
      this.emit("fx", "step", p, s.zone, snowy ? "snow" : getSurfaceType(s.zone, p.x, p.y));
    }
    if (p.run) {
      p.travel += groundDistance;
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

    tickResidents(this, sky, dt);
    spiritStep(this,dt,sky,st);
    tideFollow(this,dt,st);

    const pet = this.pet;
    if (pet.shieldCool > 0) pet.shieldCool = Math.max(0, pet.shieldCool - dt);
    if (this.banter?.activeTimer > 0) {
      this.banter.activeTimer = Math.max(0, this.banter.activeTimer - dt);
      if (this.banter.activeTimer <= 0) this.banter.activeText = "";
    }
    const t = pos(p.x - p.face * 65, p.y + 20);
    pet.x += (t.x - pet.x) * dt * 5;
    pet.y += (t.y - pet.y) * dt * 5;

    // Companion Exploration Assist & Contextual Banter checks (throttled ~1 Hz)
    if (s.stage >= 3 && !this.arena && !this.nian) {
      pet.scanCool = (pet.scanCool || 0) - dt;
      if (pet.scanCool <= 0) {
        pet.scanCool = 0.9;
        // Exploration radar: Fox finds hidden chests/rare gatherables; Bluebird senses secret paths/landmarks/sky chests
        let bestHint = null;
        let bestD = Infinity;
        for (const obj of this.objects) {
          const isChest =
            obj.id === "chest" ||
            obj.id.startsWith("secret") ||
            obj.id.startsWith("sky");
          const isRareGather = obj.sprite === 8 && dist(p, obj) < 260;
          const isSecretPath =
            obj.id.startsWith("shrine") ||
            obj.id.startsWith("landmark") ||
            obj.id.startsWith("sky");
          const match =
            s.pet === 0 ? isChest || isRareGather : isSecretPath;
          if (!match) continue;
          const dd = dist(p, obj);
          if (dd < 360 && dd < bestD) {
            bestD = dd;
            bestHint = {
              x: obj.x,
              y: obj.y,
              label: obj.label || (isChest ? "隐藏宝箱" : "稀有采集"),
              isChest,
            };
          }
        }
        this.petHint = bestHint;
        if (bestHint?.isChest && bestD < 250) this.sayBanter("chest");

        // Contextual banter: elite encounter / weather rain / starry night / long idle
        if (this.mobs.some((m) => (m.type === 4 || m.type === 5 || m.type === 6 || m.type === 3) && dist(p, m) < 290)) {
          this.sayBanter("elite");
        } else if ((p.idleSec || 0) > 14) {
          this.sayBanter("idleLong");
        } else {
          if (sky.weather === "rain" || sky.weather === "storm") this.sayBanter("rain");
          else if (sky.night) this.sayBanter("night");
        }
      }
    } else {
      this.petHint = null;
    }

    if (s.stage >= 3 && (pet.cool -= dt) <= 0) {
      const o = nearestAlive(p, this.mobs);
      if (o && !(o.duel?.wild&&!o.duel.awake) && dist(o, p) < 265) {
        const bondLvl = s.bonds[s.pet] || 0;
        const basePetCool = s.pet
          ? bondLvl >= 15
            ? 1.35
            : bondLvl >= 10
              ? 1.7
              : 3
          : bondLvl >= 15
            ? 0.72
            : bondLvl >= 10
              ? 0.85
              : 1.5;
        pet.cool = basePetCool / (st.talents?.petRateMult || 1);
        this.addComboCharge(10);
        if (s.pet) {
          const prevHp = s.hp;
          const healAmt = Math.min(Math.round((7 + bondLvl * 2) * st.healMult),
            this.nian?Math.ceil(st.max*(this.nian.hard ? .009 : .018)):Infinity);
          s.hp = Math.min(st.max, s.hp + healAmt);
          if (bondLvl >= 5) {
            p.cool = 0;
            p.dashCharges = st.dragon?.maxDashCharges || 1;
            p.dashRecharge = 0;
          }
          // Bluebird auxiliary crowd control (star-feather slow/bind)
          if (o.hp > 0) {
            o.slow = Math.max(o.slow || 0, 2.0);
            if (o.type !== 3 && o.type !== 8 && bondLvl >= 3) {
              o.stun = Math.max(o.stun || 0, 0.45);
            }
          }
          this.emit("fx", "heal", p, Math.max(0, s.hp - prevHp));
        } else {
          const shotsN = bondLvl >= 12 ? 3 : bondLvl >= 5 ? 2 : 1;
          for (let j = 0; j < shotsN; j++)
            this.shots.push({
              x: pet.x,
              y: pet.y - 26 * j,
              target: o,
              life: 1.6,
              ignite: bondLvl >= 3,
              d: 9 + bondLvl * 4 + s.level,
            });
        }
      }
    }

    const foeStep=this.flow241.ascend.still>0?dt*.30:dt;
    for (const o of this.mobs) if (o.hp > 0) this.enemy(o, foeStep);
    for (const b of this.shots) {
      b.life -= dt;
      if (b.kind==="return220")returnTick220(this,b,dt);
      else if (b.kind === "starsword") {
        if (
          !b.target ||
          b.target.hp <= 0 ||
          !this.mobs.includes(b.target)
        ) {
          b.target = nearestAlive(b, this.mobs);
          if (!b.target) {
            b.life = 0;
            continue;
          }
        }
        if (b.delay > 0) {
          b.delay = Math.max(0, b.delay - dt);
          continue;
        }
        const u = toward(b, b.target);
        const spd = b.speed || 640;
        b.x += u.x * spd * dt;
        b.y += u.y * spd * dt;
        if (dist(b, b.target) < 24) {
          b.life = 0;
          if (b.target.hp > 0) {
            this.emit("fx", "starHit", b.target);
            this.damage(b.target, b.d, !!b.myriad, "starsword");
            if (b.myriad) {
              for (const m of this.mobs) {
                if (m !== b.target && m.hp > 0 && dist(b.target, m) <= 105) {
                  this.damage(m, Math.round(b.d * 0.6), false, "starsword");
                }
              }
            }
          }
        }
      } else if (b.kind === "swordwave") {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        for (const m of this.mobs) {
          if (m.hp <= 0 || b.hitIds.has(m)) continue;
          if (dist(b, m) < 42 + m.size * 0.22) {
            b.hitIds.add(m);
            this.damage(m, b.d, false, "swordwave", 0, b);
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
          if (b.ignite && b.target.hp > 0) {
            b.target.burnTimer = Math.max(b.target.burnTimer || 0, 3.0);
            b.target.burnTick = b.target.burnTick || 0.5;
            b.target.burnDps = Math.max(
              b.target.burnDps || 0,
              Math.max(4, Math.round((6 + (s.bonds[0] || 0) * 1.5) * (st.talents?.elementMult || 1))),
            );
          }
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
          this.hurt(b.d, b);
        }
      } else {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (dist(b, p) < 32) {
          b.life = 0;
          this.hurt(b.d,b);
        }
      }
    }
    if (this.hazards.length) {
      let hAlive = 0;
      for (const h of this.hazards) {
        h.delay -= dt;
        if (h.kind === "starfire") {
          h.tick = (h.tick || 0) - dt;
          if (h.delay > 0) {
            if (h.tick <= 0) {
              h.tick += 0.55;
              if (dist(p, h) <= h.r + 6) this.hurt(h.dmg, h);
            }
            this.hazards[hAlive++] = h;
          }
          continue;
        }
        if (h.delay <= 0) {
          const distance = dist(p, h);
          if (h.kind === "echoRing" ? distance > h.inner && distance <= h.r : distance <= h.r + 10)
            this.hurt(h.dmg, h);
          this.emit(
            "fx",
            h.kind === "meteor"
              ? "meteorHit"
              : h.kind === "lightning"
                ? "lightningHit"
                : "sigilHit",
            h,
          );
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
    if (p === this.p) {
      tickWeapon(this, dt);
      updateFormation(p, dt);
    }
    for (const b of this.shots) if (b.life > 0) this.shots[alive++] = b;
    this.shots.length = alive;
    while (this.queue.length && this.queue[0].at < this.time) {
      const a = this.queue.shift();
      this.spawn(a.type, a.x, a.y);
    }
  }
}

import {paint250} from "./tactics250.js";
import {weaveSilk243,weaveCue243} from "./veil243.js";
import {tuning242} from "./tempo242.js";
import {reaction242} from "./impact212.js";
import {prepareFlow241,drawFlow241} from "./flowArt241.js";
import {bakeDummy241,drawDummy241,postField242} from "./dummy241.js";
import {bakeWoodwind} from "./woodwind232.js";
import {canEve,paintEve222} from "./iceAlly222.js";
import {returnLight220,paintDepthWorld,paintDanger219,paintDepthBack219} from "./depthArt219.js";
import {harbor220,groundLight220,lens220} from "./starlight220.js";
import {Field218} from "./field218.js";
import {bakeUnions,showUnion,fusionWorld} from "./unionArt218.js";
import {drawCare,bakeTender} from "./tender218.js";
import {cubSkin,stageArt} from "./spirits217.js";
import {bakeRide219} from "./ride219.js";
import {bakeDepth219} from "./depthArt219.js";
import {bakeSea219} from "./seaArt219.js";
import {prepareSpirits,drawSpirit,spiritEffects} from "./spiritArt217.js";
import {RainKit,prepareCanopy} from "./rain217.js";
import {bakeSun,paintSunFloor,sunChase} from "./sunBoss220Art.js";
import {paintSunAlly,paintSunEcho,sunAllowed} from "./sunBoss220Ally.js";
import {sunZone} from "./sunBoss220.js";
import {paintTideAlly,paintTideEcho,allyAllowed} from "./tideAlly219.js";
import {bakeTide,paintTideFloor,paintPillar} from "./tideBossArt219.js";
import {tideZone} from "./tideBoss219.js";
import {paintHuntFloor,paintHuntFinish} from "./eclipseArt218.js";
import {huntZone} from "./eclipse218.js";
import {mirrorZone} from "./mirror217.js";
import {paintGlassActor,paintGlassFloor} from "./mirror217Art.js";
import {drawDuel,drawLord} from "./duel2.js";
import {paintSite,paintSky,paintEntourage,paintFinery,paintDuet2,paintRoute2,paintRoom2} from "./skyArt2.js";
import { ringGapHalf } from "./arsenal.js";
import {impactPose222,plate222} from "./meleeArt222.js";
import { drawParts, drawArms, drawResonance } from "./arsenalArt.js";
import {paintRoad,paintTravel,paintTraverse} from "./scenery.js";
import {drawDuet,drawRide,paintPair} from "./bondArt.js";
import { paintNian, paintCub } from "./nianArt.js";
import { stageOf } from "./nian.js";
import { drawNianBattle } from "./nianBattleArt.js";
import { bakeSpring, drawFair, springTown } from "./springTown.js";
import { costumeSheet } from "./wardrobe.js";
import { prepareLife } from "./lifeArt.js";
import { drawShower, drawWild } from "./wildArt.js";
import { bakeSeasons, paintSeasons, residentLantern } from "./seasons.js";
import { bakeWeather, weatherAt, paintWeather, weatherReaction } from "./weather.js";
import { bakeGarden, garden, windPetal, drawLandmark, SHIP_LIFT } from "./garden.js";
import { prepareActors, drawBoss, drawFriend } from "./actors.js";
import { cutInPhase, drawCutIn } from "./moonrise.js";
import { bakeStarBlades, drawFormation, drawStarShot } from "./starBlades.js";
import { bakeSwordWaves, drawSwordWave } from "./swordWave.js";
import { SteelTrace } from "./swordMotion.js";
import { actionable, executable, pursueTarget, counterMark } from "./impact.js";
import { styles } from "./gear.js";
import { StageFX, bake, bakeEffects, bakeMoon } from "./vfx.js";
import { W, H, clamp, pos } from "./world.js";
import { qualityPreset } from "./settings.js";
import { stats } from "./story.js";
import { drawFestivalLamp, lanternSky, prepareLantern, prepareSky } from "./lantern.js";
import { LumiRig, drawDragonAvatar, drawLumiCell, prepareLumi, usesWingRig } from "./rig.js";
import { readyCanvasAssetEntries } from "./assets150.js";
import { ELITE_AFFIXES } from "./difficulty.js";

export const assets = {};
export const maps = ["village", "grove", "palace", "bay", "jadeThicket", "frostVale", "vault", ...Array.from({length:6},(_,i)=>"realm"+i)];

export async function preload(progress) {
  prepareLife();
  bakeEffects();
  bakeStarBlades();
  bakeMoon();
  bakeSwordWaves();
  for (const w of styles) getPrebakedGlow(w.hue);
  for (const hex of [
    "#71f5dc","#b7bbff","#ffec9f",
    "#67efff80",
    "#8cf6ff55",
    "#c79bffcc",
    "#93eaffbb",
    "#fffab8bb",
    "#cf8dffaa",
    "#ffdb4890",
    "#fff882c9",
    "#ffea8ea8",
    "#fff075bf",
    "#68f5ffc5",
    "#ffc754ce",
    "#ffffffb0",
    "#ffb03ddd",
    "#fa245add",
    "#862dffd3",
    "#6b24fe91",
    "#c27dffaa",
    "#6086ff",
    "#c78affaa",
  ])
    getPrebakedGlow(hex);
  let loaded=0;
  const first=[
      ...maps,"snowkit222","eve222","brood221",
      "hollow220","atoll220","gate220","market220","flower220","storm220","whale220","ruins220","throne220","air220","clouds220","vendors220","ride219","stride219","tideBoss219","sunBoss220","tideblade219","shoal219","reef219","wreck219","city219","altar219","cabin219","seaFolk219","tideItems219","shore219","grotto219",
      "cave232","tree232","temple232","gates232","charms232","tender218","ascend218","grove218","crystal218","skyway218","sanctum218","hatch231","youth231","divine231","kin217","valley211","cloud211","ways211", "quay21","stalls21","facades21","rooms21","halls21","friends21","love21","ending21","war21","ranch21","crops21","yard21","lawn21", "shops2","duets2","vistas2","sites2","folk2","allies2","lords2","pets2","fashion2","couture21",
      "onsen","relics","paths","saddle","together","hearthPose","nianCourt","nianLord","nianCub","nianGuard","paradeHead",
      "items",
      "portrait",
      "lumi",
      "folk",
      "oath",
      "awaken",
      "cleave",
      "blades",
      "thrust",
      "impacts",
      "astral",
      "nocturne215", "lance215", "lotus215", "eclipse218",
      "combat",
      "blade240",
      "follow",
      "flare",
    ];
  await Promise.all(
    first.map(async (key) => {
      const img = new Image();
      img.src = "./art/" + key + ".webp";
      await img.decode();
      progress?.(++loaded,first.length);
      assets[key] = ["flare", "blades", "impacts", "astral", "thrust"].includes(
        key,
      )
        ? bake(img)
        : img;
    }),
  );
  prepareSpirits(assets);bakeTender(assets);bakeUnions(assets);
  bakeRide219(assets);bakeDepth219(assets);bakeSea219(assets);bakeTide(assets);bakeSun(assets);
  // Load ready 1.5.0 art assets cleanly via manifest (never requests non-existent files).
  await Promise.allSettled(
    readyCanvasAssetEntries().map(async (entry) => {
      try {
        const img = new Image();
        img.src = "./" + entry.file;
        await img.decode();
        assets[entry.key] = img;
      } catch {
        assets[entry.key] = null;
      }
    }),
  );
  // Some effects in the architecture atlas are painted on a thin white
  // matte. Apply the alpha test once, never on the animation path. Retain
  // opaque cream plaster and the warm anti-aliased ink of the eaves.
  const sites=assets.sites2;
  const sheet=document.createElement("canvas");
  sheet.width=sites.width;sheet.height=sites.height;
  const ctx=sheet.getContext("2d");
  ctx.drawImage(sites,0,0);
  const pixels=ctx.getImageData(0,0,sites.width,sites.height),rgba=pixels.data;
  for(let i=0;i<rgba.length;i+=4){
    const alpha=rgba[i+3],low=Math.min(rgba[i],rgba[i+1],rgba[i+2]);
    if(alpha<250&&low>184)rgba[i+3]=alpha*Math.max(0,Math.min(1,(249-low)/42))*Math.max(0,Math.min(1,(alpha-134)/96));
  }
  ctx.putImageData(pixels,0,0);assets.sites2=sheet;
  prepareLantern();
  prepareSky();
  bakeSpring();
  prepareLumi(assets);
  prepareFlow241(assets.blade240,assets.combat,assets);
  bakeDummy241();
  prepareActors(assets);
  bakeGarden();
  bakeWeather();
  prepareCanopy();bakeWoodwind();
  bakeSeasons(assets, maps);
}

const tau = Math.PI * 2;
const glowCache = new Map();

function getPrebakedGlow(hex) {
  let cv = glowCache.get(hex);
  if (cv) return cv;
  cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const g = cv.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, hex);
  grad.addColorStop(1, hex.slice(0, 7) + "00");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  glowCache.set(hex, cv);
  return cv;
}

// The offset stays inside the enemy sprite transform. Collision, aim, shadow
// and telegraphs keep their world coordinates, even during a long hit-stop.
export function translateImpact(c, o, isGiant, lite) {
  if (lite || !(o.hitJitter > 0)) return;
  const a = o.jitterAngle;
  const k = Math.min(1, o.hitJitter / 0.016) * (isGiant ? 0.5 : 1);
  const normal = Math.cos(o.hitJitter * 275) * 2.5 * k;
  const tangent = Math.sin(o.hitJitter * 223) * 3.1 * k;
  c.translate(
    normal * Math.cos(a) - tangent * Math.sin(a),
    normal * Math.sin(a) + tangent * Math.cos(a),
  );
}

function poolActive(pool) {
  if (pool) for (let i = 0; i < pool.length; i++) {
    if (pool[i].life > 0 || pool[i].tail > 0) return true;
  }
  return false;
}

export class View {
  constructor(canvas) {
    this.canvas = canvas;
    this.c = canvas.getContext("2d", { alpha: false });
    this.t = 0;
    this.vfx = new StageFX();
    this.rig = new LumiRig();
    this.rainKit = new RainKit();
    this.field218 = new Field218();
    this.trace = new SteelTrace();
    this.preset = qualityPreset("high");
    this.reset();
    this.resize();
  }

  applyQuality(presetId, reducedFx = false, shakeScale = 1.0) {
    const next = qualityPreset(presetId);
    const dprChanged = next.dprCap !== this.preset.dprCap;
    this.preset = next;
    this.vfx.lite = !!reducedFx;
    this.vfx.particleScale = next.particleScale;
    this.vfx.shakeScale = reducedFx
      ? 0
      : shakeScale * Math.min(1, next.particleScale);
    // Adaptive quality can change mid-cast. Only reduced motion skips the scene.
    if (this.vfx.lite) this.vfx.nightfall.stop();
    if (dprChanged) this.resize();
  }

  // Particle pressure changes within a flurry. It can thin dust and ambient
  // layers immediately, but must not redraw a half-finished move as a
  // different silhouette. Only the sustained preset changes weapon detail.
  weaponLite(flow, p) {
    const low = this.preset.id === "low";
    const serial = flow?.cast?.serial;
    if (!flow || this.weaponFlow !== flow || this.weaponId !== flow.weapon || this.vfx.lite) {
      this.weaponFlow = flow;
      this.weaponId = flow?.weapon;
      this.weaponLow = low;
    } else if (low !== this.weaponLow) {
      // Keep the same choice through the contact and its trailing effects.
      // For a continuous combo apply a pending change on the next move.
      const newMove = serial != null && serial !== this.weaponSerial;
      if (newMove || !(flow.cast || flow.echo || flow.flash > 0 ||
          p.attack || p.follow || p.cast || p.art || p.charging || p.ars?.skill?.life > 0 ||
          poolActive(flow.extreme?.fx) || poolActive(flow.ascend?.fx) ||
          poolActive(p.ars?.blooms) || poolActive(p.ars?.bolts))) {
        this.weaponLow = low;
      }
    }
    this.weaponSerial = serial;
    return this.vfx.lite || this.weaponLow;
  }

  reset() {
    this.weaponFlow = null;
    this.friendZoom=0;
    this.center = null;
    this.vfx.reset();
    this.rig?.reset();
    this.rainKit?.reset();
    this.field218?.reset();
    this.trace.reset();
    this.shake = 0;
    this.freeze = 0;
    this.ghost = 0;
    this.people = [];
    this._hpCacheKey = "";
    this._hpCacheVal = 100;
    this._hpCacheT = -1;
  }

  resize() {
    const w = innerWidth,
      h = innerHeight,
      dpr = Math.min(devicePixelRatio || 1, this.preset.dprCap || 2);
    this.dpr = dpr;
    this.canvas.width = Math.max(1, Math.round(w * dpr));
    this.canvas.height = Math.max(1, Math.round(h * dpr));
    this.scale = this.baseScale = Math.max(
      w / W,
      h / H,
      Math.min(
        1.65,
        w < h ? Math.max(w / 530, h / 1018) : Math.max(w / 1030, h / 790),
      ),
    );
    this.w = w / this.scale;
    this.h = h / this.scale;
  }

  inView(x, y, pad = 160) {
    return (
      x >= this.x - pad &&
      x <= this.x + this.w + pad &&
      y >= this.y - pad &&
      y <= this.y + this.h + pad
    );
  }

  screen(x, y) {
    return pos(x / this.scale + this.x, y / this.scale + this.y);
  }

  sprite(img, id, x, y, size, flip = 1, angle = 0, scaleY = 1, style = null, holstered = false) {
    if (!assets[img]) return;
    const c = this.c,
      n = img === "folk" ? 3 : 4,
      a = assets[img],
      u = a.width / n;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(flip, scaleY);
    if (img === "folk" && id >= 0 && id <= 2 && !this.vfx.lite && this.preset.id !== "low"
      && drawFriend(c, id, size, this.t, style)) {
      c.restore();
      return;
    }
    if (img === "lumi" || img === "combat" || img === "follow") {
      c.translate(-size / 2, -size);
      c.scale(size / 314, size / 314);
      drawLumiCell(c, costumeSheet(img,a,this.outfit), img, id, !holstered, style, null, false, this.outfit?.weapon, holstered?0:undefined);
    } else {
      c.drawImage(
        a,
        u * (id % n) + 2,
        u * Math.floor(id / n) + 2,
        u - 4,
        u - 4,
        -size / 2,
        -size,
        size,
        size,
      );
    }
    c.restore();
  }

  circle(x, y, r, color, stroke = "", line = 2, ry = r) {
    const c = this.c;
    c.beginPath();
    c.ellipse(x, y, r, ry, 0, 0, tau);
    if (color) {
      c.fillStyle = color;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = line;
      c.stroke();
    }
  }

  // Fast prebaked radial glow sprite (no per-frame gradient allocation).
  glow(x, y, r, hex) {
    if (!this.preset.glow || !this.inView(x, y, r + 40)) return;
    this.localGlow(x, y, r, hex);
  }

  localGlow(x, y, r, hex) {
    const cv = glowCache.get(hex);
    if (!cv || !this.preset.glow || this.vfx.lite) return;
    this.c.drawImage(cv, x - r, y - r, r * 2, r * 2);
  }

  text(str, x, y, size = 16, col = "#fff8dc") {
    const c = this.c;
    c.textAlign = "center";
    c.font = "bold " + size + "px system-ui, sans-serif";
    c.lineJoin = "round";
    c.lineWidth = 4;
    c.strokeStyle = "#261b35c9";
    c.strokeText(str, x, y);
    c.fillStyle = col;
    c.fillText(str, x, y);
  }

  fx(...args) {
    this.vfx.event(this, ...args);
  }

  // Always render enemy warnings at all quality presets (readability invariant).
  warning(o) {
    if (!(o.wind > 0)) return;
    const origin = o.mode === "claw" && o.remoteClaw ? o.mark : o;
    const pad = o.mode === "rush" ? 460 : Math.max(240, o.radius || 180);
    if (!this.inView(origin.x, origin.y, pad)) return;
    const c = this.c,
      k = 1 - o.wind / o.duration;
    c.save();
    if (o.mode === "lesson") {
      // The contracting circle ends exactly on the real strike tick.
      c.translate(o.x, o.y);
      const cue = o.wind <= .16;
      c.fillStyle = cue ? "#ffcc5338" : "#df395329";
      c.strokeStyle = cue ? "#ffeca1" : "#f46677";
      c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, o.radius, 0, tau); c.fill(); c.stroke();
      c.lineWidth = cue ? 5 : 3;
      c.beginPath(); c.arc(0, 0, 16 + (o.radius-16)*(1-k), 0, tau); c.stroke();
      if (cue) this.text("闪避 / 护盾", 0, -o.size-24, 16, "#ffec93");
    } else if (o.mode === "rush" || o.mode === "pounce") {
      const len = o.mode === "pounce" ? 235 : 390;
      const halfW = o.mode === "pounce" ? 36 : 73;
      c.translate(o.x, o.y);
      c.rotate(Math.atan2(o.aim.y, o.aim.x));
      c.fillStyle = o.mode === "pounce" ? "#7a4cff44" : "#df003d4d";
      c.fillRect(0, -halfW, len, halfW * 2);
      c.fillStyle = o.mode === "pounce" ? "#b482ff99" : "#f31243a4";
      c.fillRect(0, -halfW, len * k, halfW * 2);
      for (let i = 0; i < (o.mode === "pounce" ? 3 : 5); i++) {
        c.beginPath();
        const posX = (i * 80 + k * 160) % (len - 28);
        c.moveTo(posX, -halfW * 0.32);
        c.lineTo(posX + 18, 0);
        c.lineTo(posX, halfW * 0.32);
        c.lineWidth = 4;
        c.strokeStyle = "#fff8ce";
        c.stroke();
      }
      c.strokeStyle = "#ffdcce";
      c.lineWidth = 3;
      c.strokeRect(0, -halfW, len, halfW * 2);
    } else if (o.mode === "claw" && o.remoteClaw) {
      const { x, y } = o.mark;
      this.circle(x, y, o.radius, "#bc073c54", "#ff4667", 3);
      this.circle(x, y, o.radius * k, "#fa194858", "#fff4c2", 2);
      c.translate(x, y);
      c.rotate(-0.55);
      c.fillStyle = "#fff0b5";
      for (let i = -1; i <= 1; i++) {
        const u = i * 15;
        c.beginPath();
        c.moveTo(u, -45);
        c.quadraticCurveTo(u + 4, 16, u - 18, 45);
        c.quadraticCurveTo(u + 14, 20, u, -45);
        c.fill();
      }
    } else if (o.mode === "claw") {
      const ang = Math.atan2(o.aim.y, o.aim.x);
      const r = o.radius || 175;
      c.beginPath();
      c.moveTo(o.x, o.y);
      c.arc(o.x, o.y, r, ang - 1.05, ang + 1.05);
      c.closePath();
      c.fillStyle = o.delayedStrike ? "#ff921c38" : "#eb063d3c";
      c.fill();
      c.strokeStyle = o.delayedStrike ? "#ffd166" : "#ff5468";
      c.lineWidth = o.delayedStrike ? 4.2 : 3.5;
      c.stroke();
      c.beginPath();
      c.moveTo(o.x, o.y);
      c.arc(o.x, o.y, r * k, ang - 1.05, ang + 1.05);
      c.closePath();
      c.fillStyle = o.delayedStrike ? "#ff6b2b66" : "#ff205266";
      c.fill();
      if (o.delayedStrike) {
        this.text("蓄势重爪", o.x + Math.cos(ang) * 72, o.y + Math.sin(ang) * 72 - 14, 15, "#ffe488");
      }
    } else if (o.mode === "fanBreath") {
      const baseA = Math.atan2(o.aim.y, o.aim.x);
      const dir = o.cycle % 2 ? 1 : -1;
      const startA = baseA - 0.72 * dir;
      const endA = baseA + 0.72 * dir;
      const r = o.radius || 290;
      c.beginPath();
      c.moveTo(o.x, o.y);
      c.arc(o.x, o.y, r, Math.min(startA, endA), Math.max(startA, endA));
      c.closePath();
      c.fillStyle = "#b5185430";
      c.fill();
      c.setLineDash([8, 6]);
      c.strokeStyle = "#ff6896cc";
      c.lineWidth = 3;
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.moveTo(o.x, o.y);
      c.arc(o.x, o.y, r * k, startA - 0.24, startA + 0.24);
      c.closePath();
      c.fillStyle = "#ff407080";
      c.fill();
      this.text("龙息扫射", o.x + Math.cos(baseA) * 90, o.y + Math.sin(baseA) * 90 - 16, 15, "#ffb6d0");
    } else if (o.mode === "ringBarrage") {
      const r = o.radius || 225;
      const gapA = o.ringGapAngle || 0;
      const gapHalf = ringGapHalf(o);
      this.circle(o.x, o.y, r, "#c40d4e2a", "#ff4a7c", 3.5);
      this.circle(o.x, o.y, r * k, "#ff2a6244", "#ffe3ec", 2);
      for (const ga of [gapA, gapA + Math.PI]) {
        c.beginPath();
        c.moveTo(o.x, o.y);
        c.arc(o.x, o.y, r + 14, ga - gapHalf, ga + gapHalf);
        c.closePath();
        c.fillStyle = "#22e3be44";
        c.fill();
        c.strokeStyle = "#88ffe0";
        c.lineWidth = 3;
        c.stroke();
      }
      this.text("安全缺口", o.x + Math.cos(gapA) * (r * 0.68), o.y + Math.sin(gapA) * (r * 0.68), 14, "#92ffdf");
    } else if (o.mode === "abyssFinisher") {
      const r = o.radius || 360;
      this.circle(o.x, o.y, r, "#470c6e46", "#d86bff", 4.5);
      this.circle(o.x, o.y, r * k, "#a314585c", "#ff9ee6", 2.8);
      const weakFrac = Math.max(0, Math.min(1, (o.finisherWeakHp || 0) / (o.finisherWeakMax || 1)));
      c.beginPath();
      c.arc(o.x, o.y - 46, 54, -Math.PI / 2, -Math.PI / 2 + tau * weakFrac);
      c.strokeStyle = "#ffe570";
      c.lineWidth = 6;
      c.stroke();
      this.text("⚡ 终结蓄力 · 破韧 / 星反 / 击破弱点打断", o.x, o.y - 120, 16, "#ffe985");
    } else if (o.mode === "tail") {
      const r = o.radius || 158;
      this.circle(o.x, o.y, r, "#eb063d3c", "#ff5266", 4);
      this.circle(o.x, o.y, r * k, "#f3124368", "#fff0dc", 2);
    } else if (o.mode === "breath") {
      const r = o.radius || 440;
      this.circle(o.x, o.y, r, "#a8003638", "#ff3b6b", 4);
      this.circle(o.x, o.y, r * k, "#d80c4242", "#ffd2dc", 2);
      if (o.safeZone) {
        const sz = o.safeZone;
        this.circle(sz.x, sz.y, sz.r, "#066252b5", "#80ffd0", 4);
        c.beginPath();
        c.arc(sz.x, sz.y, sz.r + 6, -Math.PI / 2, Math.PI * (2 * k - 0.5));
        c.lineWidth = 5;
        c.strokeStyle = "#fff6bd";
        c.stroke();
        this.circle(sz.x, sz.y, sz.r * (0.72 + 0.14 * Math.sin(this.t * 9)), null, "#fff8c7", 2);
        this.text("✦ 安全区", sz.x, sz.y - sz.r - 10, 18, "#9cffda");
      }
    } else if (o.mode === "blink") {
      // Telegraphed phantom flank destination + dashed blink path
      const { x, y } = o.mark;
      c.setLineDash([7, 7]);
      c.strokeStyle = "#b89affcc";
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(o.x, o.y - 26);
      c.lineTo(x, y - 26);
      c.stroke();
      c.setLineDash([]);
      this.circle(x, y, 42, "#955cff34", "#d0b2ff", 2.8);
      this.circle(x, y, 42 * (1 - k * 0.65), null, "#fff0c4", 2);
      this.text("瞬袭", x, y - 44, 13, "#e4d0ff");
    } else if (o.mode === "leap") {
      // Slime charged leap landing zone + parabolic trajectory hint
      const { x, y } = o.mark;
      const r = o.radius || 78;
      this.circle(x, y, r, "#ff4d6d30", "#ff6884", 3);
      this.circle(x, y, r * k, "#ff68844c", "#fff0c8", 2);
      c.setLineDash([6, 6]);
      c.strokeStyle = "#ffd6a0cc";
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(o.x, o.y - 18);
      c.quadraticCurveTo((o.x + x) * 0.5, Math.min(o.y, y) - 72, x, y);
      c.stroke();
      c.setLineDash([]);
    } else if (o.mode === "shieldBash") {
      const ang = Math.atan2(o.aim.y, o.aim.x);
      const r = o.radius || 92;
      c.beginPath();
      c.moveTo(o.x, o.y);
      c.arc(o.x, o.y, r, ang - 0.85, ang + 0.85);
      c.closePath();
      c.fillStyle = "#5ec4ff36";
      c.fill();
      c.strokeStyle = "#9ef0ff";
      c.lineWidth = 3;
      c.stroke();
      c.beginPath();
      c.moveTo(o.x, o.y);
      c.arc(o.x, o.y, r * k, ang - 0.85, ang + 0.85);
      c.closePath();
      c.fillStyle = "#9ef0ff58";
      c.fill();
    } else if (o.mode === "heavySlam") {
      const r = o.radius || 118;
      this.circle(o.x, o.y, r, "#e51b4b38", "#ff5268", 4);
      this.circle(o.x, o.y, r * k, "#ff44585c", "#ffeaa8", 2.4);
      this.text("蓄力重砸", o.x, o.y - r - 8, 14, "#ffd580");
    } else if (o.mode === "bolt" || o.mode === "sigil") {
      const r = o.mode === "sigil" ? o.radius || 78 : 54;
      const pt = o.mode === "sigil" ? o.mark : o;
      this.circle(pt.x, pt.y, r, "#8436ff33", "#c88aff", 3);
      this.circle(pt.x, pt.y, r * k, "#a75eff55", "#f4ddff", 2);
    } else {
      const { x, y } = o.mode === "nova" ? o : o.mark,
        r = o.mode === "nova" ? 164 : o.radius;
      this.circle(x, y, r, "#eb063d44", "#ff4454", 4);
      this.circle(x, y, r * k, "#ed104958", "#fff1e1", 2);
      c.translate(x, y);
      c.rotate(k * 1.54);
      c.setLineDash([12, 9]);
      this.circle(0, 0, r - 7, null, "#fff3ce", 2);
      c.setLineDash([]);
      c.rotate(-k * 1.54);
      if (o.mode === "nova") {
        const n = o.phase >= 3 || o.trialTier >= 1 ? 16 : 12;
        for (let j = 0; j < n; j++)
          if (j % 4 !== 0) {
            const a = (j * tau) / n + o.cycle;
            this.circle(
              Math.cos(a) * 143,
              Math.sin(a) * 143,
              7,
              "#ff114b",
              "white",
            );
          }
      }
    }
    c.restore();
  }

  drawEnvironment(z, t, climate, soundUnlocked = null) {
    const c = this.c;
    // World Sound Restoration visual resonance (floating musical notes & warm shimmer)
    const sc = soundUnlocked;
    const zoneSoundOn = sc && (
      (z === 0 && sc.chimes) ||
      (z === 1 && (sc.birds || sc.cicadas)) ||
      (z === 2 && sc.anthem) ||
      (z === 3 && sc.waves));
    if (zoneSoundOn && !this.vfx.lite && this.preset.id !== "low") {
      c.save();
      c.font = "bold 15px system-ui, sans-serif";
      c.fillStyle = z === 3 ? "rgba(155, 245, 255, 0.55)" : z === 2 ? "rgba(220, 185, 255, 0.55)" : "rgba(255, 232, 150, 0.55)";
      const noteCount = sc.anthem ? 7 : 4;
      for (let i = 0; i < noteCount; i++) {
        const nx = (140 + i * 241 + t * 22) % W;
        const ny = (190 + i * 167 - t * 18 + H * 10) % H;
        if (!this.inView(nx, ny, 40)) continue;
        c.fillText(i % 2 ? "♪" : "♫", nx, ny + Math.sin(t * 3 + i) * 8);
      }
      c.restore();
    }
    if(z<4)garden(this, z, t, climate);
    // Animated water / bay waves / waterfall shimmer
    if (z === 3 && !this.vfx.lite && this.preset.id!=="low") {
      for (let j = 0; j < 32; j++) {
        const wx = 1240 + 210 * Math.sin(j * 134 + t * 0.35);
        const wy = 520 + 370 * Math.cos(j * 55);
        if (!this.inView(wx, wy, 40)) continue;
        this.circle(
          wx,
          wy,
          6 + 4 * Math.sin(t * 2.2 + j),
          "#fff9cd9c",
          "",
          0,
          1.4,
        );
      }
    } else if (z === 1) {
      // Moon Grove glowing spring & waterfall mist
      this.glow(790, 170, 120 + Math.sin(t * 2) * 19, "#67efff80");
      this.glow(960, 440, 68 + Math.sin(t * 2.5) * 8, "#8cf6ff55");
    }
  }

  draw(game, dt, stopped = Math.min(dt, this.freeze)) {
    if (!assets.lumi) return;
    this.inExecution = false;
    this.t += dt;
    const c = this.c,
      t = this.t,
      { p, s, pet } = game,
      z = s.zone;
    this.outfit=s.life?.outfit;
    const fx = this.vfx;
    fx.update(dt);
    const styleRank = p.rating?.rank ?? -1;
    const lowQuality = this.preset.id === "low" || fx.adaptive221;
    const weaponLite = this.weaponLite(game.flow241, p);
    fx.syncStyleRank(styleRank, p, dt, lowQuality, s.hp <= 0);
    if (styleRank >= 4 && p.run && !fx.lite && !lowQuality && p.dragonForm <= 0 && dt > 0) {
      this._runDustT = (this._runDustT || 0) + dt;
      if (this._runDustT >= 0.095) {
        this._runDustT = 0;
        fx.scatter(p.x - (p.vx || 0) * 0.04, p.y - 14, 1, "#e2c4ff", Math.atan2(-(p.vy || 0), -(p.vx || 1)), 65, "night");
      }
    }
    const bladeDt = fx.bladeDelta(dt, stopped);
    for (const m of game.mobs) {
      if (m.hitJitter > 0) m.hitJitter = fx.lite ? 0 : Math.min(m.hitJitter, this.freeze);
    }
    const dive = p.bossDive && !fx.lite && tuning242.shake
      ? Math.sin(Math.PI*clamp(p.followAge/p.total,0,1))*tuning242.shake : 0;
    // Include the charge lane, its two end points and the floor markers.
    const framing = (sunZone(game)||tideZone(game)||huntZone(game))?Math.max(innerWidth/W,innerHeight/H,Math.min(this.baseScale,innerWidth/1220,innerHeight/739)):game.nian ? Math.max(innerWidth/W,innerHeight/H) : this.baseScale;
    const closeUp=game.care218?.38:p.buddy?.pose==="hug"?.37:p.buddy?.pose==="cover"?.17:0;
    this.friendZoom=fx.lite?0:(this.friendZoom||0)+(closeUp-(this.friendZoom||0))*(1-Math.exp(-6*dt));
    const lens=fx.lens242, intensity=tuning242.shake;
    lens.update(p,game.flow241?.cast,dt,fx.lite||game.speaking2||fx.nightfall.running);
    const finish=fx.bossFinishCam>0?Math.sin(Math.PI*Math.min(1,fx.bossFinishCam/.40)):0;
    const focus=lens220(fx,p,lowQuality)+(lens.zoom+finish*.047)*intensity;
    this.scale = framing * (1 + (fx.lite ? 0 : fx.zoom*intensity + focus + dive * 0.055 + this.friendZoom));
    this.w = innerWidth / this.scale;
    this.h = innerHeight / this.scale;
    const priority = this.opening = pursueTarget(game);
    const execT = this.execTarget = executable(game);
    const mark = !p.attack ? counterMark(game) : null;
    const bossCam = game.mobs.find((m) => m.type === 3 || m.type === 8);
    const lead = bossCam ? clamp((bossCam.y - p.y) * 0.44, -118, 70) : 0;
    const camGoalX =
      intensity && fx.bossFinishCam > 0 && fx.bossFinishTarget
        ? p.x + (fx.bossFinishTarget.x - p.x) * 0.42
        : intensity && fx.execCam > 0 && fx.execTarget
          ? p.x + (fx.execTarget.x - p.x) * 0.28
          : p.x;
    const camGoalY =
      intensity && fx.bossFinishCam > 0 && fx.bossFinishTarget
        ? p.y - 46 + (fx.bossFinishTarget.y - (p.y - 46)) * 0.42
        : intensity && fx.execCam > 0 && fx.execTarget
          ? p.y - 46 + (fx.execTarget.y - (p.y - 46)) * 0.28
          : p.y - 46 + lead;
    if (!this.center) this.center = { x: camGoalX, y: camGoalY };
    const portrait=game.speaking2&&!fx.lite;
    const a = 1 - Math.exp(-(portrait?5:fx.bossFinishCam > 0 ? 9 : 14) * dt);
    this.center.x += (camGoalX + lens.x*intensity + (dive ? (p.followTarget.x-p.x)*.36*dive : 0) - this.center.x) * a;
    this.center.y += (camGoalY + lens.y*intensity - dive*45 + (portrait?this.h*.09:0) - this.center.y) * a;
    this.x = clamp(this.center.x + fx.panX220 - this.w / 2, 0, W - this.w);
    this.y = clamp(this.center.y + fx.panY220 - this.h / 2, 0, H - this.h);
    const f = this.dpr * this.scale;
    this.shake = fx.lite ? 0 : fx.kick;
    const sx =
      (Math.cos(this.t * 119) * 0.55 + (fx.kickDir?.x || 0) * 0.45) *
      this.shake *
      0.7;
    const sy =
      (Math.sin(this.t * 107) * 0.55 + (fx.kickDir?.y || 0) * 0.45) *
      this.shake *
      0.65;
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    c.filter = "none";
    c.setTransform(f, 0, 0, f, f * (-this.x + sx+lens.kx*intensity), f * (-this.y + sy+lens.ky*intensity));
    // The middle of the cut-in is opaque. Advance existing effects, but skip
    // map, character and particle draws that would immediately be covered.
    if (fx.nightfall.coversWorld) {
      fx.paint(this, assets, bladeDt, game, true, dt);
      fx.overlay(this, assets);
      return;
    }
    if(game.crossing){paintTraverse(this,game,assets,dt);return;}
    if(game.traverse2){paintRoute2(this,game,assets,t);return;}
    const room=game.run199;
    const mapZ=room?.kind==="dungeon"?[4,6,2,5,6][room.rooms[room.stage]]:z;
    const mapImg = game.room2?assets.shops2:game.nian ? assets.nianCourt : assets[maps[mapZ]];
    const pad = 28;
    const dx0 = clamp(Math.floor(this.x - pad), 0, W);
    const dy0 = clamp(Math.floor(this.y - pad), 0, H);
    const dx1 = clamp(Math.ceil(this.x + this.w + pad), 0, W);
    const dy1 = clamp(Math.ceil(this.y + this.h + pad), 0, H);
    const dw = dx1 - dx0;
    const dh = dy1 - dy0;
    if(sunZone(game))paintSunFloor(this,game,t,assets);
    else if(tideZone(game))paintTideFloor(this,game,t,assets);
    else if(huntZone(game))paintHuntFloor(this,game,t,assets);
    else if(mirrorZone(game))paintGlassFloor(this,game,t,assets);
    else if (dw > 0 && dh > 0) {
      const rooms=game.room2?2:1,at=game.room2?.i||0;
      const rx = mapImg.width / W/rooms;
      const ry = mapImg.height / H/rooms;
      c.drawImage(mapImg, (dx0+(at%2)*W) * rx, (dy0+(at>>1)*H) * ry, dw * rx, dh * ry, dx0, dy0, dw, dh);
    }

    const climate = sunZone(game) || tideZone(game) || huntZone(game) || mirrorZone(game) || game.arena || game.nian || game.room2 ? null : weatherAt(s);
    if(game.room2)paintRoom2(this,game,t,assets);
    if (climate) {
      if(z===3&&mapZ===3&&!game.duel)harbor220(this,mapImg,t,climate);
      paintWeather(this, s, t);
      if(!game.duel)paintSeasons(this, game, t, climate, assets);
      if(z<7)paintTravel(this,game,t,assets);
      else paintSky(this,game,t,assets);
    }
    if (!game.nian && !game.room2 && z<7 && !sunZone(game) && !tideZone(game) && !huntZone(game) && !mirrorZone(game)) this.drawEnvironment(z, t, climate, s.soundscape?.unlocked);
    const living=climate&&!game.duel&&!game.parade&&!game.trial&&!game.evoTrial;
    if(living)this.field218.under(this,game,assets,t,bladeDt,climate,fx.lite||lowQuality);
    if (climate && !z && s.spring?.decor !== false) springTown(this,t,climate);
    if (climate) drawShower(this,t,game);
    fx.ground(this, assets.flare, game);
    fx.behind(this, assets, bladeDt);

    const goal = game.nian || game.parade || sunZone(game) || tideZone(game) || huntZone(game) || mirrorZone(game) ? null : game.goal(),
      path = game.path,
      sz = Math.max(16, 13 / this.scale);
    if (path.length) {
      const q = path.at(-1);
      this.circle(
        q.x,
        q.y,
        22 + Math.sin(t * 7) * 4,
        "#fffabb5e",
        "#ffffea",
        3,
        10,
      );
      c.save();
      c.beginPath();
      c.moveTo(p.x, p.y);
      for (const i of path) c.lineTo(i.x, i.y);
      c.setLineDash([3, 13]);
      c.lineDashOffset = -t * 45;
      c.strokeStyle = "#fffeec";
      c.lineWidth = 4;
      c.stroke();
      c.restore();
    }

    if (game.darkNight) {
      c.fillStyle = "rgba(10, 8, 28, 0.36)";
      c.fillRect(this.x, this.y, this.w, this.h);
    }
    if (game.domains?.length) {
      for (const dom of game.domains) {
        if (!this.inView(dom.x, dom.y, dom.r + 40)) continue;
        const col =
          dom.kind === "featherSanctuary"
            ? "#7ef3ff"
            : dom.kind === "astralDescent"
              ? "#ffe184"
              : "#c78aff";
        const pulse = 0.88 + 0.12 * Math.sin(t * 5);
        this.circle(dom.x, dom.y, dom.r, col + "22", col + "cc", 3, dom.r * 0.56);
        this.circle(dom.x, dom.y, dom.r * 0.65 * pulse, null, "#fff6c888", 1.8, dom.r * 0.36 * pulse);
      }
    }
    if (game.hazards?.length) {
      for (const h of game.hazards) {
        if (!this.inView(h.x, h.y, h.r + 40)) continue;
        const prog = 1 - Math.max(0, h.delay) / (h.maxDelay || 1);
        if (h.kind === "echoRing") {
          c.save();
          c.beginPath();
          c.arc(h.x, h.y, h.r, 0, tau);
          c.moveTo(h.x + h.inner, h.y);
          c.arc(h.x, h.y, h.inner, 0, tau);
          c.fillStyle = "#cf124074";
          c.fill("evenodd");
          c.lineWidth = 3;
          c.strokeStyle = "#ff5370";
          c.stroke();
          this.circle(h.x, h.y, h.inner, "#29e1be52", "#8affdc", 4);
          this.circle(h.x, h.y, h.r - (h.r - h.inner) * prog, null, "#fff3bc", 3);
          this.text("贴身安全", h.x, h.y + 48, 17, "#94ffdd");
          c.restore();
          continue;
        }
        if (h.kind === "brand") {
          this.text("星蚀 · 离开印记", h.x, h.y + h.r + 18, 16, "#ffb4c4");
          this.circle(h.x, h.y, h.r + 10, "#c40f495f", "#ff4368", 3);
          this.circle(h.x, h.y, (h.r + 10)*(1-prog), null, "#fff1a9", 3);
          continue;
        }
        if (h.kind === "lightning") {
          this.circle(h.x, h.y, h.r, "#56d0ff2e", "#9ef3ff", 3);
          this.circle(h.x, h.y, h.r * prog, "#ffe97848", "#fff6c2", 2.2);
          this.text("⚡", h.x, h.y + 6, 18, "#fff29a");
          continue;
        }
        if (h.kind === "starfire") {
          const fadeOut = Math.min(1, h.delay / 0.5);
          c.save();
          c.globalAlpha *= fadeOut * 0.82;
          this.circle(h.x, h.y, h.r, "#ff683b28", "#ff9b48aa", 2.4, h.r * 0.56);
          this.circle(h.x, h.y, h.r * (0.62 + 0.1 * Math.sin(t * 7 + h.x)), "#d94cff26", "#ffd08899", 1.5, h.r * 0.35);
          c.restore();
          continue;
        }
        const col = h.kind === "meteor" ? "#ff683b" : "#be72ff";
        this.circle(h.x, h.y, h.r, col + "33", col, 3.5);
        this.circle(h.x, h.y, h.r * prog, col + "5a", "#fff3dc", 2);
      }
    }
    paintDepthBack219(c,game,fx.lite||lowQuality);
    drawDuel(this,game,t,assets);
    for (const o of game.mobs) {
      if ((o.type === 3 || o.type === 8) && o.abyssCracks && this.inView(o.x, o.y, 260)) {
        // Phase 4 deep purple abyssal floor cracks beneath the Boss
        c.save();
        c.translate(o.x, o.y);
        const pulse = 0.65 + 0.35 * Math.sin(t * 6);
        c.strokeStyle = `rgba(176, 76, 255, ${(0.55 * pulse).toFixed(2)})`;
        c.lineWidth = 3.2;
        for (let i = 0; i < 8; i++) {
          const a = (i * tau) / 8 + 0.25;
          const r1 = 36;
          const r2 = 128 + (i % 2) * 44;
          const midA = a + (i % 2 ? 0.16 : -0.16);
          c.beginPath();
          c.moveTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.65);
          c.lineTo(Math.cos(midA) * (r2 * 0.56), Math.sin(midA) * (r2 * 0.56) * 0.65);
          c.lineTo(Math.cos(a) * r2, Math.sin(a) * r2 * 0.65);
          c.stroke();
        }
        c.restore();
      }
      if ((o.type === 3 || o.type === 8) && o.fanSweep > 0 && this.inView(o.x, o.y, 340)) {
        // Active sweeping dragon breath beam cone
        const ang = o.fanSweepAng || 0;
        const r = o.fanSweepRadius || 290;
        c.save();
        c.beginPath();
        c.moveTo(o.x, o.y - 34);
        c.arc(o.x, o.y - 34, r, ang - 0.26, ang + 0.26);
        c.closePath();
        c.fillStyle = "rgba(186, 48, 255, 0.38)";
        c.fill();
        c.beginPath();
        c.moveTo(o.x, o.y - 34);
        c.arc(o.x, o.y - 34, r * 0.96, ang - 0.1, ang + 0.1);
        c.closePath();
        c.fillStyle = "rgba(255, 224, 245, 0.72)";
        c.fill();
        c.restore();
      }
      if(!o.nian)this.warning(o);
    }

    if(game.nian)drawNianBattle(c,game,lowQuality,fx.lite);
    const people = this.people;
    people.length = 0;
    for (const o of game.objects) people.push(o);
    for (const o of game.mobs) people.push(o);
    const tideMate=game.tideAlly&&allyAllowed(game)&&!p.dragonForm&&!game.visit2?.pose&&!game.care218?game.tideAlly:null;
    if(tideMate)people.push(tideMate);
    const sunMate=game.sunAlly&&sunAllowed(game)&&!p.dragonForm&&!game.visit2?.pose&&!game.care218?game.sunAlly:null;
    if(sunMate)people.push(sunMate);
    const eveMate=game.eveMate&&canEve(game)&&!p.dragonForm&&!game.visit2?.pose&&!game.care218?game.eveMate:null;
    if(eveMate)people.push(eveMate);
    if(game.spirit&&!p.dragonForm&&!game.visit2?.pose)people.push(game.spirit);
    if(game.cub && !p.dragonForm&&!game.visit2?.pose){
      // During a fast reversal draw the cub behind Lumi until it has cleared her boots.
      const cub=game.cub;
      cub.depth=Math.abs(cub.x-p.x)<50 && Math.abs(cub.y-p.y)<55 ? p.y-1 : cub.y;
      people.push(cub);
    }
    const foreground = p.bossDive || game.parade || game.nian;
    if (!foreground) people.push(p);
    if (s.stage >= 3 && !(s.sky?.saga?.party>=0)) people.push(pet);
    paintEntourage(this,game,t,assets);
    const hpKey = `${s.level}|${s.sword}|${s.dragon?.stage || 1}|${s.talentTree?.activePreset || 0}`;
    if (hpKey !== this._hpCacheKey || t - this._hpCacheT > 0.25) {
      this._hpCacheKey = hpKey;
      this._hpCacheT = t;
      this._hpCacheVal = stats(s).max;
    }
    const maxHp = this._hpCacheVal;
    const lowHp = s.hp > 0 && s.hp / maxHp < 0.25;

    people.sort((a,b)=>(a.depth??a.y)-(b.depth??b.y));
    if (foreground) people.push(p);
    drawResonance(c,p,t,game.cub,fx.lite||lowQuality);
    drawArms(c,p,weaponLite,true);
    weaveSilk243(c,game.flow241,p.x,p.y,weaponLite);
    drawFlow241(c,game.flow241,p.x,p.y,t,weaponLite,false);
    for (const o of people) {
      const { x, y } = o;
      const labelLift = o.id === "echo3" ? SHIP_LIFT : 0;
      if (o !== p && !this.inView(x, y, 160 + labelLift)) continue;
      const bob = Math.sin(t * 3 + x * 0.02) * 3;
      if(living&&!lowQuality&&!fx.lite)groundLight220(this,game,o,assets.folk,climate,t);
      if (this.preset.shadows && (o.sprite >= 0 || o === pet)) {
        // Airborne enemies keep their shadow firmly planted on the ground and shrink with lift altitude
        const liftFrac = o.lift > 0 ? clamp(o.lift / 92, 0, 0.56) : 0;
        c.save();
        if (liftFrac > 0) c.globalAlpha *= 1 - liftFrac * 0.52;
        this.circle(
          x,
          y,
          (o.size || (o === pet ? 60 : 99)) * 0.32 * (o.gait?.shadow ?? 1) * (1 - liftFrac * 0.48),
          "#28183745",
          "",
          0,
          10 * (1 - liftFrac * 0.42),
        );
        c.restore();
      }
      if(o===eveMate){paintEve222(c,o,assets,fx.lite||lowQuality);continue;}
      if(o===sunMate){paintSunAlly(c,o,assets,fx.lite||lowQuality);continue;}
      if(o===tideMate){paintTideAlly(c,o,assets,fx.lite||lowQuality);continue;}
      if(o===game.spirit){if(!game.care218)drawSpirit(c,o,s,p,t,fx.lite||lowQuality);continue;}
      if(o===game.cub){
        const tier=stageOf(s.nian);
        paintCub(c,assets,tier,o.pose,x,y,(64+tier*9)*(p.ars?.evolve>0?1.26:1),o.face,t,fx.lite||lowQuality,o.hop,cubSkin(s));
        o.play?.paint(c,o,p,fx.lite||lowQuality);
        continue;
      }
      if (o === p) {
        if(sunZone(game)&&sunChase(this,game,fx.lite||lowQuality))continue;
        if(game.care218){
          const a=game.care218,v=s.spirits.pack[a.id];
          drawCare(c,assets,a.id,stageArt(v),x,y,121,p.face,a.mode,a.t,fx.lite||lowQuality,v.gear);continue;
        }
        if(paintDuet2(this,game,t,assets))continue;
        game.parade?.paint(this,assets);
        if(p.mounted){
          drawRide(c,assets,p,t,fx.lite||lowQuality);
          continue;
        }
        if(p.buddy?.pose){
          drawDuet(c,assets,p.buddy.pose,p.buddy.age,x,y,156,p.buddy.face,fx.lite||lowQuality);
          continue;
        }
        const appearance = s.dragon?.appearance || 1;
        const petSide = pet ? (pet.x < p.x ? -1 : 1) : -1;
        this.rig.hasFollowAtlas=!!assets.follow;
        const reacting = climate && !lowQuality && !fx.lite && !p.dragonForm ? climate : null;
        this.rig.setFeel?.(lowHp,game.cub?.moodGesture);
        this.rig.update(p, bladeDt, appearance, s.stage >= 3, petSide, s.hp <= 0, reacting);
        this.trace.record(this.rig.sprite, p, bladeDt);
        const combat = !!(p.dash || p.cast || p.attack || p.art || p.charging);
        if (combat && p.dragonForm <= 0) {
          const rushing = p.dash || p.art === "pierce" || (p.attack > 0 && p.combo === 2);
          const ghosts = rushing ? (p.attack > 0 && p.combo === 2 ? 2 : 3) : p.attack ? p.tier?.ghosts || 0 : 0;
          if (
            ghosts &&
            !fx.lite &&
            fx.detail >= 0.5 &&
            this.freeze <= 0 && t >= this.ghost &&
            dt > 0
          ) {
            const echo = fx.add("ghost", x, y - Math.max(0, -this.rig.pose.bodyY), 0.096 + ghosts * 0.016);
            echo.style = p.style;
            echo.face = p.face;
            echo.id = this.rig.sprite.index;
            echo.sheet = this.rig.sprite.sheet;
            echo.y = y - this.rig.sprite.lift;
            echo.hue = p.style?.hue;
            echo.violet = p.buff > 0 || p.perfect > 0;
            this.ghost =
              t + (rushing ? 0.038 : (p.total || 0.25) / ghosts) / Math.min(1, fx.detail);
          }
        }
        if (s.sword >= 3 && p.dragonForm <= 0) {
          this.circle(
            x,
            y,
            41,
            null,
            s.sword >= 6 ? "#ffd07c" : "#fff3b4",
            1.8,
            12,
          );
          for (let i = 0; i < 6; i++)
            this.circle(
              x + 41 * Math.cos(t * 2 + (i * tau) / 6),
              y + 12 * Math.sin(t * 2 + (i * tau) / 6),
              2,
              "#fffbd2",
            );
        }
        if (p.buff) this.glow(x, y - 57, 100, "#fff075bf");
        if (p.slow > 0) {
          this.circle(x, y, 34, "#7be8ff2a", "#a6f4ff", 2.2, 11);
        }
        if (p.dragonForm > 0) {
          // Stage 5 True Playable Astral Dragon Avatar (never a scaled-up human sprite)
          drawDragonAvatar(c, x, y, t, p, assets.lumi_dragon);
          this.text(
            `✦ 星龙化身 ${p.dragonForm.toFixed(1)}s`,
            x,
            y - 168,
            15,
            "#ffe694",
          );
        } else {
          // Atlas-driven Lumi rig: original lumi.webp / combat.webp frames, grounded
          // at the feet, with stage aura and zero duplicate procedural anatomy.
          fx.drawDragonSpirit(this, assets, p);
          if (p.bossDive) fx.drawDive(c,p);
          if (s.hp > 0) drawFormation(c, p, t, false, fx.detail);
          if (!game.flow241?.cast&&(!p.ars?.weapon || p.follow)) this.trace.draw(c, p.style, fx.lite, p.tier, this, fx, fx.detail, bladeDt, styleRank);
          paintFinery(this,game,t,false);
          this.rainKit.back(this,game,game.duel?null:climate,t,bladeDt,fx.lite||lowQuality);
          this.rig.draw(c, x, y, {
            flow241:game.flow241, weaponLite,
            outfit:s.life?.outfit,
            atlas: assets,
            lite: fx.lite || lowQuality,
            face: p.face || 1,
            scale: 1.08,
            appearance,
            // 3-5 stage generated wing-light aura (1-2 stay null -> procedural only).
            stageAura: assets["lumi_aura_stage" + appearance] || null,
            weaponStyle: p.style,
            player: p,
            flash: p.flash,
            buff: p.buff > 0,
            lowHp,
            drawShadow: this.preset.shadows,
            styleRank,
          });
          paintFinery(this,game,t,true);
          this.rainKit.front(this,p,t);
          if (s.festival?.equipped && z===0 && !game.arena) {
            const vx=Math.sign(p.vx||0) || p.face || 1;
            const goal=66*vx;
            this.lampX=(this.lampX??goal)+(goal-(this.lampX??goal))*(1-Math.exp(-dt*6));
            drawFestivalLamp(c,x-this.lampX,y-61-(p.flyHeight||0)-72*(1-Math.abs(this.lampX)/66),fx.lite?0:t,46,s.festival.wish);
          }
          if (reacting && (this.rig.state === "Idle" || this.rig.state === "Blink")
              && usesWingRig(this.rig.sprite.sheet, this.rig.sprite.index))
            weatherReaction(this,p,this.rig,reacting);
          if (s.hp > 0) drawFormation(c, p, t, true, fx.detail);
          if (p.flying) {
            // Subtle flight stamina arc above Lumi (clears the atlas sprite and halo)
            const frac = clamp((p.flyStamina || 0) / 100, 0, 1);
            c.fillStyle = "#16213ccc";
            c.fillRect(x - 24, y - 178 - (p.flyHeight || 0), 48, 6);
            c.fillStyle = frac < 0.25 ? "#ff7e8f" : "#89f0ff";
            c.fillRect(x - 23, y - 177 - (p.flyHeight || 0), 46 * frac, 4);
          }
        }
        c.globalAlpha = 1;
        if (lowHp && Math.sin(t * 4) > 0.4) {
          this.text("…", x + p.face * 26, y - 108, 16, "#ffd2d8");
        }
        if (p.victory > 0) {
          this.text("✦", x, y - 122 - Math.sin(t * 8) * 6, 20, "#ffe880");
        }
      } else if (o === pet) {
        const bond = s.bonds[s.pet];
        if (bond >= 5)
          this.glow(x, y - 39, 58, s.pet ? "#68f5ffc5" : "#ffc754ce");
        if (game.petHint) {
          const h = game.petHint;
          c.save();
          c.strokeStyle = s.pet ? "rgba(126,243,255,0.52)" : "rgba(255,208,108,0.58)";
          c.lineWidth = 2;
          c.setLineDash([5, 7]);
          c.beginPath();
          c.moveTo(x, y - 24);
          c.lineTo(h.x, h.y - 24);
          c.stroke();
          c.setLineDash([]);
          c.restore();
          this.circle(h.x, h.y - 24, 18 + Math.sin(t * 6) * 4, null, s.pet ? "#7ef3ff" : "#ffd670", 2);
        }
        this.sprite(
          "folk",
          1 + s.pet,
          x,
          y + bob * 1.5 - (s.pet ? 17 : 0),
          64 + Math.min(12, bond) * 1.7,
          pet.x < p.x ? -1 : 1,
          bob * 0.018,
        );
        if (bond >= 10) this.text("✦", x, y - 89 + bob, 18, "#ffec74");
        if (game.banter?.activeTimer > 0 && game.banter.activeText && !game.spirit?.cast) {
          const txt = game.banter.activeText;
          c.save();
          c.font = "600 12.5px system-ui, sans-serif";
          const tw = Math.min(240, c.measureText(txt).width + 20);
          // Leave the face, umbrella and weapon wind-up clear. Keep
          // dialogue on the companion side, even at the edge of the map.
          const side=x<p.x?-1:1;
          const gap=this.rainKit.show?101:74;
          let bx = clamp(side===1?Math.max(x-tw*.5,p.x+gap):Math.min(x-tw*.5,p.x-gap-tw),
            this.x+8,this.x+this.w-tw-8);
          if(bx<p.x+gap&&bx+tw>p.x-gap)bx=side===1?p.x-gap-tw:p.x+gap;
          bx=clamp(bx,this.x+8,this.x+this.w-tw-8);
          const by=clamp(bx<p.x+gap&&bx+tw>p.x-gap?p.y-221:y-114+bob,this.y+8,this.y+this.h-38);
          c.fillStyle = "rgba(16, 22, 46, 0.86)";
          c.strokeStyle = s.pet ? "#7ef3ffaa" : "#ffd27aaa";
          c.lineWidth = 1.4;
          c.beginPath();
          if (c.roundRect) c.roundRect(bx, by, tw, 26, 11);
          else c.rect(bx, by, tw, 26);
          c.fill();
          c.stroke();
          c.fillStyle = "#fff8e8";
          c.textAlign = "center";
          c.fillText(txt, bx + tw / 2, by + 17, tw - 12);
          c.restore();
        }
      } else if (o.type !== undefined) {
        if (o.type === 9 || o.isDummy) {
          // Star Court infinite training dummy pillar (shows tilt/squash/lift/frost/poise break clearly)
          const dLift = o.lift || 0;
          const dRecoil = (o.recoil || 0) * Math.min(1.5, 0.72 + (o.recoilWeight || 1) * 0.22);
          const dPress = Math.min(0.32, dRecoil * 0.72 + (o.landing || 0));
          const dBend = (o.pushX || 0) * dRecoil * 1.45 + (o.broken > 0 ? Math.sin(t * 9.5) * 0.085 : 0);
          if(o.post242)postField242(c,o,x,y,t,fx.lite||lowQuality);
          this.circle(x, y, 36, "#ffd87822", "#ffe394aa", 2, 13);
          c.save();
          c.translate(x, y - dLift);
          c.scale(1 + dPress * 0.55, 1 - dPress * 0.65);
          c.rotate(dBend);
          drawDummy241(c,o,t,fx.lite||lowQuality);
          c.restore();
          if (o.flash) {
            c.save();
            c.globalCompositeOperation = "lighter";
            c.globalAlpha = Math.min(0.6, o.flash * 7);
            this.circle(x, y - dLift - 48, 30, "#ffffffcc", "", 0, 34);
            c.restore();
          }
          reaction242(c,o,x,y-dLift-46,game.time,fx.lite||lowQuality);
          if (o === priority && o.launch > 0) {
            fx.airCue(c, x + (x < p.x ? -1 : 1) * 52, y - dLift - 52);
          }
          if (o === execT && o.broken > 0) {
            this.text("✦ 星穹斩 [Y]", x, y - dLift - o.size - 28, 15, "#ffe680");
          }
          if (o.poiseMax) {
            const top = y - o.size - 5 - dLift;
            c.fillStyle = "#2d173c";
            c.fillRect(x - 30, top, 60, 6);
            c.fillStyle = o.broken ? "#fff9d4" : "#ffca67";
            c.fillRect(x - 29, top + 1, 58 * (o.broken ? o.broken / 1.8 : o.poise / o.poiseMax), 4);
          }
          if (o.frozen > 0) {
            this.circle(x, y - dLift - 44, 40, "#7be8ff44", "#dbfbff", 2.4, 46);
            this.text("❄ 冻结", x, y - dLift - o.size - 42, 14, "#ccf9ff");
          } else if (o.frostStacks > 0) {
            this.text("❄" + o.frostStacks, x, y - dLift - o.size - 40, 14, "#9cf3ff");
          }
          this.text(o.title242||"∞ 星庭木桩", x, y - o.size - 16 - dLift, 13.5, "#ffe894");
          continue;
        }
        if(o.duel?.seal219){paintPillar(this,o,x,y,t,game);continue;}
        if (o.type === 7) {
          const bossRef = o.bossRef;
          if (bossRef && bossRef.hp > 0) {
            c.save();
            c.beginPath();
            c.moveTo(x, y - 26);
            c.lineTo(bossRef.x, bossRef.y - bossRef.size * 0.5);
            c.setLineDash([6, 6]);
            c.strokeStyle = "#84ecffcc";
            c.lineWidth = 2.5;
            c.stroke();
            c.restore();
          }
          const pulse = 1 + Math.sin(t * 6 + (o.orbitAngle || 0)) * 0.1;
          this.glow(x, y - 28, 44 * pulse, "#68f5ffc5");
          c.save();
          c.translate(x, y - 28 + bob);
          c.rotate(t * 1.4);
          c.fillStyle = "#5ad4ffdd";
          c.strokeStyle = "#e8fdff";
          c.lineWidth = 2.5;
          c.beginPath();
          c.moveTo(0, -22 * pulse);
          c.lineTo(17 * pulse, 0);
          c.lineTo(0, 22 * pulse);
          c.lineTo(-17 * pulse, 0);
          c.closePath();
          c.fill();
          c.stroke();
          c.restore();
          c.fillStyle = "#301d32";
          c.fillRect(x - 24, y - 64, 48, 7);
          c.fillStyle = "#7cf4ff";
          c.fillRect(x - 22, y - 62, (44 * o.hp) / o.max, 3);
          this.text("星核", x, y - 68, 12, "#b5faff");
          continue;
        }
        const flying = o.type === 1 || o.type === 2 || o.type === 6;
        paint250(this,o,game,fx.lite||lowQuality);
        if (o === p.focus && p.chain)
          this.circle(x, y, o.size * 0.38, null, "#ffd574bc", 2, 12);
        if (o.isElite && o.type !== 3 && o.type !== 8) {
          // Restrained golden-violet elite aura ring beneath mutated elites
          const auraR = Math.round(o.size * 0.44);
          const auraCol = o.affixFrenzy ? "#ff4e6a" : o.affixes?.includes("ironclad") ? "#ffd66b" : "#d49cff";
          this.circle(x, y, auraR, auraCol + "1c", auraCol + "bb", 2.2, Math.round(auraR * 0.36));
          if (!fx.lite) {
            const tickA = t * 1.8;
            for (let k = 0; k < 3; k++) {
              const a = tickA + (k * tau) / 3;
              this.circle(x + Math.cos(a) * auraR, y + Math.sin(a) * auraR * 0.36, 2.4, "#fff2b5");
            }
          }
        }
        if (o.type === 4) {
          this.circle(x, y, 36, "#7b8cff26", "#b8d0ff", 1.8, 12);
        } else if (o.type === 5) {
          const gd = o.guardDir || pos(o.face < 0 ? 1 : -1, 0);
          const gAng = Math.atan2(gd.y, gd.x);
          if (o.shieldUp && !(o.guardBroken > 0)) {
            c.save();
            c.beginPath();
            c.arc(x, y - 36, 44, gAng - 0.95, gAng + 0.95);
            c.strokeStyle = "#7ef3ff";
            c.lineWidth = 5.5;
            c.stroke();
            c.restore();
            this.circle(
              x - Math.cos(gAng) * 32,
              y - 36 - Math.sin(gAng) * 24,
              6,
              "#ffca54cc",
              "#fff5cc",
              1.4,
            );
          }
        } else if (o.type === 6) {
          this.circle(x, y - 42 + bob, 36, null, "#c77dffaa", 2, 16);
          const orbA = t * 3.2;
          this.circle(
            x + Math.cos(orbA) * 34,
            y - 42 + Math.sin(orbA) * 14 + bob,
            4.5,
            "#e7c0ff",
          );
        } else if (o.type === 3 && o.coreShield) {
          this.circle(x, y - o.size * 0.46, o.size * 0.56, "#6ae6ff22", "#8ef4ff", 3);
        } else if (o.type === 8 && !o.duel?.sun) {
          // Dedicated Awakening Boss 「镜渊星影」 mirror aura & rotating star sigil
          this.glow(x, y - 62, 92, "#862dffd3");
          this.circle(x, y, 56, "#2c115e44", "#d69bff", 2.6, 18);
          this.circle(x, y - 66, 52 + Math.sin(t * 5) * 4, null, o.phase >= 2 ? "#ffe384cc" : "#b87cffaa", 2.2);
        }
        if ((o.type === 3 || o.type === 8) && o.finalPhase && !o.duel?.sun && !fx.lite && !lowQuality) {
          this.glow(x, y - o.size * .58, o.size * (.7 + .06*Math.sin(4.8*t)), "#862dffd3");
        }
        // Preserve planted feet, push torso in real impact direction, with slime jelly wobble,
        // giant boss local tremor (weighty feel), and broken-poise imbalance sway.
        const isGiant = o.type === 3 || o.type === 8;
        const weight = isGiant ? 0.36 : o.type === 5 ? 0.68 : 1;
        const hitForce = Math.min(1.65, 0.72 + (o.recoilWeight || 1) * 0.24);
        const recoil = (o.recoil || 0) * weight * hitForce;
        const jelly =
          o.type === 0 && o.jellyAmp > 0.005
            ? Math.sin(o.jellyPhase || 0) * o.jellyAmp
            : 0;
        const slimeWindSquash =
          o.type === 0 && o.mode === "leap" && o.wind > 0
            ? 0.34 * (1 - o.wind / (o.duration || 0.58))
            : 0;
        const rebound = o.rebound > 0 ? Math.sin(Math.PI * Math.min(1, o.rebound / .22)) : 0;
        const kneel = isGiant && o.broken > 0 ? Math.max(0,Math.min(1, o.broken * 4.2, ((o.brokenMax||2)-o.broken) * 6)) : 0;
        const slump = kneel * (fx.lite ? .03 : .102 + (o.parts?.mail===0?.033:0));
        const press = Math.min(
          0.42,
          recoil * (o.type === 0 ? 1.55 : 0.72) + (o.landing || 0) * weight + jelly + slimeWindSquash - rebound * .085 + kneel * .15 + (o.crush242>game.time?(o.crush242-game.time)*.39:0),
        );
        const brokenSway = isGiant ? (o.face || 1) * kneel * .095 : o.broken > 0 ? Math.sin(t * 9.5) * 0.085 : 0;
        const bend = (o.pushX || 0) * recoil * (isGiant ? 0.45 : 1.55) + brokenSway;
        const tremorX =
          !fx.lite && !o.hitJitter && isGiant && o.tremor > 0
            ? Math.sin(t * 92) * Math.min(3.0, o.tremor * 26) * (o.pushX || 1)
            : 0;
        const tremorY =
          !fx.lite && !o.hitJitter && isGiant && o.tremor > 0
            ? Math.cos(t * 84) * Math.min(1.8, o.tremor * 16)
            : 0;
        const wind = o.wind > 0 ? Math.sin((o.wind / o.duration) * Math.PI) : 0;
        const liftY = o.lift || 0;
        if (o.nightEcho) {
          this.glow(x, y - liftY - 46, 65 + bob, "#67efff80");
          this.circle(x, y, 24, "#5adfdb56", "#b3ffff", 1.55, 7);
          if (!fx.lite && !lowQuality) {
            for (let j = 0; j < 5; ++j) {
              const u = (t * .65 + j * .2) % 1;
              const dx = Math.sin(t*2 + j*8) * 33;
              this.circle(x + dx,y-liftY-u*80,2*Math.sin(Math.PI*u),"#c1ffff");
            }
          }
        }
        c.save();
        if(o.veil250>game.time&&!o.flash)c.globalAlpha*=fx.lite?.64:.22;
        const toss = (o.type === 1 || o.type === 4) && liftY > 0
          ? Math.min(1, liftY / 42) * (o.rollSide || 1) * (fx.lite ? .09 : .25) : 0;
        c.translate(x + tremorX + toss * 14, y - liftY + tremorY - rebound * 6);
        impactPose222(c,o,game.time,fx.lite,isGiant);
        if(slump){
          c.translate((o.face||1)*slump*o.size*.46,0);
          c.rotate((o.face||1)*-slump);c.scale(1+slump*.4,1-slump);
        }
        c.rotate(toss + (isGiant ? recoil * (o.pushX || 0) * .62 : 0));
        if (o.hitJitter > 0) translateImpact(c, o, isGiant, fx.lite);
        c.scale(1 + press * 0.62, 1 - press + recoil * (o.pushY || 0) * 0.32);
        c.rotate(bend + (o.slashKick || 0)*weight*(fx.lite ? .34 : 1));
        if(o.stumble218>game.time&&!liftY&&!isGiant&&!fx.lite&&!(o.wind>0)){
          const u=1-(o.stumble218-game.time)/.32;
          const w=Math.sin(Math.PI*u)*(1-u*.44);
          c.rotate((o.pushX||0)*w*.38);
          c.scale(1+.12*w,1-.24*w);
        }
        if (o.rollDuration > 0 && liftY > 0) {
          const u = clamp(o.rollAge/o.rollDuration,0,1);
          const turn = fx.lite || o.type === 5 ? .36*Math.sin(Math.PI*u) : tau*u*u*(3-2*u);
          c.translate(0,-o.size*.46);
          c.rotate(o.rollSide*turn);
          c.translate(0,o.size*.46);
        }
        c.translate(-x, -y + liftY);
        if (o.flash && this.preset.id === "ultra") c.filter = "brightness(2.0)";
        const articulated = (o.duel?.mirror&&paintGlassActor(this,o,x,y-liftY,t,assets)) || drawLord(this,o,x,y-liftY,t,assets) || (o.nian ? paintNian(c,assets.nianLord,game.nian,x,y-liftY,t,fx.lite||lowQuality) : isGiant && (o.lord || !fx.lite && !lowQuality) &&
          drawBoss(c, o, x, y-liftY+(o.type === 8 ? 1.4 : 1)*bob,
            o.type === 8 ? 192 : o.size*(1+.064*wind), t,
            o.type === 8 ? 0 : (o.rush || o.pounce ? .19*o.face : -.091*wind*o.face + bob*.009),fx.lite?NaN:game.time));
        if (!articulated && o.type === 8 && assets.boss_mirror) {
          // Awakening boss 480×480 illustration: feet stay on the ground anchor at y and
          // the figure is centred on x, flipped by face, with lift/bob preserved. 192px
          // keeps the wings readable without crowding the HUD or leaving the arena.
          c.save();
          c.translate(x, y - liftY + bob * 1.4);
          c.scale(o.face, 1);
          c.drawImage(assets.boss_mirror, -96, -192, 192, 192);
          c.restore();
        } else if (!articulated) {
          this.sprite(
            "folk",
            o.sprite,
            x,
            y - liftY + (flying ? bob * 2 - 10 : bob),
            o.size * (1 + 0.064 * wind),
            o.face,
            o.rush || o.pounce
              ? 0.19 * o.face
                : -0.091 * wind * o.face + bob * 0.009,
          );
        }
        if(o.crest222)plate222(c,o,x,y-liftY,game.time,fx.lite);
        c.restore();
        if (o.flash && this.preset.id !== "ultra") {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = Math.min(0.65, o.flash * 7.5);
          this.circle(
            x,
            y - liftY - o.size * 0.46,
            o.size * 0.34,
            "#ffffffcc",
            "",
            0,
            o.size * 0.4,
          );
          c.restore();
        }
        if (isGiant && o.breakFlash > 0 && !fx.lite) {
          // Brief gold-white fracture lines flashing across Boss silhouette on poise break.
          const frac = clamp(o.breakFlash / 0.45, 0, 1);
          const cy = y - liftY - o.size * 0.5;
          const rad = o.size * 0.46;
          c.save();
          c.translate(x, cy);
          c.globalCompositeOperation = "lighter";
          c.lineCap = "round";
          c.lineJoin = "round";
          c.globalAlpha = frac * 0.92;
          c.strokeStyle = "#ffe382";
          c.lineWidth = 3.2 * frac + 1;
          for (let k = 0; k < 5; k++) {
            const ang = -2.2 + k * 1.15;
            const mx = Math.cos(ang + 0.16) * rad * 0.48;
            const my = Math.sin(ang + 0.16) * rad * 0.48;
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(mx, my);
            c.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            c.stroke();
          }
          c.strokeStyle = "#ffffff";
          c.lineWidth = 1.4;
          for (let k = 0; k < 5; k++) {
            const ang = -2.2 + k * 1.15;
            const mx = Math.cos(ang + 0.16) * rad * 0.48;
            const my = Math.sin(ang + 0.16) * rad * 0.48;
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(mx, my);
            c.lineTo(Math.cos(ang) * rad * 0.86, Math.sin(ang) * rad * 0.86);
            c.stroke();
          }
          c.restore();
        }
        reaction242(c,o,x,y-liftY-o.size*.48,game.time,fx.lite||lowQuality);
        if(o===mark || o===priority || o===execT) {
          const r=18+2*Math.sin(t*11);
          c.save();
          c.translate(x,y-liftY-o.size*.52);
          c.rotate(Math.PI/4);
          c.lineWidth=2.2;c.strokeStyle=o===execT?"#ffde7c":o===mark?"#ffdb76":"#aaf3ff";
          for(let j=0;j<4;j++){
            c.rotate(Math.PI/2);
            c.beginPath();c.moveTo(r-10,r);c.lineTo(r,r);c.lineTo(r,r-10);c.stroke();
          }
          c.restore();
          if (o === mark) {
            const pulse = 1 + 0.14 * Math.sin(t * 14);
            c.save();
            c.translate(x, y - liftY - o.size - 16);
            this.localGlow(0, 0, 22 * pulse, "#d69bff66");
            c.strokeStyle = "#ffe599";
            c.lineWidth = 1.6;
            c.beginPath();
            c.arc(0, 0, 12 * pulse, t * 3, t * 3 + Math.PI * 1.35);
            c.stroke();
            c.beginPath();
            c.moveTo(0, -11); c.lineTo(7, 0); c.lineTo(0, 11); c.lineTo(-7, 0);
            c.closePath();
            c.strokeStyle = "#48226b"; c.lineWidth = 3; c.stroke();
            c.fillStyle = "#ffe699"; c.fill();
            c.fillStyle = "#ffffff"; c.fillRect(-1, -5, 2, 8);
            c.restore();
            this.text("✦ 瞬反", x, y - liftY - o.size - 32, 13.5, "#ffe99e");
          }
          if (o === priority && o.launch > 0) {
            fx.airCue(c, x + (x < p.x ? -1 : 1) * (o.size * 0.46 + 12), y - liftY - o.size * 0.56);
          }
          if (o === execT && o.broken > 0 && o.type !== 3 && o.type !== 8) {
            this.text("✦ 星穹斩 [Y]", x, y - liftY - o.size - 24, 15, "#ffe680");
          }
        }
        if(o.poiseMax && o.type!==3 && o.type!==8){
          const top=y-o.size-5-liftY;
          c.fillStyle="#2d173c";
          c.fillRect(x-27,top,54,5);
          c.fillStyle=o.broken?"#fff9d4":"#ffca67";
          c.fillRect(x-26,top+1,52*(o.broken?o.broken/(o.brokenMax||1.8):o.poise/o.poiseMax),3);
        }
        let hasTopStatus = o === execT && o.broken > 0;
        if (o.broken && o.type!==3 && o.type!==8) {
          if (o !== execT) {
            this.text("失衡",x,y-o.size-22-liftY,15,"#ffed9a");
            hasTopStatus = true;
          }
        } else if (o.type === 4 && o.whiffStun > 0) {
          this.text("破绽", x, y - o.size - 28 - liftY, 15, "#ffe570");
          hasTopStatus = true;
        } else if (o.type === 5 && o.guardBroken > 0) {
          this.text("破盾 · 虚弱", x, y - o.size - 28 - liftY, 15, "#7cf4ff");
          hasTopStatus = true;
        }
        const elemY = y - liftY - o.size - (hasTopStatus ? 44 : 25);
        if (o.frozen > 0) {
          this.circle(
            x,
            y - liftY - o.size * 0.42,
            o.size * 0.44,
            "#7be8ff44",
            "#dbfbff",
            2.4,
            o.size * 0.5,
          );
          this.text("❄ 冻结", x, elemY, 14, "#ccf9ff");
        } else if (o.frostStacks > 0) {
          this.circle(x, y, o.size * 0.4, "#6cdfff33", "#a8f4ff", 1.4, 8);
          this.text("❄" + o.frostStacks, x, elemY, 14, "#9cf3ff");
        } else if (o.slow > 0) {
          this.circle(x, y, o.size * 0.42, "#82eaffe0", "#dbfeff", 1, 4);
          this.text("❄", x, elemY, 15, "#a7ffff");
        }
        if (o.burnTimer > 0) {
          this.text(
            "🔥",
            x + (o.frostStacks > 0 || o.frozen > 0 ? 28 : 0),
            y - o.size - 26,
            14,
            "#ffb443",
          );
        }
        if(o.parts) drawParts(this,o);
        if (o.type !== 3 && o.type !== 8) {
          if (o.isElite) {
            const bx = x - 34;
            const by = y - o.size - 16 - liftY;
            c.fillStyle = "#1c1028ee";
            c.fillRect(bx - 1, by - 1, 70, 11);
            c.strokeStyle = o.affixFrenzy ? "#ff7b89" : "#f7d478";
            c.lineWidth = 1.6;
            c.strokeRect(bx - 1, by - 1, 70, 11);
            c.fillStyle = o.affixFrenzy ? "#ff4d6d" : "#d85bff";
            c.fillRect(bx + 1, by + 1, 66 * Math.max(0, o.hp / o.max), 7);
            const badges = (o.affixes || [])
              .map((id) => {
                const af = ELITE_AFFIXES[id];
                return af ? `${af.icon}${af.name}` : id;
              })
              .join(" ");
            const titleY = by - 5;
            if (o.displayName) {
              this.text(`★ ${o.displayName}`, x, titleY, 12.5, "#ffe89a");
            }
            if (badges) {
              this.text(badges, x, titleY - 14, 11, "#e8d2ff");
            }
          } else {
            c.fillStyle = "#301d32";
            c.fillRect(x - 28, y - o.size - 13 - liftY, 56, 8);
            c.fillStyle = o.isSplitChild ? "#c484ff" : "#fa5971";
            c.fillRect(x - 26, y - o.size - 11 - liftY, (52 * o.hp) / o.max, 4);
          }
        } else if (p.bossDive && o === p.followTarget) {
          // The HUD carries the phase during the dive. Leave the blade silhouette clear.
        } else if (o.type === 8) {
          this.text(
            o.duel ? (o.broken?"破韧 · Y":o.duel.world||o.duel.sun||o.duel.tide||o.duel.mirror||o.duel.eclipse?"":o.displayName) : o.phase >= 2 ? "✦ 镜渊星影 · 镜渊共鸣" : "镜渊星影",
            x,
            y - o.size - 12,
            18,
            "#e4b8ff",
          );
        } else {
          if (o.finisherReady)
            this.text("✦ 终结之机 · 释放断夜 / 重击", x, y - o.size - 26, 17, "#ffe97a");
          if (o.broken) this.text(o.executionReserved ? "破鳞 · 虚弱" : o === execT ? "✦ 星穹斩 [Y]" : "破鳞 · 可处决", x, y-o.size, 18, "#ffda75");
          else if (o.breathPunish > 0)
            this.text("反击破绽", x, y - o.size, 22, "#9cffda");
          else if (o.stun) this.text("虚弱", x, y - o.size, 22, "#ffe058");
          else if (o.coreShield) this.text("星核护盾", x, y - o.size, 18, "#8ef4ff");
          else if (o.challenge && !o.finisherReady && !o.nightSeal && o.wind > 0) {
            const behind = (p.x-o.x)*o.aim.x + (p.y-o.y)*o.aim.y < -10;
            this.text(behind || p.buff ? "逆鳞暴露" : "绕背破鳞", x, y-o.size, 16, behind || p.buff ? "#8bffdb" : "#ffeac7");
          }
        }
      } else {
        if(o.sky||o.saga){paintSite(this,o,t,game,assets);}
        else if(o.road){paintRoad(this,o,t,game,assets);}
        else if (o.id === "spring") {
          drawFair(this, o, t, climate, p);
        } else if (o.wild) {
          drawWild(this,o,t,game);
        } else if (o.sprite === -8 || o.sprite === -9) {
          drawLandmark(this, o, t, climate);
        } else if (o.sprite < 0) {
          this.glow(
            x,
            y - 35,
            55,
            o.sprite === -6
              ? "#c79bffcc"
              : o.sprite === -5
                ? "#93eaffbb"
                : "#fffab8bb",
          );
          if (o.sprite === -3) {
            this.circle(x, y - 29, 17, "#3685a5", "#ffe299", 2);
            c.fillStyle = "#fff8db";
            c.beginPath();
            c.moveTo(x - 13, y - 37);
            c.lineTo(x - 13, y - 21);
            c.lineTo(x - 4, y - 29);
            c.fill();
            this.circle(x + 3, y - 29, 10, "#fff8db", "", 0, 6);
            this.circle(x + 7, y - 30, 1.8, "#2f5464");
          } else if (o.sprite === -4 || o.sprite === -5 || o.sprite === -6 || o.sprite === -7) {
            // Shrine / Landmark / Random World Event / Stage 3 Sky Secret Chest markers
            const col =
              o.sprite === -7
                ? "#9ef0ff"
                : o.sprite === -6
                  ? "#d89eff"
                  : o.sprite === -5
                    ? "#7ce8ff"
                    : "#ffe184";
            const skyLift = o.sprite === -7 ? 20 + Math.sin(t * 4) * 5 : 0;
            this.circle(x, y - 28 + bob - skyLift, 16, "#1a2844cc", col, 2.2);
            this.text(
              o.sprite === -7 ? "✧" : o.sprite === -6 ? "★" : o.sprite === -5 ? "❖" : "✦",
              x,
              y - 22 + bob - skyLift,
              18,
              col,
            );
          } else
            this.sprite(
              "items",
              o.sprite === -2
                ? 14
                : o.id === "bed"
                  ? 12
                  : o.id?.startsWith("fish")
                    ? 3
                    : 11,
              x,
              y + bob,
              48,
            );
        } else {
          if (
            o.id === "chest" ||
            o.id?.startsWith("secret") ||
            o.sprite === 8
          ) {
            this.glow(
              x,
              y - 30,
              46 + bob,
              o.id?.startsWith("secret") ? "#cf8dffaa" : "#ffdb4890",
            );
            this.text(
              "✦",
              x + 17,
              y - o.size - bob * 2,
              21,
              o.id?.startsWith("secret") ? "#e8c2ff" : "#fff9a0",
            );
          }
          if (o.gait) {
            const g = o.gait;
            this.sprite(
              "folk",
              o.sprite,
              x,
              y - g.bob - (o.id === "blue" ? (12 + bob) * (1 - g.settle) : 0),
              o.size,
              o.sprite === 0 ? g.face : -g.face,
              g.lean + g.turn * 0.04 + g.rebound * g.face * 0.1 + bob * 0.004,
              (g.stretch + bob * 0.005) * (1 - (o.sprite === 0 ? .016 : .096) * g.settle),
              g,
            );
            residentLantern(this,o,t);
          } else
            this.sprite(
              "folk",
              o.sprite,
              x,
              y + (o.sprite === 8 ? 6 : 0),
              o.size + bob * 0.59,
              1,
              o.sprite === 0 ? bob * 0.007 : 0,
            );
        }
        if (o.trail || o.home || o.id==="spring")
          this.text(o.trail?.label || o.label,x,Math.max(this.y+29,y-o.size+1),sz,"#ffe9ad");
        else if (o.label && (!(o.sky||o.saga)||Math.hypot(p.x-x,p.y-y)>95) && (!(o.sky||o.saga)||o.kind==="main"||o.sky==="port"||o.sky==="shop"||o.sky==="cross"||Math.hypot(p.x-x,p.y-y)<245) && y - o.size - labelLift - this.y > 28)
          this.text(o.label, x, y - o.size - labelLift - 7, sz);
      }
      if (goal && goal.id && goal.id === o.id && (!o.saga||Math.hypot(p.x-x,p.y-y)>95)) {
        const cy = y - o.size - labelLift - (o.label ? 54 : 32) + bob * 1.6;
        this.glow(x, cy, 46, "#fff882c9");
        c.save();
        c.translate(x, cy);
        c.rotate(Math.PI / 4);
        c.fillStyle = "#f8a71a";
        c.strokeStyle = "#fff8c7";
        c.lineWidth = 3;
        c.fillRect(-14, -14, 28, 28);
        c.strokeRect(-14, -14, 28, 28);
        c.restore();
        this.text("!", x, cy + 8, 24, "white");
      }
    }

    // Companions sort by foot position. Their strikes must stay visible over the target.
    if(living)this.field218.front(this,game,t,bladeDt,fx.lite||lowQuality);
    if(huntZone(game))paintHuntFinish(this,game,t);
    if(sunMate)paintSunEcho(c,sunMate,fx.lite||lowQuality);
    if(tideMate)paintTideEcho(c,tideMate,fx.lite||lowQuality);
    const companionFX=game.spirit;
    if(companionFX && s.spirits?.active===companionFX.id && (companionFX.cast||companionFX.brace>0||companionFX.guard>0||companionFX.echoLeft>0))
      spiritEffects(c,companionFX,p,fx.lite||lowQuality);
    for (const b of game.shots) {
      if (b.kind==="return220"){returnLight220(c,b,fx.lite||lowQuality);continue;}
      if (b.kind === "swordwave") {
        if (this.inView(b.x, b.y - 38, 180)) drawSwordWave(this, b);
        continue;
      }
      if (!this.inView(b.x, b.y, 80)) continue;
      if (b.kind === "starsword") {
        if (this.inView(b.x, b.y - 36, 130)) drawStarShot(c, b, t, fx.detail);
        continue;
      }
      const color =
        b.kind === "homing" ? "#c27dff" : b.target ? "#ffb03d" : "#fa245a";
      const angle = b.target
        ? Math.atan2(b.target.y - b.y, b.target.x - b.x)
        : Math.atan2(b.vy, b.vx);
      c.save();
      c.translate(b.x, b.y - 24);
      c.rotate(angle);
      c.fillStyle = color + "c8";
      c.beginPath();
      c.moveTo(-54, 0);
      c.lineTo(0, -8);
      c.lineTo(0, 8);
      c.fill();
      c.restore();
      this.glow(b.x, b.y - 24, 26, color + "dd");
      this.circle(b.x, b.y - 24, 10, color, "white");
      this.circle(b.x, b.y - 24, 4, "#fff8a7");
    }

    drawArms(c,p,weaponLite);
    drawFlow241(c,game.flow241,p.x,p.y,t,weaponLite,true);
    paintDepthWorld(c,game,fx.lite||lowQuality);
    fusionWorld(c,game,fx.lite||lowQuality);
    if(p.buddy?.burst)paintPair(this,assets,game,fx.lite||lowQuality);
    fx.paint(this, assets, bladeDt, game, false, dt);
    game.parade?.overlay(this);

    if (s.festival?.medals[1] && z===0 && climate?.night && climate.weather!=="storm" && !fx.lite)
      lanternSky(c,t,this.x,this.y,this.w,this.h,lowQuality);
    // Ambient fireflies & drifting petals (time-driven, scaled by quality preset, culled to viewport)
    const wet = climate && (climate.weather === "rain" || climate.weather === "storm" || climate.weather === "snow");
    const amb = fx.lite ? 0 : wet ? 6 : this.preset.ambientCount;
    for (let i = 0; i < amb; i++) {
      const x = (37 + i * 211 + t * 14) % W,
        y = z === 0 ? (i * 197 + t * 18) % H : H - ((i * 376.28 + t * 16) % H);
      if (!this.inView(x, y, 24)) continue;
      c.globalAlpha = 0.55 + Math.sin(i + t * 2.2) * 0.35;
      if (climate?.night && !lowQuality) {
        const r = 1.6 + .6*Math.sin(i*2 + t*1.8);
        this.glow(x, y, r*6, z===1 ? "#67efff80" : "#ffea8ea8");
        this.circle(x, y, r, z===1 ? "#c0fff8" : "#fff5ab");
      } else if (z === 0 && !lowQuality && !fx.lite && i % 2 === 0) {
        windPetal(c,x,y,t,i);
      } else if (z === 0 && i % 3 === 0) {
        this.circle(x, y, 3.2, "#ffd9ec", "", 0, 1.8);
      } else {
        if (i % 4 === 0) this.glow(x, y, 11, "#ffea8ea8");
        this.circle(x, y, i % 4 === 0 ? 2.8 : 1.7, "#fffccd");
      }
    }
    c.globalAlpha = 1;
    if(game.flow241?.weapon===1&&!p.follow&&!fx.nightfall.running&&!game.speaking2&&!game.ko){
      const size=clamp(1.08/this.scale,.83,1.35);
      const cy=p.y+40+42*size<this.y+this.h-118/this.scale?p.y+40:p.y-184;
      weaveCue243(c,game.flow241,clamp(p.x,this.x+65*size,this.x+this.w-65*size),cy,true,size);
    }
    // Evolution Ceremony Banner Overlay (screen-space)
    if (fx.evolutionBanner) {
      const eb = fx.evolutionBanner;
      const prog = 1 - eb.timer / eb.max;
      const alpha = Math.min(1, prog * 5, eb.timer * 2.5);
      c.save();
      c.setTransform(this.canvas.width / this.w, 0, 0, this.canvas.height / this.h, 0, 0);
      c.globalAlpha = alpha;
      if (assets.magic_circle) {
        c.save();
        c.translate(this.w * 0.5, this.h * 0.45);
        c.rotate(t * 0.8);
        const ms = Math.min(this.w, this.h) * 0.52;
        c.globalAlpha = alpha * 0.55;
        c.drawImage(assets.magic_circle, -ms * 0.5, -ms * 0.5, ms, ms);
        c.restore();
      } else {
        // Procedural rotating 8-point astral rune magic circle fallback
        c.save();
        c.translate(this.w * 0.5, this.h * 0.45);
        c.rotate(t * 0.65);
        const r = Math.min(this.w, this.h) * 0.22;
        c.globalAlpha = alpha * 0.55;
        c.strokeStyle = "#ffe28a";
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(0, 0, r, 0, tau);
        c.stroke();
        c.strokeStyle = "#c98eff";
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(0, 0, r * 0.78, 0, tau);
        c.stroke();
        for (let k = 0; k < 2; k++) {
          c.save();
          c.rotate((k * Math.PI) / 4);
          c.strokeStyle = k ? "#ffe494" : "#c796ff";
          c.strokeRect(-r * 0.68, -r * 0.68, r * 1.36, r * 1.36);
          c.restore();
        }
        c.restore();
      }
      c.fillStyle = "rgba(18, 12, 46, 0.72)";
      c.fillRect(0, this.h * 0.38, this.w, 92);
      this.text("✦ 龙魂进化 · 血脉觉醒 ✦", this.w * 0.5, this.h * 0.38 + 34, 18, "#ffe596");
      this.text(eb.title, this.w * 0.5, this.h * 0.38 + 68, 28, "#ffffff");
      c.restore();
    }
    paintDanger219(c,game,fx.lite||lowQuality);
    fx.overlay(this, assets);
    const phase = cutInPhase(p, lowQuality, fx.lite, fx.nightfall.running);
    this.inExecution = phase > 0 && !!assets.moonrise;
    if(game.fusion218)showUnion(c,assets,game.fusion218,this.canvas.width,this.canvas.height,false,fx.lite||lowQuality);
    else if (this.inExecution) drawCutIn(c, assets.moonrise, this.canvas.width, this.canvas.height, phase, p.face, this.dpr);
  }
}

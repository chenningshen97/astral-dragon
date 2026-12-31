import {academy244,record244} from "./academy244.js";
import {book241,hud241} from "./flowHud241.js";
import {choose241} from "./flowData241.js";
import {relicPanel250,relicAction250,paintRelicSample250} from "./relicPanel250.js";
import {dojo241} from "./dojo241.js";
import {starAction220} from "./stars220.js";
import {sunZone,sunLabel,sunPanel,sunAction} from "./sunBoss220.js";
import {bakeSun} from "./sunBoss220Art.js";
import {startSun,retreatSun} from "./duel2.js";
import {guide219,detail219,awaken219} from "./depth219.js";
import {beginFusion,UNIONS} from "./pact218.js";
import {SpiritPanel} from "./spiritPanel217.js";
import {FOUR} from "./spirits217.js";
import {castSpirit} from "./spiritAI217.js";
import {setInlay} from "./forge217.js";
import {forgePanel217,paintStudio217,animateStudio217,leaveForge217,demo217,compareTip217} from "./forgePanel217.js";
import {mirrorZone,mirrorReady,mirrorPanel} from "./mirror217.js";
import {ancientReady} from "./ancient218.js";
import {tideZone,tideLabel,tidePanel,tideAction} from "./tideBoss219.js";
import {bakeTide} from "./tideBossArt219.js";
import {startTide,retreatTide} from "./duel2.js";
import {huntZone,huntHUD,huntLabel,huntPanel,aimHunt,scaleTreat} from "./eclipse218.js";
import {bakeHunt} from "./eclipseArt218.js";
import {startHunt,retreatHunt} from "./duel2.js";
import {startGlass} from "./duel2.js";
import {bakeGlass} from "./mirror217Art.js";
import {setMirrorLook} from "./wardrobe.js";
import {desktopHud} from "./desktop217.js";
import {Overland211} from "./overland211.js";
import {ports} from "./roads211.js";
import {River21} from "./hanabi21.js";
import {chronicle} from "./album21.js";
let river=null;
import {cloudEvent,cloudAction,cloudKey,storyHUD,reflectKeys,label as keyLabel} from "./cloud2.js";

import { hasShower, wildPanel } from "./wild.js";

import { Parade } from "./parade.js";
import { NianPage } from "./nianPage.js";
import { finishNian, bond } from "./nian.js";
import { followCub } from "./nianArt.js";
import { SpringView } from "./springView.js";
import { FestivalView, festivalHtml } from "./festivalView.js";
import {Onsen} from "./onsen.js";
import {handleTrip,journeyHud,roadPanel} from "./shanhai.js";
import {remember, canWarp, countRegion} from "./travel.js";
import { PhotoStudio, photoHtml } from "./photo.js";
import { Estate, estateHtml } from "./estate.js";
import { weatherAt } from "./weather.js";
import { echoPanel } from "./encounters.js";
import { fish, pier, hues, motion, fullNet } from "./fishing.js";
import { BOUNTY_DEFS, findBountyDef, isBountyClaimed, canRefreshBounties } from "./bounty.js";
import { lessons, lessonProgress, lessonHint, awardLesson } from "./trials.js";
import { ranks, STYLE_DECAY_SECONDS, formatRatingFeed } from "./resonance.js";
import { arts, artIds } from "./combat.js";
import { Game, ARENA_MODES, ARENA_MODE_IDS } from "./engine.js";
import {
  fresh,
  tales,
  taleKeys,
  activeTale,
  postGameSide,
  gain,
  stats,
  changeBuild,
  reelFish,
  key,
  preserveOriginal,
  needsMigration,
  parseSave,
  zones,
  names,
  chapters,
  chapter,
  objectives,
  petNames,
  scenes,
  cardNames,
  bonds,
} from "./story.js";
import {
  GEAR_SLOTS,
  SLOT_MAP,
  AFFIX_META,
  AFFIX_KEYS,
  styles,
  weaponStyle,
  RARITIES,
  SETS,
  BAG_LIMIT,
  ensureGear,
  findGear,
  isEquipped,
  equipItem,
  unequipSlot,
  toggleLock,
  enhanceItem,
  enhanceCost,
  refineItem,
  refineCost,
  canSalvage,
  salvageValue,
  salvageItem,
  listSalvageableByRarity,
  salvageBatch,
  salvageByRarity,
  saveLoadout,
  applyLoadout,
  claimMailboxItem,
  compareItem,
  itemEffectiveStats,
  itemBaseStatDetails,
  itemAffixDetails,
  itemScore,
  filterGear,
  gearModelSvg,
  emptySlotSvg,
  gearBonuses,
} from "./gear.js";
import {
  loadSettings,
  saveSettings,
  defaultSettings,
  FPS_MODES,
  FPS_LABELS,
  QUALITY_ORDER,
  QUALITY_PRESETS,
} from "./settings.js";
import { DIFFICULTY_IDS, WORLD_DIFFICULTIES, getDifficultyPreset } from "./difficulty.js";
import { FramePacer, FIXED_DT } from "./perf.js";
import {
  weaponKeys241 as combatKeys,
  installLongPressGuard,
  MultiTouchController,
} from "./input.js";
import { explorationDefs, HOME_PORTALS } from "./world.js";
import { WingGallery, wingHtml } from "./wingGallery.js";
import { Showcase, reelHtml } from "./showcase.js";
import {intent,slots,recoveryKey,place,duration} from "./slots230.js";
import {makePad} from "./pad230.js";
import {collect,badges} from "./journey230.js";
import {journal230} from "./journal230.js";
import {masteryPanel,masteryAction} from "./mastery230.js";
import {paintMastery} from "./masteryDraw230.js";
import {Prologue} from "./prologue230.js";
import { View, assets, maps, preload } from "./view.js";
import {
  sound,
  awaken,
  suspendAudio,
  fxAudio,
  music,
  mute,
  setMasterVolume,
  setMusicVolume,
  setSfxVolume,
  setListenerPosition,
} from "./audio.js";
import { LumiRig } from "./rig.js";
import {
  renderHeroHub,
  renderCompanionHub,
  renderAwakeningJournal,
  renderAwakeningPuzzle,
  renderAwakeningChoice,
  stagePortraitSrc,
  stageAvatarSrc,
} from "./ui150.js";
import { WEAPONS } from "./arsenal.js";
import { checkEvolutionStatus, dragonAbilities } from "./dragon.js";
import { isComboUnlocked, isCompanionUnlocked, COMPANION_PROFILES } from "./companions.js";
import { AWAKENING_NODES, AWAKENING_SIDES, currentAwakeningNode, isAwakeningUnlocked } from "./awakening.js";

const $ = (s) => document.querySelector(s),
  el = (id) => $("#" + id);
const popup = el("popup"),
  view = new View(el("scene")),
  scene = view.vfx.nightfall;

let spiritRoom=null,spiritRoad=null;
let active = "",
  dialog,
  next,
  timer,
  game,
  s,
  ready = false,
  slot = 1,
  snapshot = null,
  outdated = false,
  unavailable = false,
  selectedGearId = null;
// In-panel feedback strip: replaces the fixed #toast while a modal is open so
// notifications can never cover tabs, five-stage rails or action buttons.
let modalNoteText = "",
  modalNoteUntil = 0,
  modalNoteTimer = 0;
// Re-rendering the same panel (talent select, gear filter, appearance switch…) keeps
// the user's scroll position instead of jumping back to the top.
let resetDialogScroll = false;

const selectedSalvageIds = new Set();
const defaultGearFilter = () => ({
  slot: "all",
  rarity: "all",
  affix: "all",
  set: "all",
  onlySalvageable: false,
  sort: "rarity",
});
let gearFilter = defaultGearFilter();
let gearTipEl = null;
let gearTipId = null;
const uiState = {
  heroTab: "overview",
  talentTreeTab: "sword",
  selectedTalent: "sw_mastery",
  petTab: 0,
  pokeLine: "",
  pokeAppearance: 0,
};
const previewRig = new LumiRig();

// Curated showcase interaction dialogue: gesture-specific lines, current-appearance
// lines and a shared pool. Clicking Lumi triggers a random rig gesture + matching line.
const POKE_LINES = [
  "露弥轻轻晃了晃龙翼，细碎星光洒满肩头~",
  "「角上的小铃铛，今天也为你响得很开心哦！」",
  "露弥歪了歪头，紫眸里倒映着星辰微光。",
  "「下次飞上云端的时候，要一起看铃兰小镇的屋顶吗？」",
  "露弥把玩着掌心浮现的一缕星辉，露出温柔的笑容。",
];
const POKE_GESTURE_LINES = {
  fixHair: [
    "露弥抬手理了理被风吹乱的银发，发梢的星光轻轻晃动。",
    "「龙角上的铃铛要好好系紧才行呢。」",
  ],
  flapWings: [
    "龙翼轻振，星屑像细雪一样落在肩头。",
    "「翅膀今天也很有精神哦，要不要一起飞一圈？」",
  ],
  playStarlight: [
    "露弥把一簇星辉拢在掌心，看它像小萤火般明明灭灭。",
    "「看，今天的星光特别听话呢。」",
  ],
  lookPet: [
    "露弥侧过头，朝身旁的伙伴弯起眼睛。",
    "「有你在身边，守夜也不会觉得孤单啦。」",
  ],
  yawn: [
    "露弥掩唇打了个小哈欠，眼角泛起一点困倦的星光。",
    "「呼啊……昨晚守钟守得太晚啦。」",
  ],
  lookAround: [
    "露弥好奇地张望四周，龙尾在身后轻轻晃动。",
    "「小镇今天也很热闹呢，铃兰花开得正好。」",
  ],
  blink: [
    "露弥眨了眨眼，紫眸里掠过一抹清亮的星芒。",
    "「诶？我脸上沾了什么吗？」",
  ],
};
const POKE_APPEARANCE_LINES = {
  1: [
    "「刚睡醒的龙角还有点软乎乎的……请多指教！」",
    "幼龙形态的露弥抱着尾巴，把铃铛摇得叮当作响。",
  ],
  2: [
    "星辉在角尖亮起，露弥惊喜地摸了摸新生的星光。",
    "「感觉身体里多了一颗小小的星星，在和我一起呼吸。」",
  ],
  3: [
    "月华顺着羽翼流淌，露弥轻盈地踮起脚尖转了个圈。",
    "「月光落在翅膀上的感觉……凉凉的，很舒服。」",
  ],
  4: [
    "星环在身后缓缓旋转，露弥认真整理着星穹战甲的肩饰。",
    "「星穹的声音，我正在慢慢听懂。」",
  ],
  5: [
    "银河翼辉铺展开来，露弥的紫眸里仿佛倒映着整片永夜。",
    "「千年的星钟，终于等到和你一起迎接黎明。」",
  ],
};
const GESTURE_LABELS = {
  fixHair: "整理发丝",
  flapWings: "轻振龙翼",
  playStarlight: "戏玩星辉",
  lookPet: "看向伙伴",
  yawn: "小小哈欠",
  lookAround: "好奇张望",
  blink: "轻眨双眼",
};

function pickPokeLine(gesture, appearance, petIdx, hasPet = false) {
  const appId = Math.max(1, Math.min(5, Number(appearance) || 1));
  const gKey = gesture === "lookPet" && !hasPet ? "lookAround" : gesture;
  const gestureLines = POKE_GESTURE_LINES[gKey] || [];
  const appearanceLines = POKE_APPEARANCE_LINES[appId] || [];
  const petName = petNames?.[petIdx] || "伙伴";
  const petLines =
    gesture === "lookPet" && hasPet
      ? [
          `露弥侧过头，朝${petName}弯起眼睛。`,
          `「${petName}，今天也要一起守夜哦。」`,
        ]
      : [];
  // Keep the dialogue coherent with the action: mostly gesture-specific lines,
  // then current-appearance lines, with the shared pool as a light garnish.
  const roll = Math.random();
  let pool;
  if (petLines.length && roll < 0.45) pool = petLines;
  else if (roll < 0.55) pool = gestureLines.concat(petLines);
  else if (roll < 0.85) pool = appearanceLines;
  else pool = POKE_LINES;
  const prev = uiState.pokeLine;
  const choices = pool.filter((l) => l !== prev);
  const list = choices.length ? choices : pool;
  return list[Math.floor(Math.random() * list.length)];
}

// ---------------------------------------------------------------------------
// Hero showcase canvas: HiDPI backing store + atlas-driven Lumi preview.
// Backing store = CSS size × min(devicePixelRatio, 2.5); all drawing uses CSS px.
// ---------------------------------------------------------------------------
const HERO_CELL = 128;
let reel = null;
let reelFromHero = false;
let hearth = null;
let roam = null;
let spring=null, festivalGame=null, nianOutcome=null;
function nianPage(screen="hub",result=null){
  show("spring",'<section id="lunar" role="dialog" aria-label="春雷惊岁"></section>');
  spring=new NianPage(el("lunar"),s,assets,settings.reducedFx,save,nianAction,screen,result);
}
function nianAction(verb,hard=false){
  close();
  if(verb==="resume")return;
  if(verb==="fair")return act("spring");
  if(verb==="parade"){
    if(!game.parade){
      if(s.zone!==0)game.change(0);
      game.parade=new Parade(game,r=>{
        const xp=bond(s.nian,10+r.count);
        if(xp)note("巡游圆满　·　小年兽亲密度 +"+xp);
        save();
      });
    }
    return;
  }
  if(verb==="battle"){
    if(festivalGame||game.arena||inChallenge())return;
    game.parade?.cancel();
    save();
    festivalGame=game;
    game.stop();
    // Keep s bound to the original slot. Periodic and pagehide saves can
    // never capture the challenge's HP, consumables, spawn or temporary buffs.
    game=new Game(JSON.parse(JSON.stringify(s)),events,{difficulty:settings.difficulty});
    game.setAttackBufferMs(settings.attackBufferMs);
    game.startNian(hard);
    document.body.classList.add("vs-nian");
    view.reset();hud(true);
    fxAudio("nianFuse");
  } else if(verb==="retire")returnFromNian();
}
function returnFromNian(){
  if(!festivalGame)return;
  game=festivalGame;
  festivalGame=null;
  const r=nianOutcome;
  nianOutcome=null;
  scene.stop();
  view.reset();
  document.body.classList.remove("vs-nian");
  resetInput();hud(true);
  if(r?.won)fxAudio("evolve");
  nianPage(r?"result":"hub",r);
}
function pauseNian(){
  if(festivalGame&&!active&&!nianOutcome)nianPage("pause",game.nian);
}
let festival = null, festivalReturn = null;
let bath = null;
let studio = null;
let returnTab = "";
const homeLinks = new Map(["park","glass","pier","springhouse","yard","pasture","home","farm","study","pantry","bedroom","orchard","echoes","tank","flowers","wild","mail","closet"].map(id=>["#"+id,id==="home"?"room":id]));
const previewPose = {
  drawn: 0,
  vx: 0,
  vy: 0,
  face: 1,
  dir: { x: 0, y: 1 },
  gait: {
    speed: 0,
    phase: 0,
    amplitude: 0,
    bob: 0,
    stretch: 1,
    rebound: 0,
    turn: 0,
  },
  idleSec: 0,
};
const heroAtlas = { lumi: null, combat: null };
const heroDrawOpts = {
  player: previewPose,
  atlas: heroAtlas,
  face: 1,
  scale: 1,
  appearance: 1,
  weaponStyle: null,
  // Stage 3-5 generated wing-light aura (art/lumi_aura_stage3/4/5.webp); 1-2 keep
  // the procedural backdrop in rig.js. Set per-frame in drawHeroStage().
  stageAura: null,
  drawShadow: true,
  preview: true,
};
const heroStage = {
  canvas: null,
  ctx: null,
  cssW: 0,
  cssH: 0,
  dpr: 1,
  dirty: true,
  pokeTimer: 0,
  ro:
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => {
          heroStage.dirty = true;
        })
      : null,
};

function invalidateHeroStage() {
  heroStage.dirty = true;
}

function attachHeroStage(canvas) {
  if (heroStage.canvas === canvas && heroStage.ctx) return;
  if (heroStage.ro && heroStage.canvas) heroStage.ro.unobserve(heroStage.canvas);
  heroStage.canvas = canvas;
  heroStage.ctx = canvas.getContext("2d", { alpha: true });
  heroStage.dirty = true;
  if (heroStage.ro) heroStage.ro.observe(canvas);
}

function fitHeroStage() {
  const canvas = heroStage.canvas;
  if (!canvas || !canvas.isConnected) return;
  const rect = canvas.getBoundingClientRect();
  const cssW = Math.max(1, rect.width);
  const cssH = Math.max(1, rect.height);
  const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
  const bw = Math.max(1, Math.round(cssW * dpr));
  const bh = Math.max(1, Math.round(cssH * dpr));
  if (canvas.width !== bw) canvas.width = bw;
  if (canvas.height !== bh) canvas.height = bh;
  heroStage.cssW = cssW;
  heroStage.cssH = cssH;
  heroStage.dpr = dpr;
  heroStage.dirty = false;
}

function drawHeroStage(dt) {
  if (!s) return;
  const canvas = el("hero-stage");
  if (!canvas) return;
  if (heroStage.canvas !== canvas || !heroStage.ctx) attachHeroStage(canvas);
  const liveDpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
  if (
    heroStage.dirty ||
    !heroStage.cssW ||
    !heroStage.cssH ||
    heroStage.dpr !== liveDpr
  )
    fitHeroStage();
  const ctx = heroStage.ctx;
  const { cssW, cssH, dpr } = heroStage;
  if (!ctx || cssW < 8 || cssH < 8) return;

  const appearance = Math.max(1, Math.min(5, Number(s.dragon?.appearance) || 1));
  const hasPet = isCompanionUnlocked(s, s.pet ?? 0);
  const petSide = hasPet ? (s.pet === 1 ? 1 : -1) : -1;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);
  previewRig.update(previewPose, dt, appearance, hasPet, petSide);

  // Base atlas cell is 128 world units. Every appearance uses the same fit and
  // baseline so switching forms never makes the character jump in size. The stage-5
  // galaxy aura + halo spans ~100.5 world units per side and ~145 upward incl. hover;
  // the shared envelope keeps all 1-5 grades inside the canvas at every aspect ratio
  // (pixel-bbox verified at 360×800, 390×844, 844×390 and 1920×1080).
  const cell = Math.min(cssW * 0.54, cssH * 0.68);
  const scale = Math.max(0.2, cell / HERO_CELL);
  if (heroAtlas.lumi !== assets.lumi) heroAtlas.lumi = assets.lumi;
  if (heroAtlas.combat !== assets.combat) heroAtlas.combat = assets.combat;
  heroDrawOpts.lite = settings.reducedFx || settings.quality === "low";
  heroDrawOpts.outfit = s.life?.outfit;
  heroDrawOpts.scale = scale;
  heroDrawOpts.appearance = appearance;
  heroDrawOpts.weaponStyle = game?.activeWeaponStyle?.() || null;
  // 3-5 阶展示画布改用生成翼光图（1-2 阶为 null，保持 rig.js 程序化月轮/星环）。
  heroDrawOpts.stageAura = assets["lumi_aura_stage" + appearance] || null;
  previewRig.draw(ctx, cssW * 0.5, cssH * 0.89, heroDrawOpts);
}

import {apply242} from "./tempo242.js";
let settings = loadSettings();
const pacer = new FramePacer(settings.fpsMode, settings.quality);
let storyGame = null;
let keys = {};

installLongPressGuard(document);

function applySettingsToRuntime(persist = true) {
  if (persist) settings = saveSettings(settings);
  apply242(settings);
  pacer.configure(settings.fpsMode, settings.quality);
  view.vfx.showHits=settings.showHits;
  view.applyQuality(settings.quality, settings.reducedFx, settings.shake);
  setMasterVolume(settings.masterVolume);
  setMusicVolume(settings.musicVolume);
  setSfxVolume(settings.sfxVolume);
  el("nightfall").volume = settings.masterVolume * settings.sfxVolume;
  document.documentElement.style.setProperty(
    "--btn-scale",
    String(settings.btnSize),
  );
  document.body.classList.toggle("reduced", settings.reducedFx);
  el("fps-badge").hidden = !settings.showFps;
  el("perf-panel").hidden = !settings.showPerf;
  game?.setAttackBufferMs?.(settings.attackBufferMs);
  game?.setDifficulty?.(settings.difficulty, true);
  inputCtrl.refreshLayoutCache();
}

const text = (id, str) => {
  const e = el(id);
  if (e && e.textContent !== String(str)) e.textContent = str;
};
// Save imports may contain arbitrary equipment or loadout names.
const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const icon = (i) => `<i data-i="${i}"></i>`;
const folk = (i) =>
  `<i class="folk" style="background-position:${(i % 3) * 50}% ${Math.floor(i / 3) * 50}%"></i>`;
const btn = (id, label, main = false, disabled = false, extra = "") =>
  `<button class="btn ${main ? "primary" : ""} ${extra}" data-action="${escapeHtml(id)}" ${disabled ? "disabled" : ""}>${label}</button>`;
const row = (i, label, sub = "", action = "") =>
  `<div class="row">${typeof i === "number" ? icon(i) : i}<div><b>${label}</b><small>${sub}</small></div>${action}</div>`;

function paintIcons() {
  for (const e of document.querySelectorAll("[data-i]")) {
    const i = +e.dataset.i;
    e.style.backgroundPosition = `${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / 3}%`;
  }
  for (const img of document.querySelectorAll("img")) {
    img.setAttribute("draggable", "false");
  }
}

function mountModalNote() {
  if (!modalNoteText || performance.now() > modalNoteUntil) return;
  if (active === "cottage" && hearth) return hearth.say(modalNoteText);
  const dlg = popup.querySelector(".dialog, .travelBook, .mountCard");
  if (!dlg) return;
  let node = dlg.querySelector(".dialog-note");
  if (!node) {
    node = document.createElement("div");
    node.className = "dialog-note";
    node.setAttribute("role", "status");
    const header = dlg.querySelector("header");
    if (header) header.after(node);
    else dlg.prepend(node);
  }
  if (node.textContent !== modalNoteText) node.textContent = modalNoteText;
}

function showModalNote(msg) {
  modalNoteText = String(msg ?? "");
  modalNoteUntil = performance.now() + 2300;
  clearTimeout(modalNoteTimer);
  modalNoteTimer = setTimeout(() => {
    modalNoteText = "";
    popup.querySelector(".dialog-note")?.remove();
  }, 2300);
  mountModalNote();
}

function clearModalNote() {
  modalNoteText = "";
  modalNoteUntil = 0;
  clearTimeout(modalNoteTimer);
  popup.querySelector(".dialog-note")?.remove();
}

function note(msg) {
  clearTimeout(timer);
  text("toast", msg);
  el("toast").hidden = false;
  timer = setTimeout(() => (el("toast").hidden = true), 2300);
  if (active && !popup.hidden) showModalNote(msg);
}

function read(i) {
  try {
    return localStorage.getItem(key(i));
  } catch {
    unavailable = true;
    return null;
  }
}

let prologue=null,writingFailed=false;
const pollPad=makePad(),backPad=()=>act("close");
function save(silent=false) {
  if (!s || outdated) return;
  try {
    if(intent.guest)return;
    if (unavailable) throw Error();
    const current=read(slot);
    if(unavailable)throw Error();
    if (current !== snapshot) {
      outdated = true;
      note("此存档已在另一窗口更新，已暂停写入");
      return;
    }
    if(game?.s===s&&!game.arena&&game.flow241)
      for(let i=0;i<6;i++)record244(s,i,game.flow241.extreme.stats[i]);
    remember(s);
    chronicle(s);
    const medal=collect(s);
    s.journey230.savedAt=Date.now();
    const val = JSON.stringify(s);
    localStorage.setItem(key(slot), val);
    snapshot = val;writingFailed=false;
    if(!silent&&medal>=0)note("✦ 成就达成　"+badges[medal].name);
  } catch {
    writingFailed=true;
    note("浏览器无法保存，请在设置里导出进度");
  }
}

function start(i,replace,expected=undefined) {
  const raw=intent.guest?null:read(i);
  if((expected!==undefined&&expected!==raw)||(replace&&raw!==null)){
    note("存档已变化，未覆盖。请重新选择");return false;
  }
  let state;
  try {
    if (replace) {
      state = replace;
    } else if (raw!==null) {
      // Save recoverable pre-migration backup before upgrading an older save.
      if (needsMigration(raw)) {
        try {
          preserveOriginal(localStorage, i, raw);
        } catch {
          note("空间不足，未能备份，已保留原档");
          return false;
        }
      }
      state = parseSave(raw);
      if(!needsMigration(raw))try{localStorage.setItem(recoveryKey(i),raw);}catch{
        note("空间不足，未能保留上次进入前的副本");
      }
    } else {
      state = fresh();
      if(intent.route==="new"||intent.guest)state.journey230.intro=0;
    }
  } catch {
    note("存档无法读取，已保留原始数据，请切换存档位");
    return false;
  }
  document.body.classList.remove("hudHidden217");
  slot = i;
  s = state;
  setMirrorLook(assets,s);
  snapshot = raw;
  outdated = false;
  expanded230=false;
  selectedGearId = null;
  selectedSalvageIds.clear();
  gearFilter = defaultGearFilter();
  hideGearTip();
  game = new Game(s, events, { difficulty: settings.difficulty });
  save(true);
  if(!intent.guest&&!writingFailed&&!outdated){
    try{localStorage.setItem("bellvale.current",String(slot));}catch{}
  }
  if (!s.hp) {
    game.ko = true;
    panel("ko");
  }
  return true;
}

let nextBuzz = 0;
function contactHaptics(cue, enemy) {
  if (!settings.haptics || settings.reducedFx || !navigator.vibrate) return;
  const meta = cue === "hit" && enemy.hitMeta;
  if (cue !== "parry" && !(meta && !meta.blocked &&
    (meta.finisher || meta.counter || meta.chargeTier >= 2))) return;
  const now = performance.now();
  if (now < nextBuzz) return;
  nextBuzz = now + 145;
  try { navigator.vibrate(cue === "parry" ? 18 : 26); } catch {}
}

let hintQueue = [];
let hintTimer = 0;
function showNextHint() {
  const box = el("hint-banner");
  if (!box) return;
  if (!hintQueue.length) {
    box.hidden = true;
    return;
  }
  const msg = hintQueue.shift();
  box.textContent = "✦ " + msg;
  box.hidden = false;
  if (!settings.reducedFx) {
    box.classList.remove("hint-in");
    void box.offsetWidth;
    box.classList.add("hint-in");
  }
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => {
    if (hintQueue.length) showNextHint();
    else box.hidden = true;
  }, 3800);
}
function queueHint(msg) {
  if (!msg) return;
  const box = el("hint-banner");
  if (!box) return;
  if (box.hidden) {
    hintQueue.push(msg);
    showNextHint();
  } else {
    if (!hintQueue.includes(msg)) hintQueue.push(msg);
  }
}

let bossRollState = null;
function startBossRoll() {
  const nodes = Array.from(popup.querySelectorAll("[data-roll]"));
  if (!nodes.length) {
    bossRollState = null;
    return;
  }
  if (settings.reducedFx) {
    for (const n of nodes) n.textContent = n.dataset.final || n.dataset.roll;
    bossRollState = null;
    return;
  }
  bossRollState = {
    start: performance.now(),
    dur: 680,
    nodes: nodes.map((n) => ({
      el: n,
      target: Number(n.dataset.roll) || 0,
      decimals: Number(n.dataset.decimals) || 0,
      suffix: n.dataset.suffix || "",
      final: n.dataset.final || n.dataset.roll,
    })),
  };
}
function skipBossRoll() {
  if (!bossRollState) return;
  for (const item of bossRollState.nodes) item.el.textContent = item.final;
  bossRollState = null;
}
function updateBossRoll(now) {
  if (!bossRollState) return;
  const t = Math.min(1, (now - bossRollState.start) / bossRollState.dur);
  const eased = 1 - (1 - t) ** 3;
  for (const item of bossRollState.nodes) {
    if (t >= 1) {
      item.el.textContent = item.final;
    } else {
      const val = item.target * eased;
      item.el.textContent =
        (item.decimals > 0 ? val.toFixed(item.decimals) : Math.round(val).toString()) +
        item.suffix;
    }
  }
  if (t >= 1) bossRollState = null;
}

function renderBossSummaryHtml(rep) {
  const grade = rep.bestRank >= 0 && ranks[rep.bestRank] ? ranks[rep.bestRank] : null;
  const gradeTxt = grade ? `${grade[0]} · ${grade[1]}` : "未定级";
  const durStr = rep.duration.toFixed(1) + "s";
  const rewardsHtml = (rep.rewards || []).length
    ? rep.rewards.map((r) => `<span class="boss-reward-chip">${r}</span>`).join("")
    : `<span class="boss-reward-chip">战斗记录已保存</span>`;
  return (
    `<div class="boss-card" data-action="skipRoll" title="点击跳过数字滚动动画">` +
      `<div class="boss-card-hero">` +
        `<img class="boss-card-art" src="${rep.art || "art/lumi_dragon.webp"}" alt="" draggable="false" />` +
        `<div class="boss-card-head">` +
          `<span class="boss-card-eyebrow">✦ 首领讨伐战绩 ✦</span>` +
          `<h3>${rep.name}</h3>` +
          (rep.noHit
            ? `<span class="nohit-badge">✦ 无伤征服</span>`
            : `<span class="boss-card-rank">最高风格评级　<b>${gradeTxt}</b></span>`) +
        `</div>` +
      `</div>` +
      (rep.noHit
        ? `<div class="boss-card-subrank">最高风格评级　<b>${gradeTxt}</b></div>`
        : "") +
      `<div class="boss-stat-grid">` +
        `<div class="boss-stat"><small>战斗耗时</small><b data-roll="${rep.duration}" data-decimals="1" data-suffix="s" data-final="${durStr}">${durStr}</b></div>` +
        `<div class="boss-stat"><small>实际伤害</small><b data-roll="${Math.round(rep.damage)}" data-final="${Math.round(rep.damage)}">${Math.round(rep.damage)}</b></div>` +
        `<div class="boss-stat"><small>最高连击</small><b data-roll="${rep.maxCombo}" data-final="${rep.maxCombo}">${rep.maxCombo}</b></div>` +
        `<div class="boss-stat"><small>完美闪避</small><b data-roll="${rep.perfectDodges}" data-final="${rep.perfectDodges}">${rep.perfectDodges}</b></div>` +
        `<div class="boss-stat"><small>星反次数</small><b data-roll="${rep.parries}" data-final="${rep.parries}">${rep.parries}</b></div>` +
        `<div class="boss-stat"><small>破韧次数</small><b data-roll="${rep.breaks}" data-final="${rep.breaks}">${rep.breaks}</b></div>` +
        `<div class="boss-stat"><small>处决次数</small><b data-roll="${rep.executions}" data-final="${rep.executions}">${rep.executions}</b></div>` +
        `<div class="boss-stat"><small>受到攻击</small><b data-roll="${rep.hitsTaken}" data-final="${rep.hitsTaken}">${rep.hitsTaken}</b></div>` +
      `</div>` +
      `<div class="boss-rewards"><small>本次实际奖励</small><div class="boss-reward-list">${rewardsHtml}</div></div>` +
      `<p class="boss-card-tip">点击成绩卡可立即跳过数值滚动</p>` +
    `</div>`
  );
}

function cloudEnv(){return {g:game,show,close,note,save,panel,assets,btn,active};}
let sunResult=null,tideResult=null,huntResult=null;
function events(event, ...args) {
  if(event==="flow241"){fxAudio(...args);return;}
  if(event==="sun220"){
    view.reset();hud(true);sunResult=args[0];
    return show("sunPage",sunPanel(s,sunResult));
  }
  if(event==="panel"&&args[0]==="ko"&&sunZone(game))return retreatSun(game);
  if(event==="tide219"){
    view.reset();hud(true);tideResult=args[0];
    return show("tidePage",tidePanel(s,tideResult));
  }
  if(event==="panel"&&args[0]==="ko"&&tideZone(game))return retreatTide(game);
  if(event==="eclipse218"){
    view.reset();hud(true);huntResult=args[0];
    return show("eclipsePage",huntPanel(s,huntResult));
  }
  if(event==="panel"&&args[0]==="ko"&&huntZone(game))return retreatHunt(game);
  if(event==="tidegate")return openRoad(ports.coast,"bay219");
  if(event==="depth219"){fxAudio(args[0]);return;}
  if(event==="duet218"){fxAudio("union218",args[0],args[1]);return;}
  if(event==="mirror217"){view.reset();hud(true);return show("seventh",mirrorPanel(s,3));}
  if(event==="sky2")return cloudEvent(cloudEnv(),"site",args[0]);
  if(event==="duel2"&&args[0]==="win")return cloudEvent(cloudEnv(),"win",args[1]);
  if(event==="nianEnd" && festivalGame && !nianOutcome){
    nianOutcome=args[0];
    nianOutcome.award=finishNian(s,nianOutcome);
    nianOutcome.wait=nianOutcome.won?.68:.34;
    if(nianOutcome.won)save();
    return;
  }
  if(festivalGame && event!=="fx" && event!=="zone" && event!=="note")return;
  if(event==="journey"){
    if(args[0]==="onsen")return act("onsen");
    return show("journey",roadPanel(game,args[0],args[1]));
  }
  if (event === "note") note(...args);
  if (event === "hint") queueHint(args[1]);
  if (event === "fx") {
    view.fx(...args);
    if (args[0] === "hit" || args[0] === "parry") contactHaptics(args[0], args[1]);
    // The film carries its own sword and impact track. Keep synthesized
    // cues for the illustrated fallback and for muted-only browsers.
    const voiced =
      scene.film.audible && (args[0] === "oath" || args[0] === "nova");
    if (game?.p) setListenerPosition(game.p.x, game.p.y);
    if (!voiced) {
      if (args[0] === "oath" && scene.running) fxAudio("invoke");
      else fxAudio(...args);
    }
    if (args[0] === "wave" && args[2] > 1)
      note(
        "第 " + args[2] + " 波 · " + (args[2] === 3 ? "噬音星龙" : "幽夜骑士"),
      );
    if (args[0] === "oath" || (args[0] === "pop" && args[1].type === 3))
      el("toast").hidden = true;
    if (args[0] === "parry") {
      const id = args[1].weaponId;
      const reward = id === "bell" ? "铃舞 · 闪避就绪" : id === "flame" ? "快速蓄力 3 秒"
        : id === "night" ? "星剑补充" : "寒霜叠加";
      note("星反 · 龙息 +24 · " + reward);
    }
    if (args[0] === "perfect") note("完美闪避 · 瞬身双倍反击");
    if (args[0] === "rupture" && (args[1]?.type === 3 || args[1]?.type === 8)) {
      const rBar = $("#king .resolve-bar");
      if (rBar) {
        rBar.classList.remove("shattered");
        if (!settings.reducedFx) {
          void rBar.offsetWidth;
          rBar.classList.add("shattered");
        }
      }
    }
    if (!settings.reducedFx && args[0] === "hit" && args[1].source !== "pet")
      el("style-hits").animate?.([{ scale: "1.12" }, { scale: "1" }], {
        duration: 142,
      });
  }
  if (event === "zone") {
    game?.parade?.cancel();
    view.reset();
    el("toast").hidden = true;
    if (ready && args[0] === 1 && s.stage === 4)
      note("长按剑五连斩 · 挑空后再按追击");
  }
  if (event === "talk") talk(...args);
  if (event === "panel") {
    if (args[0] === "score" && awardLesson(s, game.arena)) save();
    if (args[0] === "score" && game.arena.won && !game.arena.claimed && game.arena.mode === "waves") {
      game.arena.claimed = true;
      gain(s, 24, 32);
      s.ore += 1;
      save();
    }
    panel(...args);
  }
  if (event === "save") save();
}

function resetInput() {
  roam?.blur();
  if(river)river.keys={};
  spring?.blur();
  festival?.blur();
  hearth?.stop();
  if (game) {
    game.buf = 0;
    game.p.queuedArt = null;
    game.command("chargeCancel");
    if(game.flow241?.cast?.holding)game.flow241.cancel(true);
  }
  keys = {};
  inputCtrl.resetAll();
}

function show(page, html) {
  if(active==="forge217")leaveForge217();
  if(page!=="roads211")roam=null;
  if (spring) { spring.destroy(); spring=null; }
  if (page !== "moonrise") reel = null;
  if (page !== "photo" && studio) { studio.dispose(); studio=null; }
  if (page !== "cottage") hearth = null;
  if (page !== "festival") festival=festivalReturn=null;
  hideGearTip();
  resetInput();
  const prevDlg = popup.querySelector(".dialog");
  const keepTop =
    !resetDialogScroll && active === page && prevDlg ? prevDlg.scrollTop : 0;
  resetDialogScroll = false;
  active = page;
  if(game)game.speaking2=page==="scene2";
  scene.film.pause();
  document.body.classList.add("modal");
  popup.hidden = false;
  popup.className = page;
  popup.innerHTML = html;
  invalidateHeroStage();
  paintIcons();
  mountModalNote();
  const nextDlg = popup.querySelector(".dialog");
  if (nextDlg && keepTop > 0) nextDlg.scrollTop = keepTop;
  startBossRoll();
}

function close() {
  if(active==="sunPage"&&!sunZone(game)){
    active="";close();return openRoad(ports.heaven,"throne");
  }
  if(active==="tidePage"&&!tideZone(game)){
    active="";close();return act("sea:altar");
  }
  if(active==="eclipsePage"&&!huntZone(game)){
    active="";close();return act("ancient:abyss");
  }
  if(active==="spirits"){
    const last=spiritRoom?.last;
    if(last&&!spiritRoad&&last.id===s.spirits.active&&!game.inCombat()&&!game.p.mounted&&!game.p.flying)game.care218={...last,t:0};
    spiritRoom=null;
    if(spiritRoad){
      roam=spiritRoad;spiritRoad=null;
      show("roads211","");
      popup.append(roam.root);roam.tick(0);roam.save();return;
    }
    if(location.hash==="#spirits")history.replaceState(history.state,"",location.pathname+location.search);
    hud(true);
  }
  if(active==="forge217")leaveForge217();
  if ((active==="seventh"||active==="hero") && (location.hash==="#mirror"||location.hash==="#echoes"))
    history.replaceState(history.state,"",location.pathname+location.search);
  if(active==="roads211"){
    roam=null;
    if(["#world","#overland","#rail"].includes(location.hash))history.replaceState(history.state,"",location.pathname+location.search);
  }
  if(active==="river21"){
    river=null;
    if(location.hash==="#hanabi"||location.hash==="#diary")history.replaceState(history.state,"",location.pathname+location.search);
    hud(true);
  }
  if(active==="journey"&&game?.run199?.choices)return;
  if(active==="onsen"){bath?.destroy();bath=null;}
  if(["memories","atlas","onsen"].includes(active)&&["#onsen","#atlas","#memories"].includes(location.hash))
    history.replaceState(history.state,"",location.pathname+location.search);
  if(active==="spring"){
    spring?.destroy();
    spring=null;
    if(location.hash==="#spring"||location.hash==="#nian"||location.hash==="#bond") history.replaceState(history.state,"",location.pathname+location.search);
    hud(true);
  }
  if (active === "festival") {
    const tab=festivalReturn;
    festival=festivalReturn=null;
    if (location.hash==="#festival") history.replaceState(history.state,"",location.pathname+location.search);
    if (tab) return panel("cottage",tab);
    hud(true);
  }
  if (active === "photo") {
    studio?.dispose();
    studio=null;
    const tab=returnTab;
    returnTab="";
    if (location.hash==="#photo") history.replaceState(history.state,"",location.pathname+location.search);
    if (tab) return panel("cottage",tab);
  }
  if (active === "cottage") {
    hearth = null;
    if (homeLinks.has(location.hash))
      history.replaceState(history.state, "", location.pathname + location.search);
    hud(true);
  }
  if (active === "moonrise") {
    reel = null;
    if (location.hash === "#moonrise" || location.hash === "#wings")
      history.replaceState(history.state, "", location.pathname + location.search);
    if (reelFromHero) return panel("hero");
  }
  bossRollState = null;
  if (storyGame && active === "practice" && game.arena?.finished) return panel("score");
  if (active === "score" && storyGame) {
    game = storyGame;
    storyGame = null;
    view.reset();
    document.body.classList.remove("sparring");
    hud(true);
  }
  hideGearTip();
  selectedSalvageIds.clear();
  clearModalNote();
  resetDialogScroll = false;
  active = "";
  popup.hidden = true;
  if(game)game.speaking2=false;
  document.body.classList.remove("modal");
  popup.innerHTML = "";
  resetInput();
}

function talk(lines, after) {
  dialog = lines.slice();
  next = after;
  advance();
}

function advance() {
  if (!dialog.length) {
    close();
    next?.();
    save();
    return;
  }
  const [id, line] = dialog.shift();
  show(
    "talk",
    `<button id="say" class="dialog" data-action="next">${id === "h" ? `<img src="${stagePortraitSrc(s?.dragon?.appearance || 1)}" alt="" draggable="false">` : id === "n" ? icon(15) : folk({ m: 0, b: 2, f: 1, d: 6 }[id])}<div><h2>${names[id]}</h2><p>${line}</p><small>${dialog.length ? "轻触继续" : "结束对话"}　◆</small></div></button>`,
  );
}

let spot = 0,
  startTime = 0;
const fishArt = (i) =>
  '<svg style="width:42px;height:36px" viewBox="0 0 52 36" fill="' +
  hues[i] +
  '"><path d="M12 16Q26 -6 46 17Q30 40 12 21L1 29L4 18L1 8Z" stroke="#ffebbe" stroke-width="2"/><circle cx="36" cy="15" r="2.8" fill="#172941"/><path d="M29 12Q22 18 29 25" stroke="white" stroke-width="2" fill="none"/></svg>';

function fmtStats(st) {
  const parts = [];
  if (st.atk) parts.push(`攻击 +${st.atk}`);
  if (st.hp) parts.push(`生命 +${st.hp}`);
  if (st.crit) parts.push(`暴击 +${st.crit}%`);
  if (st.speed) parts.push(`移速 +${st.speed}%`);
  if (st.cdr) parts.push(`冷却 -${st.cdr}%`);
  if (st.power) parts.push(`技伤 +${st.power}%`);
  return parts.join(" · ") || "基础属性";
}

function ensureGearTip() {
  if (!gearTipEl) {
    gearTipEl = document.createElement("div");
    gearTipEl.id = "gear-tip";
    gearTipEl.hidden = true;
    document.body.appendChild(gearTipEl);
  }
  return gearTipEl;
}

function hideGearTip() {
  gearTipId = null;
  if (gearTipEl) gearTipEl.hidden = true;
}

function findGearByScope(id, scope) {
  if (!s || !id) return null;
  const g = ensureGear(s);
  if (scope === "mail") return g.mailbox.find((i) => i.id === id) || null;
  return findGear(s, id) || g.mailbox.find((i) => i.id === id) || null;
}

function renderGearTipHtml(item) {
  const r = RARITIES[item.rarity] || RARITIES[0];
  const slotLabel = SLOT_MAP[item.slot]?.label || item.slot;
  const baseDetails = itemBaseStatDetails(item);
  const affixDetails = itemAffixDetails(item);
  const sv = salvageValue(item);
  const eq = isEquipped(s, item.id);
  const ws = item.slot === "weapon" ? weaponStyle(item) : null;
  const gb = gearBonuses(s);
  const setDef = item.set ? SETS[item.set] : null;
  const setCnt = item.set ? gb.setCounts[item.set] || 0 : 0;
  const check = canSalvage(s, item.id);

  const affixHtml = affixDetails.length
    ? affixDetails
        .map(
          (a) =>
            `<span class="tip-affix">◆ ${escapeHtml(a.text)}</span>`,
        )
        .join("")
    : `<span class="tip-muted">无附加词条（普通品质）</span>`;

  const statusTag = eq
    ? "已穿戴"
    : item.locked
      ? "已锁定"
      : !check.ok
        ? check.reason
        : "可分解";

  return `<div class="tip-head" style="border-bottom-color:${r.color}55">
    <div class="tip-icon">${gearModelSvg(item, 48)}</div>
    <div class="tip-title">
      <div class="tip-name" style="color:${r.color}">${escapeHtml(item.name)}${item.enhance ? " +" + item.enhance : ""}${item.refine ? ` [精${item.refine}]` : ""}</div>
      <div class="tip-sub"><span class="rbadge" style="color:${r.color}">${r.badge} ${r.name}</span>${slotLabel}${ws ? " · " + ws.label : ""} · 评分 ${itemScore(item)}</div>
    </div>
  </div>
  <div class="tip-sec">
    ${eq?"":compareTip217(s,item,escapeHtml)}
    <div class="tip-label">基础主属性</div>
    <div class="tip-base">${baseDetails.map((b) => escapeHtml(b.text)).join(" · ") || "基础属性"}</div>
  </div>
  <div class="tip-sec">
    <div class="tip-label">装备词条（${affixDetails.length}）</div>
    <div class="tip-affix-list">${affixHtml}</div>
  </div>
  ${
    setDef
      ? `<div class="tip-sec tip-set">
          <div class="tip-label">套装 · ${setDef.name}（${setCnt}/4）</div>
          <small>${setDef.desc2}</small>
          <small>${setDef.desc4}</small>
        </div>`
      : ""
  }
  ${
    ws
      ? `<div class="tip-sec tip-weapon">
          <div class="tip-label">${ws.passiveTitle}</div>
          <small>${ws.passiveDesc}</small>
          <small style="color:#a8d4ff">操作：${ws.controlHint}</small>
        </div>`
      : ""
  }
  <div class="tip-foot">
    <span>${escapeHtml(statusTag)}</span>
    <span>分解：${sv.coins}金 / ${sv.dust}尘</span>
  </div>`;
}

function positionGearTip(x, y) {
  if (!gearTipEl || gearTipEl.hidden) return;
  const pad = 14;
  const rect = gearTipEl.getBoundingClientRect();
  let left = x + 16;
  let top = y + 16;
  if (left + rect.width + pad > window.innerWidth) {
    left = Math.max(pad, x - rect.width - 16);
  }
  if (top + rect.height + pad > window.innerHeight) {
    top = Math.max(pad, window.innerHeight - rect.height - pad);
  }
  gearTipEl.style.left = Math.round(left) + "px";
  gearTipEl.style.top = Math.round(top) + "px";
}

function showGearTip(id, scope, x, y) {
  const item = findGearByScope(id, scope);
  if (!item) return hideGearTip();
  const tip = ensureGearTip();
  const keyStr = `${scope || "bag"}:${id}:${item.enhance || 0}:${item.refine || 0}:${item.locked ? 1 : 0}`;
  if (gearTipId !== keyStr) {
    gearTipId = keyStr;
    const r = RARITIES[item.rarity] || RARITIES[0];
    tip.style.borderColor = r.color;
    tip.innerHTML = renderGearTipHtml(item);
  }
  tip.hidden = false;
  positionGearTip(x, y);
}

function renderGearPanel() {
  const g = ensureGear(s);
  const gb = gearBonuses(s);
  const bagIdSet = new Set(g.bag.map((i) => i.id));
  for (const id of Array.from(selectedSalvageIds)) {
    if (!bagIdSet.has(id) || !canSalvage(s, id).ok) selectedSalvageIds.delete(id);
  }

  const slotHtml = GEAR_SLOTS.map((sl) => {
    const id = g.equipped[sl.id];
    const it = id ? findGear(s, id) : null;
    const rar = it ? RARITIES[it.rarity] : null;
    return `<button class="slot-card" style="${rar ? `border-color:${rar.color}` : ""}" data-action="${it ? "gpick:" + escapeHtml(it.id) : ""}" ${it ? `data-gear-id="${escapeHtml(it.id)}"` : ""}>
      <div class="slot-model">${it ? gearModelSvg(it, 42) : emptySlotSvg(sl.id, 38)}</div>
      <small>${sl.label}</small>
      <b style="color:${rar ? rar.color : "#8ea2bd"}">${it ? `${rar.badge} ${escapeHtml(it.name)}${it.enhance ? " +" + it.enhance : ""}` : "空槽位"}</b>
      <small>${it ? (it.set ? SETS[it.set].name : rar.name) : "点击下方穿戴"}</small>
    </button>`;
  }).join("");

  const loadoutHtml =
    `<div class="chip-row">` +
    g.loadouts
      .map(
        (l, i) =>
          btn("gload:" + i, escapeHtml(l.name), false, false, "sm") +
          btn("gsave:" + i, "存" + (i + 1), false, false, "sm"),
      )
      .join("") +
    `</div>`;

  const visibleSets219=Object.entries(SETS).filter(([id])=>id!=="foam"||g.bag.some(it=>it.set===id)||g.mailbox.some(it=>it.set===id));
  const setHtml = visibleSets219
    .map(([id, def]) => {
      const cnt = gb.setCounts[id] || 0;
      return `<small style="display:block;color:${cnt >= 2 ? "#ffe59c" : "#a8b8cf"}">${def.name}（${cnt}/4）：${def.desc2}｜${def.desc4}</small>`;
    })
    .join("");

  let detailHtml = "";
  const sel = selectedGearId ? findGear(s, selectedGearId) : null;
  if (sel) {
    const r = RARITIES[sel.rarity];
    const st = itemEffectiveStats(sel);
    const baseDetails = itemBaseStatDetails(sel);
    const affixDetails = itemAffixDetails(sel);
    const cmp = compareItem(s, sel);
    const eq = isEquipped(s, sel.id);
    const ec = enhanceCost(sel);
    const rc = refineCost(sel);
    const diffStr =
      !eq && cmp.diff.score !== 0
        ? cmp.diff.score > 0
          ? `<span class="diff-up">战力 +${cmp.diff.score}</span>`
          : `<span class="diff-dn">战力 ${cmp.diff.score}</span>`
        : eq
          ? "已穿戴"
          : "战力持平";
    const affixTags = affixDetails.length
      ? affixDetails
          .map((a) => `<span class="affix-pill">${escapeHtml(a.text)}</span>`)
          .join("")
      : `<span class="affix-pill muted">无附加词条</span>`;
    detailHtml = `<div class="row gear-detail" style="border:1px solid ${r.color};border-radius:12px;padding:10px;margin:8px 0;background:#132138e0" data-gear-id="${escapeHtml(sel.id)}">
      <div class="gear-detail-model">${gearModelSvg(sel, 56)}</div>
      <div>
        <span class="rbadge" style="color:${r.color}">${r.badge} ${r.name}</span>
        <b>${escapeHtml(sel.name)}${sel.enhance ? " +" + sel.enhance : ""}${sel.refine ? ` [精${sel.refine}]` : ""}</b> ${diffStr}
        <small>${sel.slot === "weapon" ? "剑光 · " + weaponStyle(sel).label + " ｜ " : ""}主属性：${baseDetails.map((b) => b.text).join(" · ") || fmtStats(st)}${sel.set ? " · 套装：" + SETS[sel.set].name : ""}</small>
        <div class="affix-row">${affixTags}</div>${detail219(s,sel)}
        ${sel.slot === "weapon" ? `<small style="display:block;margin-top:4px;color:#ffdca8"><b>${weaponStyle(sel).passiveTitle}</b>：${weaponStyle(sel).passiveDesc}</small><small style="display:block;color:#a8d4ff">操作：${weaponStyle(sel).controlHint}</small>` : ""}
        <div class="chip-row">
          ${eq ? btn("gunequip:" + sel.slot, "卸下", false, false, "sm") : btn("gequip:" + sel.id, "穿戴", true, false, "sm")}
          ${btn("genh:" + sel.id, `强化(${ec.coins}金${ec.ore ? "/" + ec.ore + "矿" : ""})`, false, sel.enhance >= 15, "sm")}
          ${btn("gref:" + sel.id, `精炼(${rc.dust}尘)`, false, sel.refine >= 5, "sm")}
          ${btn("glock:" + sel.id, sel.locked ? "解锁" : "锁定", false, false, "sm")}
          ${btn("gsalv:" + sel.id, "分解", false, false, "sm")}
        </div>
      </div>
    </div>`;
  }

  const mailHtml = g.mailbox.length
    ? `<div class="section-h">满包待领取（${g.mailbox.length}）</div>` +
      g.mailbox
        .map((it) => {
          const r = RARITIES[it.rarity];
          const affs = itemAffixDetails(it);
          return `<div class="row gear-row" data-gear-id="${escapeHtml(it.id)}" data-gear-scope="mail">
            <div class="gear-row-icon">${gearModelSvg(it, 40)}</div>
            <div>
              <span class="rbadge" style="color:${r.color}">${r.badge}${r.name}</span>
              <b>${escapeHtml(it.name)}</b>
              <small>${fmtStats(itemEffectiveStats(it))}${affs.length ? " ｜ 词条：" + affs.map((a) => a.text).join(" · ") : ""}</small>
            </div>
            ${btn("gclaim:" + it.id, "领取", true, g.bag.length >= BAG_LIMIT, "sm")}
          </div>`;
        })
        .join("")
    : "";

  const c1 = listSalvageableByRarity(s, 1).length;
  const c2 = listSalvageableByRarity(s, 2).length;
  const c3 = listSalvageableByRarity(s, 3).length;
  const filteredBag = filterGear(g.bag, gearFilter, s);
  const filteredSalvageableCount = filteredBag.filter((it) => canSalvage(s, it.id).ok).length;

  const slotOpts =
    `<option value="all"${gearFilter.slot === "all" ? " selected" : ""}>全部部位</option>` +
    GEAR_SLOTS.map(
      (sl) =>
        `<option value="${sl.id}"${gearFilter.slot === sl.id ? " selected" : ""}>${sl.label}</option>`,
    ).join("");
  const rarOpts =
    `<option value="all"${gearFilter.rarity === "all" ? " selected" : ""}>全部品质</option>` +
    RARITIES.map(
      (r) =>
        `<option value="${r.id}"${String(gearFilter.rarity) === String(r.id) ? " selected" : ""}>${r.badge} ${r.name}</option>`,
    ).join("");
  const affixOpts =
    `<option value="all"${gearFilter.affix === "all" ? " selected" : ""}>全部词条</option>` +
    AFFIX_KEYS.map(
      (k) =>
        `<option value="${k}"${gearFilter.affix === k ? " selected" : ""}>含${AFFIX_META[k].label}词条</option>`,
    ).join("");
  const setOpts =
    `<option value="all"${gearFilter.set === "all" ? " selected" : ""}>全部套装</option>` +
    `<option value="any"${gearFilter.set === "any" ? " selected" : ""}>仅套装装备</option>` +
    visibleSets219
      .map(
        ([id, def]) =>
          `<option value="${id}"${gearFilter.set === id ? " selected" : ""}>${def.name}</option>`,
      )
      .join("");
  const sortOpts = [
    ["rarity", "按品质排序"],
    ["score", "按评分排序"],
    ["enhance", "按强化排序"],
  ]
    .map(
      ([val, label]) =>
        `<option value="${val}"${gearFilter.sort === val ? " selected" : ""}>${label}</option>`,
    )
    .join("");

  const filterBarHtml = `<div class="gear-tools">
    <div class="gear-filter-bar">
      <select class="gear-select" data-gear-filter="slot" aria-label="按部位筛选">${slotOpts}</select>
      <select class="gear-select" data-gear-filter="rarity" aria-label="按品质筛选">${rarOpts}</select>
      <select class="gear-select" data-gear-filter="affix" aria-label="按词条筛选">${affixOpts}</select>
      <select class="gear-select" data-gear-filter="set" aria-label="按套装筛选">${setOpts}</select>
      <select class="gear-select" data-gear-filter="sort" aria-label="排序方式">${sortOpts}</select>
      ${btn("gfilt:salv", gearFilter.onlySalvageable ? "✓ 仅可分解" : "仅可分解", gearFilter.onlySalvageable, false, "sm")}
      ${btn("gfilt:reset", "重置", false, false, "sm")}
    </div>
    <div class="chip-row gear-batch-bar">
      ${btn("gsalvrar:1", `一键分解白/绿(${c1})`, false, c1 === 0, "sm")}
      ${btn("gsalvrar:2", `蓝及以下(${c2})`, false, c2 === 0, "sm")}
      ${btn("gsalvrar:3", `紫及以下(${c3})`, false, c3 === 0, "sm")}
      ${btn("gselall", `全选当前可分解(${filteredSalvageableCount})`, false, filteredSalvageableCount === 0, "sm")}
      ${selectedSalvageIds.size ? btn("gselclear", "清空勾选", false, false, "sm") : ""}
      ${btn("gsalvbatch", `分解所选(${selectedSalvageIds.size})`, selectedSalvageIds.size > 0, selectedSalvageIds.size === 0, "sm")}
    </div>
    <small class="gear-hint">悬停装备可查看完整词条；批量分解自动跳过已穿戴、已锁定或配装方案引用的装备</small>
  </div>`;

  const bagHtml = g.bag.length
    ? filteredBag.length
      ? filteredBag
          .map((it) => {
            const r = RARITIES[it.rarity];
            const eq = isEquipped(s, it.id);
            const salvOk = canSalvage(s, it.id).ok;
            const checked = selectedSalvageIds.has(it.id);
            const affs = itemAffixDetails(it);
            const affixBrief = affs.length
              ? affs.map((a) => `<span class="affix-mini">${escapeHtml(a.text)}</span>`).join("")
              : `<span class="affix-mini muted">无词条</span>`;
            return `<div class="row gear-row${checked ? " gear-checked" : ""}" data-gear-id="${escapeHtml(it.id)}">
              <div class="gear-row-icon">${gearModelSvg(it, 40)}</div>
              <div>
                <span class="rbadge" style="color:${r.color}">${r.badge}${r.name}</span>
                <b>${escapeHtml(it.name)}${it.enhance ? " +" + it.enhance : ""}${it.refine ? ` [精${it.refine}]` : ""}${it.locked ? " 🔒" : ""}${eq ? " [已穿]" : ""}</b>
                <small>${fmtStats(itemEffectiveStats(it))}${it.set ? " · " + SETS[it.set].name : ""}</small>
                <div class="affix-mini-row">${affixBrief}</div>
              </div>
              <div class="gear-row-acts">
                ${salvOk ? `<button class="btn sm gear-chk${checked ? " primary" : ""}" data-action="gcheck:${escapeHtml(it.id)}" title="加入批量分解">${checked ? "☑" : "☐"}</button>` : ""}
                ${btn("gpick:" + it.id, selectedGearId === it.id ? "已选" : "查看", selectedGearId === it.id, false, "sm")}
              </div>
            </div>`;
          })
          .join("")
      : "<p>当前筛选条件下没有匹配的装备，可点击「重置」查看全部。</p>"
    : "<p>行囊暂无装备。击败月林梦魇、开启隐藏宝箱、触发奇遇或挑战星龙即可掉落。</p>";

  return (
    `<small>星霜剑锻造（+${s.sword - 1}，攻击 +${6 * (s.sword - 1)}）与装备栏独立叠加 · 星尘 ${g.dust} · 背包 ${g.bag.length}/${BAG_LIMIT}</small>` +
    `<button class="open217" data-action="forge217">六兵器工坊 <span>兵器幻化 · 熟练度　›</span></button>` +
    guide219(s) +
    `<div class="gear-grid">${slotHtml}</div>` +
    `<div class="section-h">快捷配装（引用同实体，不复制）</div>` +
    loadoutHtml +
    `<div class="section-h">套装激活</div>${setHtml}` +
    detailHtml +
    mailHtml +
    `<div class="section-h">装备行囊（显示 ${filteredBag.length}/${g.bag.length} · 上限 ${BAG_LIMIT}）</div>` +
    filterBarHtml +
    bagHtml
  );
}

function renderSettingsPanel() {
  const st = pacer.stats;
  const fpsChips = FPS_MODES.map((m) =>
    btn("fps:" + m, FPS_LABELS[m], settings.fpsMode === m, false, "sm"),
  ).join("");
  const qualChips = QUALITY_ORDER.map((q) =>
    btn(
      "qual:" + q,
      QUALITY_PRESETS[q].label,
      settings.quality === q,
      false,
      "sm",
    ),
  ).join("");
  const curDiff = getDifficultyPreset(settings.difficulty);
  const combatLocked = !!game?.inCombat?.();
  const diffChips = DIFFICULTY_IDS.map((dId) => {
    const dp = WORLD_DIFFICULTIES[dId];
    return btn(
      "diff:" + dId,
      dp.name,
      settings.difficulty === dId,
      combatLocked && settings.difficulty !== dId,
      "sm",
    );
  }).join("");
  const diffHint = combatLocked
    ? `<small style="color:#ffd280">战斗中锁定难度（当前：${curDiff.name} · 生命×${curDiff.hpMult} 攻击×${curDiff.atkMult} 奖励×${curDiff.rewardMult}），脱战后可切换</small>`
    : `<small>${curDiff.desc}（生命×${curDiff.hpMult} · 攻击×${curDiff.atkMult} · 奖励×${curDiff.rewardMult}，仅影响新生成敌人）</small>`;
  const statusHint = st.cappedHint
    ? `<small style="color:#ffd280">${st.cappedHint}</small>`
    : st.degradedReason
      ? `<small style="color:#ffd280">${st.degradedReason}</small>`
      : `<small>当前绘制 ${st.drawFps || "—"} FPS｜画质：${QUALITY_PRESETS[st.quality]?.label || "高"}</small>`;

  return (
    row(
      15,
      "兵锋共鸣　2.4.2",
      intent.guest?"临时试玩 · 请导出进度":"自动保存在当前浏览器 · 存档 " + slot,
      btn("sky:keys","按键与界面") + btn("photo", "拍照") + btn("help", "操作") + btn("saveNow2","保存"),
    ) +
    options(btn("journal230","旅程成就"),btn("load230","读取存档"),btn("return230","返回标题")) +
    `<div class="row"><div><b>主音量 (${Math.round((settings.masterVolume ?? 0.85) * 100)}%)</b></div><input class="ctrl-range" type="range" min="0" max="1" step="0.05" value="${settings.masterVolume ?? 0.85}" data-setting="masterVolume"></div>` +
    `<div class="row"><div><b>音乐音量 (${Math.round((settings.musicVolume ?? 0.8) * 100)}%)</b></div><input class="ctrl-range" type="range" min="0" max="1" step="0.05" value="${settings.musicVolume ?? 0.8}" data-setting="musicVolume"></div>` +
    `<div class="row"><div><b>音效音量 (${Math.round((settings.sfxVolume ?? 0.9) * 100)}%)</b></div><input class="ctrl-range" type="range" min="0" max="1" step="0.05" value="${settings.sfxVolume ?? 0.9}" data-setting="sfxVolume"></div>` +
    `<div class="section-h">世界难度（深渊觉醒）</div>` +
    `<div class="row"><div><b>战斗难度</b>${diffHint}<div class="chip-row">${diffChips}</div></div></div>` +
    `<div class="section-h">帧率与画质</div>` +
    `<div class="row"><div><b>目标帧率</b>${statusHint}<div class="chip-row">${fpsChips}</div></div></div>` +
    `<div class="row"><div><b>画质预设</b><small>低/中/高/极致独立控制分辨率、粒子与光影；敌人预警始终保留</small><div class="chip-row">${qualChips}</div></div></div>` +
    row(
      9,
      "实时帧率与性能面板",
      "可在画面顶部查看实际绘制 FPS、P95/P99 与分辨率",
      `<div class="chip-row">${btn("toggleFps", settings.showFps ? "帧率:开" : "帧率:关", settings.showFps, false, "sm")}${btn("togglePerf", settings.showPerf ? "面板:开" : "面板:关", settings.showPerf, false, "sm")}</div>`,
    ) +
    row(
      9,
      "镜头与特效",
      "精简模式关闭震屏、推镜与大招特写，保留伤害时点",
      btn("motion", settings.reducedFx ? "精简" : "完整"),
    ) +
    row(9,"伤害数字","隐藏敌人头顶的数字，仍保留自身受伤和恢复提示。",
      btn("toggleHits",settings.showHits?"显示":"隐藏"),
    ) +
    '<div class="section-h">兵锋共鸣　·　战斗手感</div>' +
    row(7,"战斗慢镜头","控制精准反击、破韧和首领终结。减弱特效会优先关闭慢镜头。",btn("slow242",settings.combatSlow?"开启":"关闭"))+
    [["hitPause","命中顿帧",0,1.2],["bladeLight","刀光亮度",.4,1.4],["battleFx","战斗特效",.35,1.2],["shake","镜头震动",0,1]].map(([key,label,min,max])=>
      `<div class="row"><div><b>${label} (${Math.round(settings[key]*100)}%)</b></div><input aria-label="${label}" class="ctrl-range" type="range" min="${min}" max="${max}" step="0.05" value="${settings[key]}" data-setting="${key}"></div>`).join("")+
    '<div class="section-h">操作与输入</div>' +
    row(
      7,
      "命中振动",
      "重击命中、精准格挡时短振。需浏览器支持，精简模式下停用。",
      btn("haptic", settings.haptics ? "开启" : "关闭"),
    ) +
    row(
      7,
      "摇杆模式",
      "手机默认浮动，轻触点地寻路、拖动立即控向",
      `<div class="chip-row">${btn("stickMode:floating", "浮动", settings.stickMode === "floating", false, "sm")}${btn("stickMode:fixed", "固定", settings.stickMode === "fixed", false, "sm")}</div>`,
    ) +
    `<div class="row"><div><b>摇杆大小 (${Math.round(settings.stickSize * 100)}%)</b></div><input class="ctrl-range" type="range" min="0.85" max="1.25" step="0.05" value="${settings.stickSize}" data-setting="stickSize"></div>` +
    `<div class="row"><div><b>摇杆透明度 (${Math.round(settings.stickOpacity * 100)}%)</b></div><input class="ctrl-range" type="range" min="0.35" max="1" step="0.05" value="${settings.stickOpacity}" data-setting="stickOpacity"></div>` +
    `<div class="row"><div><b>摇杆死区 (${Math.round(settings.deadzone * 100)}%)</b></div><input class="ctrl-range" type="range" min="0.03" max="0.06" step="0.005" value="${settings.deadzone}" data-setting="deadzone"></div>` +
    `<div class="row"><div><b>转向灵敏度 (${Math.round(settings.sensitivity * 100)}%)</b></div><input class="ctrl-range" type="range" min="0.7" max="1.4" step="0.05" value="${settings.sensitivity}" data-setting="sensitivity"></div>` +
    `<div class="row"><div><b>技能按键大小 (${Math.round(settings.btnSize * 100)}%)</b></div><input class="ctrl-range" type="range" min="0.85" max="1.25" step="0.05" value="${settings.btnSize}" data-setting="btnSize"></div>` +
    `<div class="row"><div><b>攻击输入缓冲 (${settings.attackBufferMs}ms)</b></div><input class="ctrl-range" type="range" min="100" max="150" step="5" value="${settings.attackBufferMs}" data-setting="attackBufferMs"></div>` +
    options(btn("resetSettings", "恢复默认操作设置")) +
    `<div class="section-h">本地存档位</div>` +
    slots
      .map((i) => {
        let info = "新冒险";
        try {
          const val = read(i);
          if (val) {
            const v = parseSave(val);
            info = `Lv.${v.level}　${place(v)}　${duration(v.journey230.seconds)}`;
          }
        } catch {
          info = "无法读取";
        }
        return row(
          5,
          "存档 " + i,
          info,
          btn(
            "slot" + i,
            slot === i ? "当前" : info==="新冒险"?"新建":"进入",
            false,
            intent.guest||info==="无法读取"||(i === slot && !outdated),
          ),
        );
      })
      .join("") +
    options(
      btn("export", "导出进度"),
      btn("import", "导入到空位"),
      btn("fullscreen", "全屏"),
    ) +
    "<p>存档不会自动跨设备同步。换手机或清理浏览器前，请先导出备份。旧档升级前已自动保留恢复副本。</p>"
  );
}

const options = (...items) =>
  '<div class="options">' + items.join("") + "</div>";

function journal() {
  return taleKeys
    .map((key) => {
      const q = tales[key],
        state = s.side[key],
        step = q.steps[state.step];
      const locked = s.stage < q.unlock;
      const tag = locked
        ? "未开放"
        : !step
          ? "已完成"
          : state.step
            ? "进行中"
            : "可接取";
      const status = locked
        ? q.hint
        : step
          ? zones[step[0]] + " · " + step[2]
          : "米菈说：「" + q.feedback[state.choice] + "」";
      return row(
        key === "tide" ? 15 : 10,
        q.title + " · " + tag,
        status + "<br>" + (step ? "奖励" : "已获") + " · " + q.reward.name,
        !locked && step
          ? btn("track:" + key, s.side.track === key ? "寻路" : "追踪", true)
          : "",
      );
    })
    .join("");
}

// A peaceful shortcut must never abandon an active boss or challenge.
function inChallenge() {
  return game.duel || game.traverse2 || game.run199 || game.crossing || game.arena || game.ko || game.trial || game.evoTrial || scene.running ||
    game.mobs.some(m=>m.hp>0 && (m.nightEcho || m.type===3 || m.type===8));
}

function openRoad(start,mode,dest){
  if(!ready||scene.running||festivalGame||roam)return;
  // A known landing (physical exit, peaceful destination, initial load)
  // must stay accessible even when a field mob is near the spawn point.
  // Menu shortcuts still require peace. Challenges always lock the road.
  if(game.homeBlocked()||(!start&&game.inCombat())||game.p.attack||game.p.flying||game.p.mounted){
    if(mode==="peek")return act("atlas");
    return note("请先落地、下骑并结束当前战斗或挑战");
  }
  game.stop();
  clearModalNote();
  roam=new Overland211({
    sunBoss(){act("sunboss:enter");},
    seaBoss(){act("tideboss:enter");},
    eclipse(){act("eclipse:enter");},
    ...cloudEnv(),difficulty:settings.difficulty,lite:settings.reducedFx||view.vfx.lite,sound:fxAudio,
    back(local){
      s.trail.position=null;save();close();hud(true);
      if(local)act("atlas");
    },
    enter(o){
      s.trail.position=null;save();close();
      if(o.id==="hanabi")return openRiver("hanabi",true);
      if(o.index>=13)return panel("cottage",o.id,true);
      if(s.zone!==o.index)game.change(o.index);
      if(o.index===0)game.leaveHome("room");
      view.reset();hud(true);
    },
  },start||ports["zone"+s.zone],mode,dest);
}
function openRiver(id,fromRoad=false){
  if(river||game.journeyBlocked()||game.nian||game.parade||scene.running||(!fromRoad&&game.inCombat())||game.p.flying||game.p.mounted){
    note("请先落地、下骑并结束当前战斗或挑战");return;
  }
  game.stop();
  river=new River21({...cloudEnv(),sound:fxAudio,
    world(){close();openRoad(ports.hanabi,"map");},
    close(){close();if(id==="hanabi")openRoad(ports.hanabi,"walk");},
    lite:settings.reducedFx||view.vfx.lite},id==="diary"?"book":"walk");
}
function panel(id, key, fromRoad=false) {
  if(id==="overland"){
    const start=ports["zone"+s.zone];
    return openRoad(start,"walk",key===start.id?null:ports[key]);
  }
  if(id==="spring")return act("spring");
  const a = stats(s),
    n = s.stage;
  const wallet = `<div class="reward">${[s.coins, s.ore, s.potions, s.flowers].map((v, i) => "<span>" + icon(i) + v + "</span>").join("")}</div>`;
  const pages = s.pages.filter(Boolean).length,
    choices = ["一千零一个守夜人", "晚安，好梦"];
  const target =
    objectives[n] +
    (n === 4 ? " " + s.kills + "/4" : n === 1 ? " " + s.flowers + "/2" : "");
  let title, body;
  switch (id) {
    case "cottage":
      if (!ready || game.arena || game.ko || scene.running) return;
      if (inChallenge() ||
          (!fromRoad && active !== 'echo' && game.mobs.length && (game.p.attack || game.p.streak || game.p.chain))) {
        note("战斗结束后再回小屋吧");
        return;
      }
      game.stop();
      clearModalNote();
      show(id, estateHtml);
      hearth = new Estate(popup, s, assets, view.preset.id === "low", settings.reducedFx,
        () => { game.refresh(); save(); }, key, dest => {
          const from=ports[hearth.area]||ports.room;
          close();
          openRoad(from,dest==="map"?"map":"walk",ports[dest]);
        });
      hearth.festival=()=>act("festival");
      return;
    case "wild":
      title="星野来客";
      body=wildPanel(game);
      break;
    case "echo":
      title = "沿途奇遇";
      body = echoPanel(s);
      break;
    case "relic250":title="万象神兵";body=relicPanel250(s,key);break;
    case "forge217":
      title="六兵器工坊";
      body=forgePanel217(s,key?.form??game.p.ars.weapon,key?.skin,settings.reducedFx||view.vfx.lite);
      break;
    case "journal230":
      title="旅程手记";body=journal230(s,key||0);break;
    case "academy244":
      title="六武极境　·　研修册";
      body=academy244(game.s,key??game.p.ars.weapon);break;
    case "school241":
      title="六武流派　·　武学谱";
      body=book241(game.s,key??game.p.ars.weapon,keyLabel,!!game.arena);break;
    case "mastery230":
      title="六兵精通";body=masteryPanel(s,key?.form??game.p.ars.weapon);break;
    case "gear":
      title = "龙裔装备";
      body = (game.arena?"":'<button class="open217" data-action="relic250">万象神兵　·　锻造与配装　›</button>')+'<button class="open217" data-action="school241">六武流派　·　研习与变招　›</button><button class="open217" data-action="mastery230">六兵精通　·　武技谱　›</button>'+renderGearPanel();
      break;
    case "fish0":
    case "fish1":
    case "fish2":
      spot = Number(id.at(-1));
      startTime = performance.now();
      title = "海钓 · " + pier[spot];
      body =
        '<p>当浮标进入青色区域时收线，正中金色区能钓到稀有龙鱼。换个钓点试试不同的鱼。</p><div class="sea"><span id="float">◆</span></div>' +
        options(btn("reel", "收线", true), btn("album", "鱼类图鉴"));
      break;
    case "album":
      title = "海湾图鉴 · " + s.fish.filter(Boolean).length + "/5";
      body =
        "<p>在镇西的风铃海湾钓鱼，每次都有经验和金币。鱼可做伙伴餐。" +
        (fullNet(s)
          ? "已获得潮汐祝福，生命上限 +30。"
          : "集齐五种鱼，生命上限 +30。") +
        "</p>" +
        fish
          .map((v, i) =>
            row(
              fishArt(i),
              v + " ×" + s.fish[i],
              [
                "浅滩外圈",
                "浅滩内圈 / 长堤外圈",
                "长堤内圈 / 深湾外圈",
                "深湾内圈",
                "任意钓点正中 · 另得星矿",
              ][i],
            ),
          )
          .join("") +
        options(...pier.map((v, i) => btn("pier" + i, "去" + v, true)));
      break;
    case "hero":
      title = "露弥养成 · Lv." + s.level;
      body = renderHeroHub(s, uiState);
      if (lessons.some(l => s.swordTrials[l.id])) {
        body += '<div class="section-h">剑技称号</div><p class="sword-titles">' +
          lessons.filter(l => s.swordTrials[l.id]).map(l => "✦ " + l.title).join("　") + "</p>";
      }
      break;
    case "bag":
      title = "旅人行囊";
      body =
        wallet +
        row(
          8,
          "星霜剑　+" + (s.sword - 1),
          s.sword < 10
            ? `攻击 +6 · ${45 * s.sword} 金币 / ${s.sword} 星矿`
            : "已锻至最高阶",
          btn("sword", "锻造", true, s.sword >= 10),
        ) +
        row(
          2,
          "绯红药水 ×" + s.potions,
          "回复 55% 生命 · 当前 " + s.hp + "/" + a.max,
          btn("heal", "喝下"),
        ) +
        row(
          3,
          "铃光花 ×" + s.flowers,
          "两株花调制一瓶药水",
          btn("brew", "调制"),
        ) +
        row(
          6,
          "守钟人星坠　" + pages + "/3",
          pages === 3 ? "已唤醒 · 星落伤害 +35%" : "每张地图都有一个手稿宝箱",
        ) +
        "<p>星矿来自梦魇与宝箱。野花每 45 秒再生，镇南的花田也可以播种。</p>";
      break;
    case "pet":
      title = "旅途伙伴 · 羁绊与合击";
      body = btn("sp:open","灵兽庭　·　四象结缘与小年兽化形",true)+renderCompanionHub(s, uiState);
      break;
    case "map": {
      const exploredCnt = Object.keys(s.explored || {}).length;
      const totalExp = Object.values(explorationDefs).filter(
        (d) => d.kind !== "event",
      ).length;
      title = "铃谷地图";
      body =
        '<div class="places">' +
        zones
          .map((v, i) =>
            btn(
              "warp" + i,
              `<img src="art/${maps[i]}.webp" alt="" draggable="false">${v}`,
              i === s.zone,
              !canWarp(s,i),
            ),
          )
          .join("") +
        `</div><p>探索进度 ${exploredCnt}/${totalExp}。镇西海湾随时开放，隐藏宝箱与地标藏于各地角落。</p>` +
        '<h3>铃兰小镇 · 步行前往</h3><div class="walk-to">'+
        HOME_PORTALS.map(o=>btn("visit:"+o.id,o.label)).join("")+"</div>" +
        row(15, target, chapters[chapter(n)], btn("track:main", "主线", true)) +
        journal() +
        (s.zone>=4 ? row(7,"山海行纪","三铃、守境与灵兽",btn("map","大地图")) : s.zone === 3
          ? row(
              fishArt(1),
              "海湾垂钓",
              "三处钓点 · 收集五种鱼",
              btn("album", "图鉴"),
            )
          : row(
              7,
              "当地宝箱",
              s.pages[s.zone] ? "已打开" : "藏着一页守钟人手稿",
              s.pages[s.zone] ? "" : btn("chest", "寻路"),
            ));
      if (!s.zone)
        body += row(
          14,
          "镇南花田",
          s.garden ? "已播种" : "等待播种",
          btn("garden", "寻路"),
        );
      break;
    }
    case "bounty": {
      title = "冒险委托板";
      if (n < 11) {
        body = "<p>完成主线剧情后将开放冒险委托板，提供六类自由委托与丰厚奖励。</p>";
        break;
      }
      const bState = s.bounties;
      const actB = bState?.active;
      const refInfo = canRefreshBounties(s);
      body =
        `<p>自由接取或取消委托，不强制重复挑战星龙。已完成委托：<b>${bState?.completedCount || 0}</b> 次。</p>` +
        BOUNTY_DEFS.map((def) => {
          const claimed = isBountyClaimed(s, def.id);
          const isAct = actB && actB.id === def.id;
          const r = def.reward;
          const rewTxt = `星矿+${r.ore} · 金币+${r.coins} · 装备 · 羁绊+${r.bond}`;
          let statusTxt = def.desc;
          let actionBtn = "";
          if (claimed) {
            statusTxt = "本轮已完成并领取奖励";
          } else if (isAct) {
            if (actB.status === "done") {
              statusTxt = `已完成 (${actB.progress}/${def.goal}) · 点击领取奖励`;
              actionBtn = btn("bounty:claim:" + def.id, "领奖", true);
            } else if (actB.status === "failed") {
              statusTxt = "限时挑战超时 · 可重新接取或取消";
              actionBtn =
                btn("bounty:accept:" + def.id, "重试", true) +
                " " +
                btn("bounty:cancel", "取消");
            } else {
              const tStr = def.timeLimit
                ? ` · 剩余 ${Math.ceil(actB.timeLeft)}s`
                : "";
              statusTxt = `${def.desc}<br>进度 ${actB.progress}/${def.goal}${tStr}`;
              actionBtn =
                btn("bounty:go", "寻路", true) +
                " " +
                btn("bounty:cancel", "取消");
            }
          } else {
            actionBtn = btn("bounty:accept:" + def.id, "接取", !actB);
          }
          return row(
            def.kind === "fish" ? 13 : def.kind === "gather" ? 3 : 15,
            def.title + (claimed ? " · 已完成" : isAct ? " · 进行中" : ""),
            statusTxt + "<br>奖励 · " + rewTxt,
            actionBtn,
          );
        }).join("") +
        options(
          btn(
            "bounty:refresh",
            refInfo.ok
              ? "刷新新一轮委托"
              : refInfo.reason === "active"
                ? "请先完成或取消当前委托"
                : `刷新冷却（游玩 ${refInfo.waitSec}s 后）`,
            refInfo.ok,
            !refInfo.ok,
          ),
        );
      break;
    }
    case "log":
      title = "冒险手记 · 龙角下的星光";
      body = renderAwakeningJournal(s, journal());
      break;
    case "awPuzzle":
      title = "月林遗迹 · 四方星盘解谜";
      body = renderAwakeningPuzzle(game);
      break;
    case "awChoice":
      title = "星界龙魂 · 抉择";
      body = renderAwakeningChoice(s, key);
      break;
    case "settings":
      title = "铃谷纪行　·　设置";
      body = renderSettingsPanel();
      break;
    case "help":
      title = "冒险与战斗指南";
      body = [
        "【1.9.9 山海共鸣】",
        "M 打开行旅图。选地标按 Q 导航，右键立路标。区域详图保留探索标记和任务手记。从铃兰小镇东南的山海古道出发。进入新地图后，点上方提示能走向下一个目标。秘径按 W 前进，A、D 侧移穿过两圈星光。旗阵守住 8 秒并击退敌人，之后能召唤龙君。",
        "4 星剑　5 双刀　6 长枪　7 法杖　[ 太刀　] 巨剑。J 连招，命中后 0.8 秒内换武衔接，U I O L 随兵器换招。K 放武技，龙息满时 K 放必杀。骑乘中 V 腾空或着陆，K 踏焰冲击。合击后 10 秒进入焰冠。",
        "按 8 陪小年兽追逐，9 抛绣球，金圈时再按 9 接住。在月林或青篁溪找到月隐温泉，按 F 泡脚。打开相册查看同行回忆。回家走进阁楼布置新房间，拍照后可装裱挂墙。",
        "【1.9.6 万物有灵】",
        "按 F4 看望小年兽。守岁首胜后可以喂食、听铃、改变性格。跟随时按 1 贴贴，雨天站一会儿，它会躲进翅膀下。亲密 30 解锁 3 铃火同心，攻击附近目标两次，冷却 18 秒，高兴、吃饱都有加成。满 90 按 2 骑乘，攻击或闪避自动下骑。离线不扣饱腹。",
        "小屋里可以坐下喝茶、烤火、卧床休息。去花园或农场找蝴蝶，采收时小年兽偶尔会捡回落果。留意黄昏点灯、雨后倒影和雪地脚印。",
        "【1.9.5 春雷惊岁】",
        "新春年集 → 新章。引年兽撞响爆竹，按空格横闪，破势后贴近按 Y。首胜收养小年兽，带它出游、喂食或跟它玩听铃游戏。舞龙巡游按回车追灯，集齐五盏后回到星钟广场。",
        "【1.9.0 花灯映岁】",
        "小镇按 F3 逛年集。换新衣、答对三道灯谜、写福字、端出三盘饺子、完成一场醒狮，就能拆压岁红包。在烟火台点击夜空，还能制作新春贺卡。年集常驻，年饰可关。",
        "【1.8.0 星灯夜航】",
        "镇上按 F2 或走到花园里的狐灯旁，任选已开放的航线。WASD 或方向键掌舵，空格冲刺破棘。收集足够的星星并活着抵达终点。Esc 暂停，切出窗口也会暂停。",
        "农场按住 Shift 再依次点击田地，可以让露弥连续劳作。带一颗绯星莓可增加一格灯心，月薄荷能扩大吸星范围。也可以不带补给。",
        "【1.7.5 星海日常】",
        "从铃兰小镇南门踏上原野。西北风车旁是农场，西南海岸有小屋，沿河向南可到花园。P 导航回家，到门口按 F 或 E。用 WASD 移动、Shift 跑步，点击设施也能走过去。Esc 退出特写或离开家园。",
        "农场有九块田。按 Q 打开种子袋，用 1 到 9 或滚轮换种。靠近后按 E 播种、浇水、采收。庄稼离线也会长大。收成可以拿到摊位卖，或在厨房做料理、喂给雾铃。",
        "在花园种花、制花签，到信箱取信，望远镜能追踪流星雨与动物。进小屋找衣橱、鱼缸和龙窝。按 Z 拍照、滚轮缩放、空格拍摄。",
        "地名下方显示时段与天气。到小屋翻开蓝色手记追踪当地传闻，完成四地故事，带回纪念物。休息能改变天色，不推进作物、龙蛋和委托倒计时。",
        "【2.2.2 雪境传说 · 神兽同行】",
        "浮空群岛按 Y 前往永冬雪域。WASD 移动，Shift 疾跑，F 互动，Q 追踪主线，M 换区，N 雪境手记。B 换骑，1 至 4 直接召唤四神兽。林中按 J 攻击、K 霜域、L 飞扑、空格闪避，满共鸣 R 合击。",
        "【2.2.1 星鲸归航】",
        "✦ 在浮空群岛按 H 回家，按 T 前往天龙猎场。空中按 Z 上升、X 俯冲、G 离鞍滑翔和回鞍。M 查看四处寻蛋线索，到了按 F 调查。",
        "✦ 在庭院按 N 进入孵化室，按 F 开始孵化、暖蛋和破壳。数字 1 至 5 对应抱抱、喂食、洗澡、训练、抚摸，成长到 68 可备鞍、援护与繁育。V 布置，C 邀约伙伴。",
        "✦ 噬星天龙的战前准备可按 B 换骑。靠近翼心、龙脊结晶或胸口星核，按住 J 连击，K 强击，空格冲刺，第三幕破核后靠近按 R 收招。P 暂停，Esc 退回群岛。",
        "✦ 地面完美闪避后点按 J 可触发返刃。空中追击时按 K 消耗 15 龙息踏空续斩，配合方向键可转向另一只普通怪。破韧后按 Y 体验六种武器的不同处决。",
        "【1.5.9 月下演武】",
        "在养成 → 角色总览点击「星穹斩 · 演武」，可暂停、重播。实战中对破韧首领发动星穹斩时会触发短特写。低画质或减弱特效会隐藏实战特写，减弱特效下演武只展示原画。",
        "【星辉觉醒 · 核心战斗机制】",
        "✦ 独立处决「星穹斩」：敌人金色韧性条归零破韧后，右侧弹出限时「星穹斩」紫金按钮（桌面按 Y 键）。普通攻击点按与长按均不会误触处决，可自由选择继续连招或主动处决。",
        "✦ 山海拾遗：世界地图或原野按 H。左右键翻阅四灵卷，Tab 切换逐风奇遇，Enter 导航，抵达后按 F 互动。隐境中按 K 借用灵技，Esc 原路返回。",
        "✦ 四象灵契：F8 打开灵兽庭，选择神兽并结缘。按 = 在安全地带抱抱，灵技可设为自动。攻击、完美闪避或星反积满共鸣后，靠近目标收招时自动发动合体技。可在合体技页切换精简演出。",
        "✦ 龙眠古境：在世界地图找到龙眠古境。Q 引路，F 调查，M 打开探索手记。在龙门挑战蚀月古龙时，Q 改为切换部位。",
        "✦ 空中追击连招：第二剑「逆月上挑」挑飞普通敌人后，出现青色风环时松开普攻再点按即可升空追击；空中继续点按最多追加两斩，长按可提前下劈，闪避随时取消。",
        "✦ 完美闪避与瞬反：受击瞬间按羽毛/空格闪避触发慢动作、空间折射与原地紫影；攻击者头顶亮起「✦ 瞬反」且普攻钮亮起紫金边时点按普攻，瞬身掠过并留剑痕打出双倍交叉反击。",
        "✦ 六武流派　按 R 查看 24 招与分支。太刀 I 在受击前格挡可触发镜返，巨剑 L 可按住蓄力。",
        "✦ 战斗风格评分（C→SSS）与觉醒视觉：交替使用精准连斩、挑空、瞬反、星反、技能与处决并保持无伤可提升评分（3.4 秒未接招重置，受击扣分）。达 S 级激活「龙吟觉醒」武器流光与脚下星纹；达 SS 级激活「星穹觉醒」动态翼骨紫金流光与星空翼膜；达 SSS 级唤醒「永夜龙魂」星龙虚影（纯视觉表现，不破坏平衡）。S/SS/SSS 击杀野怪额外获 5%/9%/12% 经验与 1/2/3 星矿。",
        "✦ Boss 破韧与战绩结算：打空 Boss 金色韧性条触发中心碎裂与短暂电影慢镜，击败首领后展示本次真实战绩卡（统计耗时、实际伤害、连击、闪避、星反、破韧、处决与受击，全程零伤获「无伤征服」金徽）。",
        "【基础操作与系统】",
        "点击地面移动，点击角色、地标或宝箱自动走近互动。左下支持浮动/固定双模式摇杆，支持三指同时移动、连斩与放技能。",
        "J 五段连斩，U I O L 释放兵器专属四式。K 满龙息施放必杀，Y 星穹斩，空格闪避，H 喝药。",
        "V 飞行探索，F8 拜访灵兽庭。可在设置调整世界难度、画质、帧率（最高 120 FPS）、特效与声音。",
        "星庭试剑点左上武器名可切换武器、品质、难度、训练目标（T 进入拆招与木桩训练）及「风起 / 镜闪 / 断星」三项剑技试炼。",
      ]
        .map((x) => "<p>" + x + "</p>")
        .join("");
      break;
    case "tune":
      title = "月之门　·　回声";
      body =
        '<p>青羽唱出四个音。按顺序敲响下方的星铃。</p><h2 style="text-align:center">' +
        ["低", "高", "中", "高"]
          .map((v, i) => (i < game.seq ? "✦" : v))
          .join("　") +
        "</h2>" +
        options(
          ...["低", "中", "高"].map((v, i) =>
            btn("note" + i, icon(15) + " " + v, true),
          ),
        ) +
        options(btn("listen", "再听一遍"));
      break;
    case "choice": {
      const q = tales[key],
        i = s.side[key].step;
      title = q.title;
      body =
        "<p>露弥会怎么做？</p>" +
        options(
          ...q.steps[i][4].map((v, j) =>
            btn("answer:" + key + ":" + i + ":" + j, v, true),
          ),
        );
      break;
    }
    case "wish":
      title = "最后一声钟鸣";
      body =
        row(6, "唤醒小镇", "永久攻击 +6", btn("wish0", "送给镇民", true)) +
        row(
          15,
          "为星龙唱摇篮曲",
          "永久生命 +40",
          btn("wish1", "送给晚安", true),
        );
      break;
    case "score": {
      const a = game.arena;
      const dps = game.arenaDps();
      if (a.lesson) {
        const q = a.lesson, def = lessons.find(l => l.id === q.id);
        title = def.name + (a.won ? " · 试炼通过" : " · 再试一次");
        const next = lessons[lessons.indexOf(def) + 1];
        body = '<div class="lesson-result"><small>剑技试炼　' + a.elapsed.toFixed(1) + ' 秒</small>' +
          '<h3>' + lessonProgress(q) + '</h3><p>' +
          (q.rewarded ? "解锁称号「" + def.title + "」　+" + def.coins + " 金币 · +" + def.ore + " 星矿"
            : a.won ? "已获得「" + def.title + "」 · 本次为复练"
            : (q.timer <= 0 ? "时间到。 " : "体力耗尽。 ") + def.tip) + '</p></div>' +
          options(a.won && next ? btn("lesson:" + next.id, "下一课 · " + next.name, true) : "",
            btn("arenaReset", "重新挑战", !a.won || !next), btn("practice", "试炼目录"), btn("leave", "返回冒险"));
        break;
      }
      const isWaves = a.mode === "waves";
      title = dojo241.result(game) || (a.won ? "试剑完成" : "试剑结束");
      if (a.won && game.lastBossReport) {
        body =
          renderBossSummaryHtml(game.lastBossReport) +
          row(
            8,
            `试剑总 DPS ${dps.dps} · 最高单伤 ${dps.maxHit}`,
            `总击败 ${a.count} 只 · 全程用时 ${a.elapsed.toFixed(1)} 秒`,
          ) +
          options(btn("arenaReset", "再战", true), btn("practice", "切换目标"), btn("leave", "返回冒险"));
      } else {
        body =
          row(
            8,
            `实时 DPS ${dps.dps} · 最高单伤 ${dps.maxHit}`,
            `最大连击 ${dps.maxCombo} 次 · 击败 ${a.count} 只 · 用时 ${a.elapsed.toFixed(1)} 秒`,
          ) +
          (game.p.rating.best >= 0 ? "<p>最高评价　" + ranks[game.p.rating.best].slice(0, 2).join(" · ") + "</p>" : "") +
          (isWaves && a.won
            ? "<p>获得 24 经验、32 金币和 1 星矿，已放入冒险存档。</p>"
            : !isWaves
              ? "<p>训练模式不计入正式存档奖励，可在试剑设置中随时切换训练目标与难度。</p>"
              : "<p>避开红色预警，再趁星龙冲锋后的虚弱期进攻。试剑不消耗冒险中的药水和生命。</p>") +
          options(btn("arenaReset", "再战", true), btn("practice", "切换目标"), btn("leave", "返回冒险"));
      }
      break;
    }
    case "bossSummary": {
      const rep = key || game.lastBossReport;
      if (!rep) return;
      title = "讨伐战绩　·　" + rep.name;
      body =
        renderBossSummaryHtml(rep) +
        options(btn("close", "继续冒险", true));
      break;
    }
    case "practice": {
      const curW = weaponStyle(game.arena.preview);
      const curMode = game.arena.mode || "waves";
      const curModeDef = ARENA_MODES[curMode] || ARENA_MODES.waves;
      const curDiff = getDifficultyPreset(game.difficulty || settings.difficulty);
      title = "星庭试剑";
      body =
        '<div class="section-h">剑技试炼　' + lessons.filter(l => s.swordTrials[l.id]).length + '/3</div>' +
        '<div class="lessons">' + lessons.map((l, i) => {
          const cleared = s.swordTrials[l.id];
          return btn("lesson:" + l.id,
            '<span class="lesson-seal">' + (cleared ? "✓" : "壹贰叁"[i]) + '</span>' +
            '<span><b>' + l.name + '</b>　' + l.goal + '<small>' + l.tip + '</small>' +
            '<em>' + (cleared ? "已获「" + l.title + "」 · 复练" :
              "首通「" + l.title + "」 · " + l.coins + " 金币 · " + l.ore + " 星矿") + '</em></span><strong>›</strong>',
            false, false, "lesson" + (cleared ? " cleared" : ""));
        }).join("") + '</div><p class="lesson-note">每课 90 秒 · 不消耗药水 · 重试或换课会重置本局进度</p>' +
        '<div class="section-h">试剑目标</div>' +
        options(
          ...ARENA_MODE_IDS.map((mid) =>
            btn("arenaMode:" + mid, ARENA_MODES[mid].name, !game.arena.lesson && curMode === mid, false, "sm"),
          ),
        ) +
        `<p style="margin:4px 0 8px;color:#c9d8f4;font-size:12px">${game.arena.lesson ? '试炼中 · 可随时切换到普通试剑' : curModeDef.desc}</p>` +
        '<div class="section-h">试剑难度（实时同步深渊成长）</div>' +
        options(
          ...DIFFICULTY_IDS.map((dId) =>
            btn(
              "diff:" + dId,
              WORLD_DIFFICULTIES[dId].name,
              curDiff.id === dId,
              false,
              "sm",
            ),
          ),
        ) +
        '<div class="section-h">试剑武器 · 即时切换实战机制（不写入正式存档）</div>' +
        options(
          ...styles.map((w) =>
            btn(
              "style:" + w.id,
              w.name + " · " + w.label,
              weaponStyle(game.arena.preview).id === w.id,
              false,
              "sm",
            ),
          ),
        ) +
        options(
          ...RARITIES.map((r) =>
            btn(
              "rank:" + r.id,
              r.name,
              game.arena.preview.rarity === r.id,
              false,
              "sm",
            ),
          ),
        ) +
        `<div class="row" style="border:1px solid ${curW.hue};border-radius:10px;padding:8px 10px;margin:6px 0;background:#132138cc"><div><b style="color:${curW.hue}">${curW.name} · ${curW.passiveTitle}</b><small style="display:block;margin-top:3px">${curW.passiveDesc}</small><small style="display:block;color:#a8d4ff;margin-top:2px">操作：${curW.controlHint}</small></div></div>` +
        `<div class="row"><div><b>音乐音量 (${Math.round((settings.musicVolume ?? 0.8) * 100)}%)</b></div><input class="ctrl-range" type="range" min="0" max="1" step="0.05" value="${settings.musicVolume ?? 0.8}" data-setting="musicVolume"></div>` +
        `<div class="row"><div><b>音效音量 (${Math.round((settings.sfxVolume ?? 0.9) * 100)}%)</b></div><input class="ctrl-range" type="range" min="0" max="1" step="0.05" value="${settings.sfxVolume ?? 0.9}" data-setting="sfxVolume"></div>` +
        "<p>U I O L 四式随武器切换。T 连招训练 · 8 重置 · 9 半速 · 0 无冷却。</p>" +
        options(
          btn("close", "继续战斗", true),
          btn("resetDps", "重置统计"),
          btn("motion", settings.reducedFx ? "精简特效" : "完整特效"),
          btn("toggleFps", settings.showFps ? "帧率:开" : "帧率:关"),
          btn("arenaReset", "重置当前场"),
          btn("leave", "返回冒险"),
        );
      break;
    }
    case "ko":
      title = "梦醒时分";
      body =
        "<p>小满用尾巴轻轻碰了碰你。我们先回镇上休息一下吧。背包与成长都会保留。</p>" +
        options(btn("revive", "回到小镇", true));
      break;
    case "end":
      title = "终章　·　" + choices[s.ending];
      body =
        `<p>冒险用时 ${Math.floor(s.clock / 60)} 分 ${Math.floor(s.clock % 60)} 秒　驱散梦魇 ${s.kills} 只</p>` +
        row(
          6,
          "星龙试炼已开启",
          "每次获胜，下一次的星龙会更强，并掉落高阶装备。",
          btn("warp2", "前往", true),
        );
      break;
    default:
      return;
  }
  show(
    id,
    `<section class="dialog" role="dialog" aria-label="${title}"><header><h2>${title}</h2>${id === "ko" ? "" : '<button aria-label="关闭" data-action="close">×</button>'}</header>${body}</section>`,
  );
  if(id==="mastery230")paintMastery(popup,s);
  if(id==="relic250")paintRelicSample250(popup,s);
  if(id==="forge217")paintStudio217(popup,s,settings.reducedFx||view.vfx.lite,assets);
}

function act(id) {
  awaken();
  if (!id) return;
  if(prologue)return;
  if(id==="relic250"&&!game.arena)return panel(id);
  if(active==="relic250"&&id.startsWith("relic:")){
    const key=relicAction250(game.s,id);
    if(key.changed){game.refresh();save();fxAudio("flowReady",4*(game.p.ars.weapon||0));}
    return panel("relic250",key);
  }
  if(ready&&(id==="return230"||id==="load230")){
    save();
    if((outdated||writingFailed||intent.guest)&&!confirm("此进度未能保存。返回将丢失未保存进度。取消可先导出，仍要离开吗？"))return;
    return location.assign("./index.html"+(id==="load230"?"?menu=load":""));
  }
  if(id==="journal230")return panel("journal230",0);
  if(id.startsWith("journal:"))return panel("journal230",Number(id.slice(8))||0);
  if(id==="expand230"){expanded230=!expanded230;return hud(true);}
  if(id.startsWith("academy244:")&&!festivalGame){
    if(!game.arena)save(true);
    return panel("academy244",Number(id.split(":")[1]));
  }
  if(active==="academy244"&&id.startsWith("drill244:")){
    const [,w,op]=id.split(":");
    if(!game.arena)act("spar");else close();
    if(game.arena){dojo241.train244(game,+w,op);hud(true);}
    return;
  }
  if(id==="school241"||id.startsWith("school241:")){
    if(scene.running||festivalGame)return;
    const w=Number(id.split(":")[1]??game.p.ars.weapon);
    if(Number.isInteger(w)&&w>=0&&w<6)return panel("school241",w);
    return;
  }
  if(active==="school241"&&id.startsWith("path241:")){
    const [,w,k,v]=id.split(":").map(Number);
    if(!game.arena&&choose241(game.s,w,k,v)){
      game.flow241.refresh();save();fxAudio("flowReady",4*w);panel("school241",w);
    }
    return;
  }
  if(id==="mastery230")return panel("mastery230");
  if(active==="mastery230"&&id.startsWith("mst:")){
    const form=masteryAction(s,id.slice(4));save();return panel("mastery230",{form});
  }
  if(festivalGame && id!=="audio"){
    if(id==="settings"||id==="pauseNian")pauseNian();
    return;
  }
  if(ready&&id==="sky:resume"&&active==="opening2"&&s.isles?.inside){
    close();return openRoad(ports.heaven,"walk");
  }
  if(ready&&["snow:start","frost:start","den:start","wild:start","hamlet:start"].includes(id)&&active==="opening2"){
    close();openRoad(ports.heaven,"isles");return roam?.skyExtra(id.slice(0,-6));
  }
  if(ready&&(id==="nest:start"||id==="hunt:start")&&active==="opening2"){
    close();openRoad(ports.heaven,"isles");return roam?.skyExtra(id==="hunt:start"?"hunt":"home");
  }
  if(ready&&id==="isles:start"&&active==="opening2"){close();return openRoad(ports.heaven,"isles");}
  if(ready&&id==="sea:altar")return openRoad(ports.coast,"altar");
  if(ready&&id==="sea:start"&&active==="opening2"){close();return openRoad(ports.coast,"sea");}
  if(ready&&id==="ancient:start"&&active==="opening2"){
    close();return openRoad(ports.ancient,"ancient");
  }
  if(ready&&id==="ancient:abyss")return openRoad(ports.ancient,"abyss");
  if(ready&&game.fusion218)return;
  if(ready&&id.startsWith("sp:")){
    const a=id.slice(3);
    if(a==="bond"&&!active&&s.spirits.active>=0){
      if(!game.inCombat()&&!game.p.mounted&&!game.p.flying&&!game.p.buddy?.pose&&!scene.running&&!game.p.attack&&!inChallenge()){
        game.care218={id:s.spirits.active,mode:"hug",t:0};fxAudio("bellPet");
      }
      return;
    }
    if(a==="fusion"){
      if(!active&&!scene.running&&!game.ko)beginFusion(game,stats(s),settings.reducedFx||view.vfx.lite);
      return;
    }
    if(a==="cast"){
      if(!active&&!scene.running&&!game.ko)castSpirit(game,true);
      return;
    }
    if(a==="open"){
      if(active==="roads211"&&roam){
        if(roam.wander.mode||roam.veil.busy||roam.extra)return;
        roam.blur();roam.save();spiritRoad=roam;
      }else if(inChallenge()||game.inCombat()||game.parade||game.p.attack)return note("先回到安全地带，再拜访灵兽庭");
      game.stop();
      spiritRoom=new SpiritPanel(s,assets,popup,show,save,fxAudio,settings.reducedFx||view.vfx.lite,"自动","自动");
    }else if(active==="spirits"){
      if(a==="leave")return close();
      spiritRoom.act(a);
    }
    return;
  }
  if(ready&&sunZone(game)&&id==="sky:quit"){
    if(retreatSun(game)){close();view.reset();hud(true);openRoad(ports.heaven,"throne");}
    return;
  }
  if(ready&&id.startsWith("sunboss:")){
    const op=id.slice(8);
    if(sunZone(game))return;
    if(op==="enter"){
      if(s.isles.open<6||s.isles.room!==6||active!=="roads211"||game.homeBlocked())return;
      roam?.blur();roam?.save();close();sunResult=null;
    }else if(active!=="sunPage")return;
    else if(op==="back")return close();
    else if(op==="start"){
      if(startSun(game)){
        bakeSun(assets,s.zone);close();view.reset();hud(true);
      }else note("请先回到天穹王座");
      return;
    }else if(sunAction(s,op)){
      save();fxAudio("bellPet");
    }
    return show("sunPage",sunPanel(s,sunResult));
  }
  if(ready&&tideZone(game)&&id==="sky:quit"){
    if(retreatTide(game)){close();view.reset();hud(true);act("sea:altar");}
    return;
  }
  if(ready&&id.startsWith("tideboss:")){
    const op=id.slice(9);
    if(tideZone(game))return;
    if(op==="enter"){
      if(!(s.sea?.open>=4))return note("先让祭坛听见海螺的歌");
      if(active!=="roads211"||game.homeBlocked())return;
      roam?.blur();roam?.save();close();tideResult=null;
    }else if(active!=="tidePage")return;
    else if(op==="back")return close();
    else if(op==="start"){
      if(startTide(game)){
        bakeTide(assets,s.zone);close();view.reset();hud(true);
      }else note("请先回应海螺，或回到地面");
      return;
    }else if(tideAction(s,op)){
      if(op==="wear")setMirrorLook(assets,s);
      save();fxAudio("bellPet");
    }
    return show("tidePage",tidePanel(s,tideResult));
  }
  if(ready&&huntZone(game)&&id==="sky:quit"){
    if(retreatHunt(game)){close();view.reset();hud(true);act("ancient:abyss");}
    return;
  }
  if(ready&&id.startsWith("eclipse:")){
    const op=id.slice(8);
    if(huntZone(game)){
      if(op.startsWith("focus"))aimHunt(game.duel.lord,Number(op.slice(5)));
      return;
    }
    if(op==="enter"){
      if(!ancientReady(s))return note("先点亮四象神殿");
      if(active!=="roads211"||game.homeBlocked())return;
      roam?.blur();roam?.save();close();huntResult=null;
    }else if(active!=="eclipsePage")return;
    else if(op==="back")return close();
    else if(op==="start"){
      if(ancientReady(s)&&startHunt(game)){
        bakeHunt(assets,s.zone);close();view.reset();hud(true);
      }else note("请先结束当前挑战或回到地面");
      return;
    }else if(op==="wings"&&s.sky.battle.eclipse.wins){
      const b=s.sky.battle.eclipse;
      b.worn=!b.worn;
      if(b.worn)s.soundscape.mirror.worn=false;
      setMirrorLook(assets,s);save();
    }else if(op==="treat"&&scaleTreat(s)){save();fxAudio("bellPet");}
    return show("eclipsePage",huntPanel(s,huntResult));
  }
  if(ready&&(sunZone(game)||tideZone(game)||huntZone(game)||mirrorZone(game))&&(id==="spar"||id==="guide"))return;
  if(ready&&id.startsWith("mirror:")){
    if(game.arena||game.duel||scene.running||game.ko)return note("先结束当前挑战");
    const action=id.slice(7),m=s.soundscape.mirror;
    if(action==="book")return act("htab:echoes");
    if(action==="start"){
      if(startGlass(game)){bakeGlass(assets,s.zone);close();view.reset();hud(true);}
      return;
    }
    if(action==="wear"&&m.wins&&mirrorReady(s)){
      m.worn=!m.worn;
      if(m.worn)s.sky.battle.eclipse.worn=false;
      setMirrorLook(assets,s);save();
    }
    return show("seventh",mirrorPanel(s,action==="enter"||action==="wear"?(m.wins?3:0):Number(action)));
  }
  if(ready&&id.startsWith("road:"))return roam?.click(id.slice(5));
  const startingJourney = !loopRunning || active==="opening2";
  if(ready&&["map","world","overland"].includes(id)){
    const here=ports["zone"+s.zone];
    const start=startingJourney ? s.trail.position||here : game.nearby()?.trail ? here : null;
    return openRoad(start,id==="map"?"peek":id==="world"?"map":"walk");
  }
  if(ready&&river&&id.startsWith("river:"))return river.click(id.slice(6));
  if(ready&&(id==="hanabi"||id==="diary"))return openRiver(id,startingJourney);
  if(ready&&id==="saveNow2"){save();if(!outdated&&!unavailable&&snapshot===JSON.stringify(s))note("存档已写入此浏览器");return;}
  if(ready&&game.traverse2&&id!=="audio"){if(id==="guide"||id==="use")game.traverse2=null;return;}
  if(ready&&s.zone>=7&&id==="log")id="sky:saga";
  if(ready&&s.zone>=7&&(id==="guide"||id==="route199"))id=game.room2?"sky:exit":"sky:track";
  if(ready&&/^(sky|duel2|saga2):/.test(id)){
    if(!scene.running)return cloudAction(cloudEnv(),id);
    return;
  }
  if(id==="onsen"){
    if(!ready||inChallenge()||game.inCombat()||game.parade||game.p.attack)return note("先回到安全地带吧");
    game.stop();show("onsen","");
    bath=new Onsen(popup,s,assets,settings.reducedFx,save,close);return;
  }
  if(ready&&handleTrip(id,game,active,show,close,save,note,panel))return;
  if(id==="cuddle"||id==="ride"||id==="pair"){
    if(ready&&!active&&!scene.running&&!festivalGame){
      game.command(id,direction());hud(true);
    }
    return;
  }
  if(id==="nian" || id==="spring" || id==="bond") {
    if(!ready || inChallenge() || game.p.attack || active ||
      (game.mobs.length && (game.p.streak||game.p.chain)))return note("战斗结束后再逛年集吧");
    game.stop();
    clearModalNote();
    if(id==="bond")return nianPage("den");
    if(id==="nian")return nianPage();
    show("spring",'<section id="lunar" role="dialog" aria-label="新春年集"></section>');
    spring=new SpringView(el("lunar"),s,assets,view.preset.id==="low",settings.reducedFx,
      ()=>{game.refresh();save();},close);
    spring.chapter=()=>nianPage();
    return;
  }
  if (id==="festival") {
    if(!ready || inChallenge() || game.p.attack || (active && active!=="cottage"))
      return note("战斗结束后再放飞星灯吧");
    game.stop();
    festivalReturn=hearth?.ticket() || null;
    clearModalNote();
    show("festival",festivalHtml);
    festival=new FestivalView(popup,s,assets,view.preset.id==="low",settings.reducedFx,
      ()=>{game.refresh();save();},close);
    return;
  }
  if (id.startsWith("festival:")) return festival?.act(id.slice(9));
  if (id === "photo") {
    if (!ready || inChallenge() ||
        (active && active!=="cottage" && active!=="settings")) return note("战斗结束后再拍照吧");
    returnTab=hearth?.ticket() || "";
    clearModalNote();
    show("photo",photoHtml);
    studio=new PhotoStudio(popup,game,assets,view,returnTab,settings.reducedFx,save);
    return;
  }
  if (id.startsWith("photo:")) return studio?.act(id.slice(6));
  if (id==="closet") return panel("cottage","closet");
  if (id.startsWith("terrace:")) return hearth?.terrace(id.slice(8));
  if (id.startsWith("wild:")) {
    if (active!=="cottage" && active!=="wild") return;
    const result=game.wildAction(id);
    if (result==="travel") close();
    else if (result==="wild") panel("wild");
    else if (result==="cottage") {
      if (hearth) hearth.refresh();
      else panel("cottage","wild");
    }
    return;
  }
  if (id.startsWith("home:")) {
    if (active === "cottage" && hearth) hearth.act(id.slice(5));
    return;
  }
  if (id.startsWith("echo:")) {
    if (active !== "cottage" && active !== "echo") return;
    const result = game.echoAction(id);
    if (result === "travel") close();
    else if (result === "cottage") {
      if (active === "cottage") hearth.refresh();
      else panel("cottage", "echoes");
    } else if (result === "echo") panel("echo");
    return;
  }
  if (id === "wings") {
    reelFromHero = active === "hero";
    show("moonrise", wingHtml);
    reel = new WingGallery(popup, assets, view.preset.id === "low", settings.reducedFx);
    return;
  }
  if (id.startsWith("wing:")) return reel?.select?.(Number(id.slice(5)));
  if (id === "moonrise") {
    reelFromHero = active === "hero";
    show("moonrise", reelHtml);
    reel = new Showcase(popup, assets, s.dragon?.appearance || 1, game.activeWeaponStyle(),
      view.preset.id === "low", settings.reducedFx, fxAudio);
    return;
  }
  if (id === "moonBack") return close();
  if (id === "moonReplay") return reel?.replay();
  if (id === "moonHold") return reel?.pause();
  if (id === "skipRoll") {
    skipBossRoll();
    return;
  }

  // Settings & FPS actions
  if (id === "slow242") {
    settings.combatSlow = !settings.combatSlow;
    applySettingsToRuntime(true);
    panel(active);
    return;
  }
  if (id === "haptic") {
    settings.haptics = !settings.haptics;
    applySettingsToRuntime(true);
    panel(active);
    return;
  }
  if (id === "motion") {
    settings.reducedFx = !settings.reducedFx;
    applySettingsToRuntime(true);
    panel(active);
    return;
  }
  if (id === "toggleHits") {
    settings.showHits=!settings.showHits;
    applySettingsToRuntime(true);
    if(active)panel(active);
    return;
  }
  if (id === "toggleFps") {
    settings.showFps = !settings.showFps;
    applySettingsToRuntime(true);
    if (active) panel(active);
    return;
  }
  if (id === "togglePerf") {
    settings.showPerf = !settings.showPerf;
    applySettingsToRuntime(true);
    if (active) panel(active);
    return;
  }
  if (id.startsWith("fps:")) {
    settings.fpsMode = id.slice(4);
    applySettingsToRuntime(true);
    panel("settings");
    return;
  }
  if (id.startsWith("qual:")) {
    settings.quality = id.slice(5);
    applySettingsToRuntime(true);
    panel("settings");
    return;
  }
  if (id.startsWith("diff:")) {
    const nextDiff = id.slice(5);
    const inArena = !!game?.arena;
    if (game) {
      const res = game.setDifficulty(nextDiff, inArena);
      if (!res.ok) {
        note(res.reason);
        panel(inArena ? "practice" : "settings");
        return;
      }
    }
    settings.difficulty = nextDiff;
    applySettingsToRuntime(true);
    const dp = getDifficultyPreset(nextDiff);
    if (inArena) {
      game.restartArena();
      note(`试剑难度已切换为「${dp.name}」（已重新生成目标）`);
      hud(true);
      return panel("practice");
    }
    note(`世界难度已切换为「${dp.name}」（生命×${dp.hpMult} · 奖励×${dp.rewardMult}）`);
    panel("settings");
    return;
  }
  if (id.startsWith("stickMode:")) {
    settings.stickMode = id.slice(10);
    applySettingsToRuntime(true);
    panel("settings");
    return;
  }
  if (id === "resetSettings") {
    settings = defaultSettings();
    applySettingsToRuntime(true);
    note("已恢复默认操作与画质设置");
    panel("settings");
    return;
  }

  // Arena actions
  if (id === "spar") {
    active = "";
    if (!storyGame) {
      save();
      storyGame = game;
      storyGame.stop();
    }
    close();
    game = new Game(JSON.parse(JSON.stringify(s)), events, {
      difficulty: settings.difficulty,
    });
    // The trial only shares its manual academy records, never the live fighter.
    game.s.academy244=s.academy244;
    game.s.potions = 3;
    game.setAttackBufferMs(settings.attackBufferMs);
    game.spar();
    document.body.classList.add("sparring");
    hud(true);
    return;
  }
  if (id === "leave" && storyGame) {
    active = "";
    close();
    game = storyGame;
    storyGame = null;
    view.reset();
    document.body.classList.remove("sparring");
    el("toast").hidden = true;
    hud(true);
    return;
  }
  if (storyGame && id === "close" && active === "score") return act("leave");
  if (storyGame && (id.startsWith("style:") || id.startsWith("rank:"))) {
    const w = game.arena.preview;
    if (id.startsWith("style:")) {
      w.vfxStyle = id.slice(6);
      game.onWeaponChange();
    } else {
      w.rarity = Number(id.slice(5));
      game.syncWeaponStyle();
    }
    hud(true);
    return panel("practice");
  }
  if (storyGame && id.startsWith("lesson:")) {
    if (game.startLesson(id.slice(7))) {
      active = "";
      close();
      hud(true);
    }
    return;
  }
  if (storyGame && id.startsWith("arenaMode:")) {
    const modeId = id.slice(10);
    if (game.setArenaMode(modeId)) {
      active = "";
      close();
      hud(true);
    }
    return;
  }
  if (storyGame && id === "arenaReset") {
    active = "";
    close();
    game.restartArena();
    hud(true);
    return;
  }
  if (storyGame && id === "resetDps") {
    game.resetArenaStats();
    note("试剑伤害统计已清零");
    hud(true);
    if (active === "practice") panel("practice");
    return;
  }
  if (storyGame && id === "practice") return panel("practice");
  if (storyGame && id === "settings") return panel("practice");
  if (storyGame && !["audio", "guide", "close", "resume"].includes(id)) return;

  if (id.startsWith("answer:") && active === "choice") {
    const [, key, step, answer] = id.split(":");
    close();
    game.advanceTale(key, +step, +answer);
    return;
  }
  if (id === "bounty") return panel("bounty");
  if (id.startsWith("bounty:")) {
    const [, verb, bid] = id.split(":");
    if (verb === "accept") {
      game.acceptBounty(bid);
      return panel("bounty");
    }
    if (verb === "cancel") {
      game.cancelBounty();
      return panel("bounty");
    }
    if (verb === "claim") {
      game.claimBounty(bid);
      return panel("bounty");
    }
    if (verb === "refresh") {
      game.refreshBounties();
      return panel("bounty");
    }
    if (verb === "go") {
      close();
      game.guide();
      return;
    }
  }
  if (id.startsWith("visit:") && active==="map") {
    if (!game.seekHome(id.slice(6))) return note("战斗结束后再出发吧");
    return close();
  }
  if(id==="guide"&&!active&&s.zone>=4)return act("route199");
  if (id.startsWith("track:") || id === "guide") {
    close();
    return game.guide(id.split(":")[1]);
  }

  // ===== 1.5.0 Hero Hub, Evolution, Talents, Companions, Awakening & Soundscape Actions =====
  if (id.startsWith("htab:")) {
    uiState.heroTab = id.slice(5);
    resetDialogScroll = true;
    invalidateHeroStage();
    return panel("hero");
  }
  if (id === "heroPoke") {
    const appId = Math.max(1, Math.min(5, Number(s?.dragon?.appearance) || 1));
    const gesture = previewRig.triggerGesture();
    const hasPet = isCompanionUnlocked(s, s?.pet ?? 0);
    uiState.pokeLine = pickPokeLine(gesture, appId, s?.pet ?? 0, hasPet);
    uiState.pokeAppearance = appId;
    const card = popup.querySelector(".rpg-stage-card");
    const sub = popup.querySelector(".rpg-stage-sub");
    if (sub) {
      sub.textContent = uiState.pokeLine;
      sub.dataset.line = uiState.pokeLine;
    }
    if (card) {
      card.dataset.gesture = gesture;
      card.dataset.gestureLabel = GESTURE_LABELS[gesture] || gesture;
      card.dataset.pokeCount = String((Number(card.dataset.pokeCount) || 0) + 1);
      card.classList.remove("poked");
      // Restart the subtle showcase pulse without re-rendering the canvas.
      void card.offsetWidth;
      card.classList.add("poked");
      clearTimeout(heroStage.pokeTimer);
      heroStage.pokeTimer = setTimeout(() => {
        if (card.isConnected) card.classList.remove("poked");
      }, 720);
    }
    sound(gesture === "yawn" ? 660 : 988, 0.16, 0.025);
    return;
  }
  if (id.startsWith("app:")) {
    const res = game.switchAppearance(Number(id.slice(4)));
    if (res?.ok) {
      // Appearance changed: clear stale dialogue so the new form's story line shows.
      uiState.pokeLine = "";
      uiState.pokeAppearance = 0;
      invalidateHeroStage();
    }
    hud(true);
    return panel("hero");
  }
  if (id === "doEvolve") {
    const res = game.evolve();
    if (res.ok) {
      uiState.pokeLine = "";
      uiState.pokeAppearance = 0;
      close();
      hud(true);
    } else {
      panel("hero");
    }
    return;
  }
  if (id.startsWith("evoTrial:")) {
    close();
    game.startEvolutionTrial(Number(id.slice(9)));
    hud(true);
    return;
  }
  if (id.startsWith("trackMat:")) {
    close();
    game.trackMaterial(id.slice(9));
    return;
  }
  if(id.startsWith("star220:")){
    if(active==="hero"){starAction220(game,uiState,id);save();hud(true);return panel("hero");}
    return;
  }
  if (id.startsWith("ttree:")) {
    uiState.talentTreeTab = id.slice(6);
    uiState.selectedTalent =
      uiState.talentTreeTab === "dragon"
        ? "dr_breath"
        : uiState.talentTreeTab === "guard"
          ? "gd_vitality"
          : "sw_mastery";
    return panel("hero");
  }
  if (id.startsWith("tselect:")) {
    uiState.selectedTalent = id.slice(8);
    return panel("hero");
  }
  if (id.startsWith("talloc:")) {
    game.allocateTalent(id.slice(7));
    hud(true);
    return panel("hero");
  }
  if (id === "treset") {
    game.resetTalents();
    hud(true);
    return panel("hero");
  }
  if (id.startsWith("tpreset:")) {
    game.switchTalentPreset(Number(id.slice(8)));
    hud(true);
    return panel("hero");
  }
  if (id.startsWith("soundClaim:")) {
    game.claimSoundReward(id.slice(11));
    hud(true);
    return panel("hero");
  }
  if (id.startsWith("ptab:")) {
    uiState.petTab = Number(id.slice(5));
    resetDialogScroll = true;
    return panel("pet");
  }
  if (id.startsWith("gift:")) {
    const [, pIdx, gid] = id.split(":");
    game.giveGift(Number(pIdx), gid);
    hud(true);
    return panel("pet");
  }
  if (id === "awTrack") {
    close();
    game.trackAwakening(true);
    return;
  }
  if (id.startsWith("awSide:")) {
    close();
    game.trackAwakeningSide(id.slice(7));
    return;
  }
  if (id.startsWith("awPuz:")) {
    const idx = Number(id.slice(6));
    sound([440, 523, 659, 880][idx] || 523, 0.35, 0.06);
    if (!game.solvePuzzleStep(idx)) {
      note("星盘顺序有误，请按星轨重新点亮");
      return panel("awPuzzle");
    }
    if (s.awakening?.puzzleDone) return;
    return panel("awPuzzle");
  }
  if (id.startsWith("awAns:")) {
    const [, stepStr, chStr] = id.split(":");
    const step = Number(stepStr);
    const ch = Number(chStr);
    const node = AWAKENING_NODES[step];
    close();
    if (game.advanceAwakening(step, ch) && node) {
      const lines = typeof node.lines === "function" ? node.lines(s.awakening) : node.lines;
      if (lines) talk(lines);
    }
    hud(true);
    return;
  }

  // Gear panel actions
  if(active==="gear"&&id==="wake219"){
    if(awaken219(s,selectedGearId)){game?.onWeaponChange?.(); save(); note("武器觉醒 · 潮痕流光");}
    return panel("gear");
  }
  if(active==="forge217"&&id==="demo217")return demo217();
  if(active==="forge217" && /^(fg|fit)217:[0-5](:[0-5])?$/.test(id)){
    const [op,w,d]=id.split(":");
    if(op==="fit217"&&setInlay(s,+w,+d))save();
    return panel("forge217",{form:+w,skin:d===undefined?undefined:+d});
  }
  if (id.startsWith("gpick:")) {
    selectedGearId = id.slice(6);
    return panel("gear");
  }
  if (id.startsWith("gequip:")) {
    if (changeBuild(s, equipItem, id.slice(7))) {
      game?.onWeaponChange?.();
      save();
      note("已穿戴装备");
    }
    return panel("gear");
  }
  if (id.startsWith("gunequip:")) {
    changeBuild(s, unequipSlot, id.slice(9));
    game?.onWeaponChange?.();
    save();
    return panel("gear");
  }
  if (id.startsWith("glock:")) {
    const locked = toggleLock(s, id.slice(6));
    save();
    note(locked ? "已锁定装备" : "已解除锁定");
    return panel("gear");
  }
  if (id.startsWith("genh:")) {
    const r = changeBuild(s, enhanceItem, id.slice(5));
    note(r.ok ? `强化成功 +${r.item.enhance}` : r.reason);
    if (r.ok) save();
    return panel("gear");
  }
  if (id.startsWith("gref:")) {
    const r = changeBuild(s, refineItem, id.slice(5));
    note(r.ok ? `精炼成功 [精${r.item.refine}]` : r.reason);
    if (r.ok) save();
    return panel("gear");
  }
  if (id.startsWith("gsalv:")) {
    const r = salvageItem(s, id.slice(6));
    if (r.ok) {
      if (selectedGearId === id.slice(6)) selectedGearId = null;
      save();
      note(`已分解 · 获得 ${r.coins} 金币 / ${r.dust} 星尘`);
    } else note(r.reason);
    return panel("gear");
  }
  if (id.startsWith("gsave:")) {
    saveLoadout(s, Number(id.slice(6)));
    save();
    note("已保存当前配装方案");
    return panel("gear");
  }
  if (id.startsWith("gload:")) {
    changeBuild(s, applyLoadout, Number(id.slice(6)));
    game?.onWeaponChange?.();
    save();
    note("已切换配装方案");
    return panel("gear");
  }
  if (id.startsWith("gclaim:")) {
    const r = claimMailboxItem(s, id.slice(7));
    note(r.ok ? `已领取「${r.item.name}」` : r.reason);
    if (r.ok) save();
    return panel("gear");
  }
  if (id.startsWith("gcheck:")) {
    const gid = id.slice(7);
    if (selectedSalvageIds.has(gid)) selectedSalvageIds.delete(gid);
    else if (canSalvage(s, gid).ok) selectedSalvageIds.add(gid);
    return panel("gear");
  }
  if (id === "gselall") {
    const filtered = filterGear(ensureGear(s).bag, gearFilter, s);
    for (const it of filtered) {
      if (canSalvage(s, it.id).ok) selectedSalvageIds.add(it.id);
    }
    return panel("gear");
  }
  if (id === "gselclear") {
    selectedSalvageIds.clear();
    return panel("gear");
  }
  if (id === "gsalvbatch") {
    const r = salvageBatch(s, Array.from(selectedSalvageIds));
    if (r.ok) {
      for (const removedId of r.ids) {
        selectedSalvageIds.delete(removedId);
        if (selectedGearId === removedId) selectedGearId = null;
      }
      save();
      note(
        `已批量分解 ${r.count} 件装备 · 获得 ${r.coins} 金币 / ${r.dust} 星尘` +
          (r.skipped ? `（跳过 ${r.skipped} 件保护装备）` : ""),
      );
    } else note(r.reason);
    return panel("gear");
  }
  if (id.startsWith("gsalvrar:")) {
    const maxR = Number(id.slice(9));
    const r = salvageByRarity(s, maxR);
    if (r.ok) {
      for (const removedId of r.ids) {
        selectedSalvageIds.delete(removedId);
        if (selectedGearId === removedId) selectedGearId = null;
      }
      save();
      note(
        `已一键分解 ${r.count} 件装备 · 获得 ${r.coins} 金币 / ${r.dust} 星尘` +
          (r.skipped ? `（跳过 ${r.skipped} 件保护装备）` : ""),
      );
    } else note(r.reason);
    return panel("gear");
  }
  if (id === "gfilt:salv") {
    gearFilter.onlySalvageable = !gearFilter.onlySalvageable;
    return panel("gear");
  }
  if (id === "gfilt:reset") {
    gearFilter = defaultGearFilter();
    return panel("gear");
  }

  if (/^pier[012]$/.test(id)) {
    if (!ready || inChallenge()) return note("战斗结束后再去钓鱼吧");
    close();
    if (s.zone !== 3) game.change(3);
    game.go(game.objects.find((o) => o.id === "fish" + id.at(-1)));
    return;
  }
  if (id === "audio") {
    scene.film.sound = mute();
    if (scene.film.active) scene.film.video.muted = !scene.film.sound;
    text("audio", scene.film.sound ? "♫" : "×");
    return;
  }
  sound(738, 0.12, 0.022);
  if (id === "close") return close();
  if (id === "next") return advance();
  if (id === "localExit") {
    const gate = game.nearby();
    if (!active && !scene.running && gate?.trail) game.interact(gate);
    return;
  }
  if (["use", "garden", "chest"].includes(id)) {
    close();
    if (id === "use") return game.interact();
    const o = game.objects.find((o) => o.id === id);
    if (o) game.go(o);
    else note("稍等一下，新的目标就会出现");
    return;
  }
  if (id.startsWith("warp")) {
    if(!canWarp(s,+id.at(-1))||inChallenge())return note("此刻无法传送");
    close();
    return game.change(+id.at(-1));
  }
  if (/^slot[1-6]$/.test(id)) {
    save();
    if((writingFailed||outdated)&&!confirm("当前进度无法写入。确定要放弃未保存的进度并切换吗？"))return;
    close();
    const n=+id.at(-1);
    if(read(n)===null)return location.assign("./index.html?menu=load&new="+n);
    if (!start(n)) panel("settings");else resume230();
    return;
  }
  if (id === "revive") {
    close();
    return game.revive();
  }
  if (id === "export") {
    const a = document.createElement("a"),
      url = URL.createObjectURL(
        new Blob([JSON.stringify(s)], { type: "application/json" }),
      );
    a.href = url;
    a.download = "铃谷纪行-" + slot + "-" + Date.now() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return;
  }
  if (id === "import") return el("file").click();
  if (id === "fullscreen") {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen)
      document.documentElement
        .requestFullscreen()
        .catch(() => note("可从浏览器添加至主屏幕"));
    else note("请使用浏览器的添加至主屏幕功能");
    return;
  }
  if (id === "reel") {
    const result = reelFish(
      s,
      spot,
      motion(spot, (performance.now() - startTime) / 1000),
    );
    if (result) {
      game.reward(result.xp, result.gold);
      game.onFishCatch(result);
      fxAudio("loot");
    }
    show(
      "caught",
      '<section class="dialog"><h2>' +
        (result ? "钓到了 · " + fish[result.i] : "它逃走啦") +
        "</h2><p>" +
        (result
          ? fishArt(result.i) +
            "　金币 +" +
            result.gold +
            "　经验 +" +
            result.xp +
            "　鲜鱼餐 +1" +
            (result.i === 4 ? "　星矿 +1" : "")
          : "等浮标进入青色区域再收线。") +
        "</p>" +
        btn("fish" + spot, "再钓一次", true) +
        " " +
        btn("album", "图鉴") +
        " " +
        btn("close", "离开") +
        "</section>",
    );
    return;
  }
  if (
    ["sword", "meal", "brew", "feed", "heal", "t0", "t1", "t2"].includes(id)
  ) {
    const result = game.use(id);
    if (result === 5 || result === 10) {
      const line = bonds[s.pet][result === 5 ? 1 : 2];
      return talk(
        [
          [s.pet ? "b" : "f", line],
          [
            "n",
            result === 10
              ? "羁绊圆满 · 伙伴技能冷却缩短"
              : s.pet
                ? "领悟风之歌 · 治疗会重置闪避"
                : "领悟双重狐火 · 追加一次攻击",
          ],
        ],
        () => panel("pet"),
      );
    }
    if (result)
      note(
        {
          sword: "星霜剑强化成功 · 攻击 +6",
          brew: "绯红药水 +1",
          meal: "伙伴羁绊提升",
          feed: "伙伴羁绊 +1",
          heal: "生命恢复",
        }[id] || "天赋已提升",
      );
    return panel(active);
  }
  if (id === "pet1" || id === "pet0") {
    s.pet = Number(id.at(-1));
    game.refresh();
    save();
    return panel("pet");
  }
  if (id.startsWith("wish")) {
    game.wish(+id.at(-1));
    close();
    return;
  }
  if (id === "listen") {
    [0, 2, 1, 2].forEach((v, i) =>
      sound([440, 554, 659][v], 0.6, 0.07, 1, i * 0.48),
    );
    return;
  }
  if (id.startsWith("note")) {
    const i = +id.at(-1);
    sound([440, 554, 659][i], 0.5, 0.08);
    if (!game.tune(i)) note("音符错啦，从头试试");
    if (s.stage === 7) close();
    else panel("tune");
    return;
  }
  panel(id);
}

el("file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  e.target.value = "";
  const i = slots.find((i) => read(i)===null);
  if (!i) return note("没有空存档位，不会覆盖已有进度");
  try {
    if (f.size > 2500000||intent.guest||outdated||writingFailed) throw Error();
    const val = parseSave(await f.text());
    if (read(i)!==null) throw Error();
    save();if(outdated||writingFailed)throw Error();
    close();
    if(!start(i,val,null)||writingFailed)throw Error();
    resume230();
    note("已导入存档 " + i);
  } catch {
    note("请选择有效的铃谷纪行备份");
  }
};

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]");
  if (b) act(b.dataset.action);
  else if (e.target === popup && active !== "ko") {
    if (active === "talk") advance();
    else close();
  }
});

// Live settings sliders inside Settings modal
document.addEventListener("input", (e) => {
  const keyName = e.target?.dataset?.setting;
  if (!keyName) return;
  settings[keyName] = Number(e.target.value);
  applySettingsToRuntime(true);
  const label = e.target.previousElementSibling?.querySelector("b");
  if (label) {
    if (keyName === "attackBufferMs") {
      label.textContent = label.textContent.replace(
        /\(\d+ms\)/,
        `(${Math.round(settings[keyName])}ms)`,
      );
    } else {
      const pct = Math.round(settings[keyName] * 100);
      label.textContent = label.textContent.replace(/\(\d+%\)/, `(${pct}%)`);
    }
  }
});

// Equipment filter dropdowns inside Gear panel
document.addEventListener("change", (e) => {
  const keyName = e.target?.dataset?.gearFilter;
  if (!keyName || active !== "gear") return;
  gearFilter[keyName] = e.target.value;
  panel("gear");
});

// Desktop hover tooltip for equipment affixes & details
popup.addEventListener("pointerover", (e) => {
  if (active !== "gear" || e.pointerType === "touch") return;
  const host = e.target.closest?.("[data-gear-id]");
  if (!host) return;
  showGearTip(host.dataset.gearId, host.dataset.gearScope, e.clientX, e.clientY);
});
popup.addEventListener("pointermove", (e) => {
  if (active !== "gear" || e.pointerType === "touch") return;
  const host = e.target.closest?.("[data-gear-id]");
  if (!host) {
    hideGearTip();
    return;
  }
  showGearTip(host.dataset.gearId, host.dataset.gearScope, e.clientX, e.clientY);
});
popup.addEventListener("pointerout", (e) => {
  if (active !== "gear") return;
  const toHost = e.relatedTarget?.closest?.("[data-gear-id]");
  if (!toHost) hideGearTip();
});
popup.addEventListener(
  "scroll",
  () => {
    hideGearTip();
  },
  true,
);

function direction() {
  return {
    x:
      inputCtrl.joy.x +
      Number(!!(keys.KeyD || keys.ArrowRight)) -
      Number(!!(keys.KeyA || keys.ArrowLeft)),
    y:
      inputCtrl.joy.y +
      Number(!!(keys.KeyS || keys.ArrowDown)) -
      Number(!!(keys.KeyW || keys.ArrowUp)),
  };
}

function pick(e) {
  if (active || !ready || scene.running || game.crossing) return;
  const q = view.screen(e.clientX, e.clientY);
  if(game.parade?.pick(q))return;
  const o = [...game.objects, ...game.mobs].find(
    (o) =>
      Math.abs(q.x - o.x) < o.size * 0.54 &&
      q.y >= o.y - o.size - 26 &&
      q.y <= o.y + 13,
  );
  if (!o && e.pointerType === "mouse" && Math.hypot(q.x-game.p.x,q.y-game.p.y+69)<29 &&
      !game.inCombat() && !game.p.drawn && !game.p.flying && !game.p.mounted && !game.p.run) {
    view.rig.triggerGesture("touchHorn");
    return;
  }
  game.go(o ? game.primarySite(o) : q, !!o);
}

const inputCtrl = new MultiTouchController({
  stickEl: el("stick"),
  knobEl: $("#stick div"),
  zoneEl: el("stick-zone"),
  sceneEl: el("scene"),
  buttons: [...document.querySelectorAll("[data-game]")],
  getSettings: () => settings,
  isBlocked: () => !ready || !!active,
  canCharge: () => false,
  onCommand: (cmd, dir) => {
    if (!scene.running) game?.command(cmd, dir || direction());
  },
  onPick: pick,
  onAwaken: awaken,
});
inputCtrl.bind();

window.addEventListener("pointermove",e=>{
  if(ready&&!active&&view?.rig&&game?.p&&e.pointerType==="mouse"){
    const pt=view.screen(e.clientX,e.clientY);
    view.rig.lookAt?.(pt.x-game.p.x,pt.y-game.p.y+66);
  }
});
window.onkeydown = (e) => {
  if (!ready) return;
  const mod=e.ctrlKey||e.altKey||e.metaKey;
  if(prologue){if(!mod){e.preventDefault();prologue.key(e.code,e.repeat);}return;}
  if(!mod&&!active&&!storyGame&&e.code==="KeyP"&&e.shiftKey){e.preventDefault();if(!e.repeat)act("journal230");return;}
  const k=active||festivalGame||mod?e.code:s?.sky?.keymap[e.code]||e.code;
  if(!mod&&!active&&!scene.running&&dojo241.key(game,k,e.repeat)){e.preventDefault();return;}
  if(!mod&&!active&&k==="KeyQ"&&huntZone(game)){
    e.preventDefault();if(!e.repeat)aimHunt(game.duel.lord);return;
  }
  if(!mod&&k==="F9"&&(!active||active==="roads211"&&roam&&!roam.map&&!roam.wander.mode&&!roam.veil.busy&&!roam.extra)){
    e.preventDefault();
    if(!e.repeat)document.body.classList.toggle("hudHidden217");
    return;
  }
  if(!mod&&active==="spirits"&&k==="Escape"&&spiritRoom?.tour){e.preventDefault();spiritRoom.stopTour();return;}
  if(!mod&&active==="spirits"&&((s.sky.keymap[e.code]||k)==="F8"||k==="Space"||k.startsWith("Arrow"))){
    e.preventDefault();
    if(!e.repeat){
      if(k==="Space")act("sp:demo");
      else if(k.startsWith("Arrow"))act("sp:pick:"+((spiritRoom.i+(k==="ArrowLeft"||k==="ArrowUp"?4:1))%5));
      else close();
    }
    return;
  }
  if(!mod&&(active==="opening2"||active==="roads211")&&k==="F8"){e.preventDefault();if(!e.repeat)act("sp:open");return;}
  if(!mod&&active==="roads211"&&roam){
    e.preventDefault();roam.key(k,e.repeat);return;
  }
  if(!mod&&active==="river21"&&river){
    e.preventDefault();
    river.key(k,e.repeat);return;
  }
  if(!mod&&!festivalGame&&!scene.running&&!game.ko){
    if((!active||active==="opening2")&&(k==="F6"||k==="F7"||(active==="opening2"&&(k==="Enter"||k==="Space"||k==="KeyM")))){
      e.preventDefault();if(!e.repeat)act(k==="F7"?"diary":k==="F6"?"hanabi":k==="KeyM"?"world":"overland");return;
    }
    if(e.repeat&&(k==="Tab"||active==="scene2")){e.preventDefault();return;}
    if(!e.repeat&&cloudKey(cloudEnv(),k,e)){e.preventDefault();awaken();return;}
  }
  if(active==="onsen"&&bath){
    if(k==="Space")e.preventDefault();
    if(!e.repeat)bath.key(k);
    return;
  }
  if(active==="atlas"&&k==="KeyM"){if(!e.repeat)close();return;}
  if (active==="spring" && spring) {
    if(k==="F4" && !e.altKey && spring.page==="den"){e.preventDefault();if(!e.repeat)close();return;}
    if(e.target.id==="sp-by"){
      if(!e.isComposing && (k==="Escape" || k==="Enter")){
        e.preventDefault();
        spring.act("sign");
      }
      return;
    }
    if(k==="Tab" || (k==="Enter" && !e.repeat && e.target.matches?.("#lunar button:focus-visible")))return;
    if(k==="Space"||k==="Enter"||k==="Escape"||k==="F3"||k.startsWith("Arrow")) e.preventDefault();
    if(!e.repeat){awaken();spring.key(k);}
    return;
  }
  if (active==="festival" && festival) {
    if (k==="Tab" || (k==="Enter" && e.target.matches?.("#popup :is(button,a):focus-visible"))) return;
    if (k==="Space" || k.startsWith("Arrow") || k==="Enter" || k==="Escape") e.preventDefault();
    if (!e.repeat) { awaken(); festival.key(k); }
    return;
  }
  if (k === "Space" || k.startsWith("Arrow")) e.preventDefault();
  if (e.repeat) return;
  awaken();
  if (active) {
    if (active==="cottage" && hearth) {
      if (k==="KeyZ") return act("photo");
      if (k==="Enter" && !hearth.sheet) e.preventDefault();
      return hearth.key(k);
    }
    if (active==="photo" && (k==="Space" || k==="KeyH")) {
      e.preventDefault();
      return studio.act(k==="KeyH"?"hide":"snap");
    }
    if (active.startsWith("fish") && k === "Space") act("reel");
    else if (active === "talk" && ["Space", "Enter", "KeyF"].includes(k)) {
      e.preventDefault();
      advance();
    } else if (k === "Escape" && active !== "ko" && active !== "talk") close();
    return;
  }
  if(game.parade?.key(k)){e.preventDefault();return;}
  if(festivalGame && k==="Escape"){e.preventDefault();return pauseNian();}
  if(festivalGame && !combatKeys[k] && !["KeyA","KeyD","KeyW","KeyS"].includes(k) && !k.startsWith("Arrow"))return;
  if(!scene.running&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
    if(k==="KeyR"&&!festivalGame){e.preventDefault();return act("school241");}
    if(k==="Equal"){e.preventDefault();if(!e.repeat)act("sp:bond");return;}
    if(k==="F8"){e.preventDefault();return act("sp:open");}
    if(k==="BracketLeft"||k==="BracketRight")return act("weapon199:"+(k==="BracketLeft"?4:5));
    if(/^Digit[4-7]$/.test(k))return act("weapon199:"+(+k.at(-1)-4));
    if(k==="Digit8"||k==="Digit9")return act("play199:"+k.at(-1));
    if(k==="Escape"&&(game.crossing||game.run199))return act("route199");
    if(k==="KeyQ"&&s.zone>=4)return act("route199");
  }
  if(!scene.running && (k==="F4"||k==="Digit1"||k==="Digit2"||k==="Digit3")){
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();return act(k==="F4"?"bond":k==="Digit1"?"cuddle":k==="Digit2"?"ride":"pair");
  }
  if(k==="F3" && !scene.running && s.zone===0){e.preventDefault();return act("spring");}
  if(k==="F2" && !scene.running && s.zone===0) return act("festival");
  if(k==="KeyP" && !scene.running) {
    return openRoad(null,"walk",ports.room);
  }
  if(k==="KeyE" && !scene.running){
    const o=game.nearby();
    if(o?.trail||o?.home||o?.road||o?.sky||o?.saga||o?.id==="spring")return game.interact(o);
  }
  keys[k] = true;
  const action = combatKeys[k];
  if (scene.running && (action || k === "KeyT")) return;
  if (k === "KeyT" && s.zone === 0 && !storyGame) return act("spar");
  if (action) game.command(action, direction());
  else
    act(
      {
        KeyF: "use",
        KeyM: "map",
        KeyZ: "photo",
        KeyB: "bag",
        KeyC: "hero",
        KeyE: "gear",
        Escape: "settings",
        KeyQ: "guide",
      }[k],
    );
};
window.onkeyup = (e) => {
  if(prologue)delete prologue.keys[e.code];
  if(roam){delete roam.keys[e.code];roam.extra?.up240?.(e.code);}
  if(river)delete river.keys[e.code];
  spring?.release(e.code);
  festival?.release(e.code);
  if(hearth) delete hearth.keys[e.code];
  const keyUp=festivalGame?e.code:(s?.sky?.keymap[e.code]||e.code);
  keys[keyUp] = false;
  if (keyUp === "KeyL" && !active && ready && !scene.running) {
    game?.command("flowRelease", direction());
  }
};
window.onblur = ()=>{if(game?.flow241)game.flow241.extreme.pending=null;game?.flow241?.weave.drop();if(prologue)prologue.keys={};resetInput();pauseNian();};
window.onresize = () => {
  view.resize();
  inputCtrl.refreshLayoutCache();
  invalidateHeroStage();
};
window.addEventListener("orientationchange", () => {
  resetInput();
  invalidateHeroStage();
  setTimeout(() => {
    view.resize();
    inputCtrl.refreshLayoutCache();
    invalidateHeroStage();
  }, 60);
});
window.visualViewport?.addEventListener("resize", invalidateHeroStage);
window.onpagehide = () => {
  scene.film.pause();
  resetInput();
  if(roam)roam.save();else save();
};
document.onvisibilitychange = () => {
  resetInput();
  if(roam)roam.save();else save();
  if (document.hidden) {
    pauseNian();
    scene.film.pause();
    suspendAudio();
    pacer.resetClock(null);
  } else {
    awaken();
    invalidateHeroStage();
    pacer.resetClock(performance.now());
  }
};

const mini = el("miniMap").getContext("2d");
let lastHudKey = "";
let lastMini = 0;

// The launcher and execute windows can be shorter than 200 ms. Bypass the normal 65 ms
// HUD throttle and only write to the DOM on state/ring changes.
let lastExecRingDeg = -1;
function updateOpening(player) {
  el("attack").classList.toggle("recover", !!player.preciseReady);
  const opening = view.opening;
  const label = player.follow === "air" && !player.airDive ?
    (player.airExtra >= 2 ? "下劈" : "加斩") : opening ? "追击"
    : player.buff && !player.cast && !player.attack && !player.dash && !player.flying && !player.dragonForm ? "瞬反" : "";
  const badge = el("opening");
  if (badge.textContent !== label) {
    badge.textContent = label;
    badge.hidden = !label;
    el("attack").classList.toggle("opportunity", !!label);
    el("attack").classList.toggle("counter-ready", label === "瞬反");
    el("attack").setAttribute("aria-label", label || "普通攻击");
  }
  const execBtn = el("execute");
  if (execBtn) {
    const execT = !scene.running ? view.execTarget : null;
    const showExec = !!execT;
    if (execBtn.hidden === showExec) {
      execBtn.hidden = !showExec;
      if (!showExec) {
        lastExecRingDeg = -1;
        inputCtrl.releaseButton("execute");
      } else if (!settings.reducedFx) {
        execBtn.classList.remove("exec-pop");
        void execBtn.offsetWidth;
        execBtn.classList.add("exec-pop");
      }
    }
    if (showExec) {
      const ratio = Math.max(0, Math.min(1, execT.broken / (execT.brokenMax || 2)));
      const deg = Math.round(ratio * 360);
      if (deg !== lastExecRingDeg) {
        lastExecRingDeg = deg;
        execBtn.style.setProperty("--exec-ring", deg + "deg");
      }
    }
  }
}

let lastRankEventId = -1;
let lastFeedId = -1;
function textNian(cue,n){
  const name=n.label+"　·　"+Math.ceil(100*n.boss.hp/n.boss.max)+"%";
  if(cue.firstChild.textContent!==name)cue.firstChild.textContent=name;
  const hint=n.aligned&&n.action==="aim"?"爆竹已对齐，等红线锁定再闪":n.hint;
  if(cue.children[1].textContent!==hint)cue.children[1].textContent=hint;
  cue.lastChild.style.transform="scaleX("+Math.max(0,1-n.progress).toFixed(3)+")";
  if(cue.dataset.act!==n.action)cue.dataset.act=n.action;
}
let expanded230=false;
function hud(force = false) {
  dojo241.sync(game,!!active,scene.running);
  game.lite241=settings.reducedFx||view?.vfx?.lite;
  hud241(game,keyLabel);
  const sCur = game.s;
  const player = game.p,
    a1 = game.arena;
  const novice=!!(sCur.journey230?.choice&&sCur.stage<4&&!sCur.zone&&!a1&&!game.nian&&!game.duel&&!game.parade&&!game.traverse2&&!game.run199);
  el("hud").classList.toggle("quiet230",novice&&!expanded230);
  el("expand230").hidden=!novice;
  if(novice)text("expand230",expanded230?"收起":"更多");
  const full = player.energy >= 100;
  const den=sCur.spirits;
  el("spiritHud").hidden=!!(game.nian||game.parade||a1||game.run199||game.crossing||game.traverse2||game.trial||game.evoTrial||game.room2);
  el("spSkill").hidden=true;
  const unionBar=el("fusion218");
  unionBar.hidden=den.active<0;
  if(den.active>=0){
    const pct=den.resonance;
    text("fusion218",(pct===100?UNIONS[den.active].name:"共鸣 "+pct+"%")+"　自动");
    const shield=game.guard218>0?game.shield218:0;
    if(unionBar.dataset.ward!==String(shield)){
      unionBar.dataset.ward=shield;
      unionBar.title=shield>0?"护主结界 · 剩余吸收 "+shield+" 伤害":"命中、灵技或完美闪避积累共鸣";
    }
    if(unionBar.dataset.percent!==String(pct)){
      unionBar.dataset.percent=pct;
      unionBar.style.setProperty("--res",pct+"%");
    }
  }
  document.body.classList.toggle("inFusion218",!!game.fusion218);
  if(den.active>=0)text("spSkill",FOUR[den.active].move+"　"+(den.cd>0?Math.ceil(den.cd)+" s":keyLabel(sCur,"Backquote")));
  const replay=game.echo2;
  el("cloudKey").hidden=el("echoKey").hidden=!!(game.nian||game.parade||a1||game.run199||game.crossing);
  if(replay)text("echoKey",replay.cool>0?"回响 · "+Math.ceil(replay.cool)+" s":"时之回响　"+keyLabel(sCur,"Digit0"));

  if(game.nian){
    const n=game.nian, cue=el("nian-cue");
    textNian(cue,n);
  }

  // Immediate combat-critical indicators
  const r = player.rating, grade = ranks[r.rank];
  const combo = player.comboHits > 1 && player.streak > 0;
  const chainEl = el("chain");
  const gradeEl = el("style-grade");
  chainEl.hidden = !grade && !combo && !r.bonusTime && !r.feed;
  el("style-hits").hidden = !combo;
  gradeEl.hidden = !grade;
  if (grade) {
    if (el("style-letter").textContent !== grade[0]) {
      text("style-letter", grade[0]);
      text("style-name", grade[1]);
      chainEl.dataset.grade = grade[0];
    }
    if (r.rankEventId !== lastRankEventId) {
      lastRankEventId = r.rankEventId;
      if (!settings.reducedFx) {
        gradeEl.classList.remove("style-up", "style-awaken", "style-drop");
        void gradeEl.offsetWidth;
        if (r.rankDelta < 0) gradeEl.classList.add("style-drop");
        else if (r.rank >= 3) gradeEl.classList.add("style-awaken");
        else gradeEl.classList.add("style-up");
      }
    }
    const next = ranks[r.rank + 1];
    const portion = next ? Math.max(0, Math.min(1, (r.points - grade[2]) / (next[2] - grade[2]))) : 1;
    el("style-fill").style.transform = "scaleX(" + portion.toFixed(3) + ")";
    const decayEl = el("style-decay");
    if (decayEl) {
      const lifeRatio = Math.max(0, Math.min(1, r.life / STYLE_DECAY_SECONDS));
      decayEl.style.transform = "scaleX(" + lifeRatio.toFixed(3) + ")";
      decayEl.classList.toggle("low", r.life < 1.15);
    }
    const fadeOp = r.life < 1.2 ? Math.max(0.28, 0.28 + (r.life / 1.2) * 0.72) : 1;
    gradeEl.style.opacity = fadeOp.toFixed(2);
  } else {
    lastRankEventId = r.rankEventId || 0;
  }
  const feedEl = el("style-feed");
  if (feedEl) {
    feedEl.hidden = !r.feed;
    if (r.feed) {
      if (r.feed.id !== lastFeedId) {
        lastFeedId = r.feed.id;
        feedEl.textContent = formatRatingFeed(r.feed);
        feedEl.classList.toggle("hurt", r.feed.delta < 0);
        feedEl.classList.toggle("high", r.feed.delta >= 12);
        if (!settings.reducedFx) {
          feedEl.classList.remove("feed-pop");
          void feedEl.offsetWidth;
          feedEl.classList.add("feed-pop");
        }
      }
      feedEl.style.opacity = Math.min(1, r.feed.timer * 1.4).toFixed(2);
    }
  }
  el("style-bonus").hidden = !r.bonusTime;
  if (r.bonusTime) text("style-bonus", "经验 +" + r.bonus + " · 星矿 +" + r.ore);
  text("comboNum", player.comboHits);
  el("skill").classList.toggle("charged", full);
  el("skill").style.setProperty("--energy", player.energy * 3.6 + "deg");
  el("mana").hidden = !a1 && !player.energy;
  text("mana", full ? "必杀" : player.energy + "%");
  el("attack").classList.toggle("charging", !!player.charging);
  for (const [id, value] of [
    ["dash", player.cool],
    ["skill",game.kLock241>0?game.kLock241:full ? 0 : player.skill],
  ]) {
    const str = value > 0 ? value.toFixed(1) : "";
    const node = $("#" + id + " strong");
    if (node.textContent !== str) node.textContent = str;
  }

  text("spellKey", keyLabel(sCur,"KeyK"));
  for (const id of artIds) {
    const button = el(id),
      left = player.cooldowns[id],
      a = arts[id];
    const remaining = left > 0 ? (Math.ceil(left * 10) / 10).toFixed(1) : "";
    const label = button.querySelector("strong");
    if (label.textContent !== remaining) {
      label.textContent = remaining;
      label.style.setProperty("--cd", ((360 * left) / a.cd).toFixed(1) + "deg");
    }
    button.classList.toggle("hungry", !left && player.energy < a.cost);
    button.classList.toggle("lit", id === "guard" && player.shield > 0);
  }

  // Collapse non-essential bottom menu while actively fighting
  const inCombat = !!(
    game.flow241.cast || a1 ||
    (game.mobs.length &&
      (player.chain > 0 || player.streak > 0 || player.attack > 0))
  );
  desktopHud(game,inCombat);
  journeyHud(game,inCombat);
  document.body.classList.toggle("in-combat", inCombat);

  // Stage 3-5 & Companion Combo contextual HUD buttons (only visible once unlocked)
  const dAbHud = dragonAbilities(sCur);
  const flyBtn = el("fly");
  if (flyBtn) {
    flyBtn.hidden = !dAbHud.canFly;
    if (dAbHud.canFly) {
      flyBtn.classList.toggle("active", !!player.flying);
      const fs = flyBtn.querySelector("strong");
      const txt = player.flying ? Math.round(player.flyStamina || 0) + "" : "";
      if (fs && fs.textContent !== txt) fs.textContent = txt;
    }
  }
  const breathBtn = el("breath");
  if (breathBtn) {
    breathBtn.hidden = !dAbHud.dragonBreath;
    if (dAbHud.dragonBreath) {
      const left = player.breathCool || 0;
      const str = left > 0 ? (Math.ceil(left * 10) / 10).toFixed(1) : "";
      const bs = breathBtn.querySelector("strong");
      if (bs && bs.textContent !== str) {
        bs.textContent = str;
        bs.style.setProperty("--cd", ((360 * left) / 10).toFixed(1) + "deg");
      }
      breathBtn.classList.toggle("hungry", !left && player.energy < 20);
    }
  }
  const avBtn = el("avatar");
  if (avBtn) {
    avBtn.hidden = !dAbHud.dragonAvatar;
    if (dAbHud.dragonAvatar) {
      const readyAv = (player.avatarCharge || 0) >= 100 && !(player.dragonForm > 0);
      avBtn.classList.toggle("ready", readyAv);
      const as = avBtn.querySelector("strong");
      const txt =
        player.dragonForm > 0
          ? player.dragonForm.toFixed(1)
          : readyAv
            ? ""
            : Math.floor(player.avatarCharge || 0) + "%";
      if (as && as.textContent !== txt) as.textContent = txt;
    }
  }
  const cbBtn = el("combo");
  if (cbBtn) {
    const skyParty=sCur.sky.saga.party>=0&&!game.nian&&!a1;
    const comboOn = skyParty||isComboUnlocked(sCur, sCur.pet);
    cbBtn.hidden = !comboOn;
    if (comboOn) {
      const left = player.comboCool || 0;
      const readyCb = !left && (player.comboCharge || 0) >= (skyParty?60:100);
      cbBtn.classList.toggle("ready", readyCb);
      const cs = cbBtn.querySelector("strong");
      const txt =
        left > 0
          ? (Math.ceil(left * 10) / 10).toFixed(1)
          : readyCb&&(!skyParty||player.comboCharge>=100)
            ? ""
            : Math.floor(player.comboCharge || 0) + "%";
      if (cs && cs.textContent !== txt) {
        cs.textContent = txt;
        cs.style.setProperty("--cd", ((360 * left) / 18).toFixed(1) + "deg");
      }
    }
  }

  const friend=el("kin"),pet=sCur.nian;
  friend.hidden=!!(a1||game.nian||game.parade||game.trial||game.evoTrial||game.ko||(!pet.wins&&sCur.zone!==0));
  if(!friend.hidden){
    const remain=Math.ceil(pet.pairCd);
    const sig=pet.bond+":"+pet.follow+":"+!!player.mounted+":"+remain+":"+!!inCombat;
    if(friend.dataset.sig!==sig){
      friend.dataset.sig=sig;
      const ready=!!(pet.wins&&pet.follow);
      el("kin-main").title=pet.wins?"看望小年兽 · F4":"万物有灵 · 认识小年兽 · F4";
      text("kin-title",!pet.wins?"万物有灵":ready?"小年兽":"回窝看它");
      el("kin-main").hidden=inCombat;
      el("kin-hug").hidden=!ready||inCombat;
      el("kin-ride").hidden=!ready||inCombat||pet.bond<90;
      text("kin-travel",player.mounted?"下骑":"骑乘");
      el("kin-pair").hidden=!ready||pet.bond<30;
      text("kin-cd",remain?remain+" 秒":"合击");
      el("kin-pair").classList.toggle("ready",!remain);
    }
  }
  const dpsBox = el("dps-hud");
  if (dpsBox) {
    dpsBox.hidden = !a1 || !!a1.lesson;
    if (a1 && !a1.lesson) {
      const d = game.arenaDps();
      const dpsHtml = `DPS <b>${d.dps}</b> · 最高 <b>${d.maxHit}</b> · 连击 <b>${d.maxCombo}</b> · <b>${d.combatTime.toFixed(1)}s</b> <button class="dps-reset" data-action="resetDps" type="button">↺</button>`;
      if (dpsBox.dataset.sig !== dpsHtml) {
        dpsBox.dataset.sig = dpsHtml;
        dpsBox.innerHTML = dpsHtml;
      }
    }
  }

  // Dirty-checked non-critical HUD fields
  const a = stats(sCur),
    o = game.nearby(),
    n = sCur.stage,
    boss = game.duel?.lord || game.mobs.find((m) => m.type === 3 || m.type === 8),
    mailCnt = sCur.gear?.mailbox?.length || 0;

  const sky = weatherAt(sCur);
  const stars=!a1 && hasShower(sCur);

  const blockedExit = !!(o?.trail && game.homeBlocked());
  const lesson = a1?.lesson;
  const progress = lesson && lessonProgress(lesson);
  const hint = lesson && lessonHint(lesson, player, game.mobs[0]);
  const sig = [
    boss?.duel?.sun?sunLabel(boss):boss?.duel?.tide?tideLabel(boss):0,
    boss?.duel?.eclipse?boss.duel.aim+":"+!!boss.duel.cast+":"+(boss.duel.retaliate>0)+":"+Math.ceil(100*boss.duel.wounds[0])+":"+Math.ceil(100*boss.duel.wounds[1])+":"+Math.ceil(100*boss.duel.wounds[2]):0,
    sky.phase, sky.weather, stars,game.room2?.i,game.duel?.name,game.traverse2?.collected,
    sCur.sky.saga.party,sCur.sky.saga.chapter,sCur.sky.saga.step,sCur.sky.saga.track,sCur.sky.saga.mask,
    lesson?.id, lesson && Math.ceil(lesson.timer), progress, hint,
    sCur.zone,
    sCur.hp,
    a.max,
    sCur.level,
    sCur.xp,
    sCur.coins,
    sCur.ore,
    sCur.potions,
    sCur.points,
    sCur.stage,
    sCur.side.track,
    sCur.side.tide.step,
    sCur.side.vigil.step,
    !!game.trial,
    !!player.chain,
    full, player.ars?.weapon,
    sCur.flowers,
    sCur.kills,
    mailCnt,
    o?.id || "",
    blockedExit,
    sCur.dragon?.stage || 1,
    sCur.dragon?.appearance || 1,
    sCur.awakening?.step || 0,
    sCur.awakening?.tracked ? 1 : 0,
    sCur.awakening?.trackedSide || "",
    boss
      ? `${boss.type}:${Math.round((boss.hp / boss.max) * 100)}:${boss.phase || 1}:${boss.nightSeal ? 1 : 0}:${boss.coresLeft || 0}:${boss.coreShield ? 1 : 0}:${boss.finisherReady ? 1 : 0}:${boss.mode === "abyssFinisher" && boss.wind > 0 ? 1 : 0}:${boss.finisherWindow > 0 ? 1 : 0}:${Math.ceil(boss.poise)}:${!!boss.broken}`
      : -1,
    a1 ? `${player.ars.weapon}:${a1.mode || "waves"}:${game.mobs[0]?.post242 || ""}:${a1.wave || 0}:${a1.preview?.vfxStyle || ""}:${a1.preview?.rarity ?? 0}:${game.difficulty}` : 0,
    sCur.bounties?.active
      ? `${sCur.bounties.active.id}:${sCur.bounties.active.progress}:${sCur.bounties.active.status}:${Math.ceil(sCur.bounties.active.timeLeft || 0)}`
      : "",
  ].join("|");

  if (force || sig !== lastHudKey) {
    lastHudKey = sig;
    reflectKeys(sCur);
    document.body.classList.toggle("duel2active",!!game.duel);
    const weapon = WEAPONS[player.ars?.weapon] || WEAPONS[0];
    el("skill").setAttribute("aria-label", full ? weapon.ultimate : weapon.skill);
    el("spar").hidden = !!a1 || sunZone(game) || tideZone(game) || huntZone(game) || mirrorZone(game) || sCur.zone !== 0;
    el("top").classList.toggle("town", !el("spar").hidden);
    el("leave").hidden = !a1;
    if (a1) text("leave", "退出试剑");
    text("town", game.room2?game.room2.objects[0].label:zones[sCur.zone]);
    text("sky-now", stars ? "✧ 流星雨" : sky.phaseName + " · " + sky.weatherName);
    text("hp", sCur.hp + " / " + a.max);
    text("level", "Lv. " + sCur.level);
    text("gold", sCur.coins);
    text("ore", sCur.ore);
    text("count", sCur.potions);
    el("point").hidden = !sCur.points && !checkEvolutionStatus(sCur).ok;
    el("mail-dot").hidden = !mailCnt;
    const avatarImg = $(".avatar img");
    if (avatarImg) {
      const avAppearance = sCur.dragon?.appearance || 1;
      const faceCrop = avAppearance >= 3;
      const wantSrc = stageAvatarSrc(avAppearance);
      if (avatarImg.dataset.stageSrc !== wantSrc) {
        avatarImg.dataset.stageSrc = wantSrc;
        // Preload/decode the new art off-DOM, then swap src + data-face together in
        // one task: the previous image keeps its old crop while loading (no flash),
        // and the 3-5 face crops never inherit the legacy 230% zoom. Missing art
        // still falls back to art/portrait.webp exactly like the old onerror path.
        const fallback = () => {
          if (avatarImg.dataset.stageSrc !== wantSrc) return;
          avatarImg.dataset.face = "0";
          avatarImg.onerror = null;
          avatarImg.src = "art/portrait.webp";
        };
        const reveal = () => {
          if (avatarImg.dataset.stageSrc !== wantSrc) return;
          avatarImg.dataset.face = faceCrop ? "1" : "0";
          avatarImg.src = wantSrc;
        };
        avatarImg.onerror = fallback;
        const loader = new Image();
        loader.onerror = fallback;
        loader.src = wantSrc;
        if (typeof loader.decode === "function") {
          loader.decode().then(reveal, fallback);
        } else {
          loader.onload = reveal;
        }
      }
    }
    el("health").style.width = (sCur.hp / a.max) * 100 + "%";
    el("xp").style.width = (sCur.xp / a.next) * 100 + "%";
    text(
      "chapter",
      ["序章", "第一章", "第二章", "终章"][chapter(n)] +
        " · " +
        chapters[chapter(n)],
    );
    text(
      "objective",
      game.trial
        ? "星龙试炼 · 第 " + (sCur.trial + 1) + " 重"
        : objectives[n] +
            (n === 1
              ? " " + sCur.flowers + "/2"
              : n === 4
                ? " " + sCur.kills + "/4"
                : ""),
    );
    const actBounty = sCur.bounties?.active;
    const aw = sCur.awakening;
    const awNode = aw?.tracked && isAwakeningUnlocked(sCur) ? currentAwakeningNode(sCur) : null;
    const awSideDef = aw?.trackedSide ? AWAKENING_SIDES[aw.trackedSide] : null;
    const awSideStep = awSideDef ? awSideDef.steps[aw.sides?.[aw.trackedSide] || 0] : null;
    const side = activeTale(sCur) || (n >= 11 ? postGameSide(sCur) : null);
    if (actBounty && !game.trial) {
      const def = findBountyDef(actBounty.id);
      if (def) {
        text("chapter", "委托 · " + def.title);
        text(
          "objective",
          actBounty.status === "done"
            ? "委托已完成 · 回委托板领奖"
            : actBounty.status === "failed"
              ? "限时已超时 · 回委托板重试"
              : `${def.title} ${actBounty.progress}/${def.goal}` +
                (def.timeLimit ? ` · ${Math.ceil(actBounty.timeLeft)}s` : ""),
        );
      }
    } else if (awSideStep && !game.trial) {
      text("chapter", "伙伴支线 · " + awSideDef.title);
      text("objective", awSideStep.title);
    } else if (awNode && !game.trial) {
      text("chapter", `龙角下的星光 · ${aw.step + 1}/${AWAKENING_NODES.length}`);
      text("objective", awNode.title);
    } else if (side && !game.trial) {
      const q = tales[side],
        i = sCur.side[side].step;
      text("chapter", "支线 · " + q.title + " " + i + "/" + q.steps.length);
      text("objective", q.steps[i][2]);
    } else if (n === 11 && !game.trial) {
      text("chapter", "自由探索 · " + chapters[chapter(n)]);
      text("objective", "自由探索 · 委托板已开放");
    }
    if(sCur.zone>=7&&!a1)storyHUD(game,text);
    else if(sCur.zone>=4&&!a1){
      const next=game.goal();
      text("chapter",game.run199?.name||"山海行纪 · 探索 "+countRegion(sCur,sCur.zone)+" / 5");
      text("objective",game.crossing?"退出秘径":game.run199?"撤出挑战":next?"前往"+next.label:"自由探索");
    }
    if(sunZone(game)&&boss){
      text("town","天穹王座");text("sky-now","浮空群岛 · 日轮");
      text("chapter",sunLabel(boss));
      text("objective",["","侧闪枪刺，绕开光圈","寻找羽阵的空隙","骑乘追上曦羽","击破日蚀神核"][boss.phase]+"　·　Esc 撤退");
    }
    if(tideZone(game)){
      text("town","潮声祭坛");text("sky-now","海底 · 王城");
      text("chapter","沧海龙姬　·　"+["","水镜","海啸","化龙","断锁"][boss.phase]);
      text("objective",["","横向避开水刃","穿过浪头","贴近龙身避浪","击破四座封印柱"][boss.phase]+"　·　Esc 撤退");
    }
    if(huntZone(game)){
      text("town","龙眠深渊");text("sky-now","古境 · 月蚀");
      text("chapter","蚀月古龙　·　完美闪避后普攻");
      text("objective",keyLabel(sCur,"KeyQ")+" 切换部位　·　Esc 撤退");
    }
    if(mirrorZone(game)){
      text("town","镜中铃谷");text("sky-now","月下 · 水镜");
      text("chapter","第七声回响 · 镜影露弥");
      text("objective","侧闪星穹斩反击　·　Esc 撤退");
    }
    el("task").dataset.action = a1 ? "practice" : "guide";
    document.body.classList.toggle("in-lesson", !!lesson);
    el("heal").disabled = !!lesson;
    el("blade").hidden = !a1;
    if (a1) {
      const style = weaponStyle(a1.preview),
        r = RARITIES[a1.preview?.rarity] || RARITIES[0],
        modeId = a1.mode || "waves",
        modeDef = modeId==="dummy"&&game.mobs[0]?.guide242||ARENA_MODES[modeId]||ARENA_MODES.waves;
      text("blade", lesson ? style.name + " · 换课 ›" : r.badge + " " + (player.ars.weapon ? weapon.name : style.name) + " · " + modeDef.name + " ›");
      el("blade").style.color = r.color;
      if (lesson) {
        const def = lessons.find(l => l.id === lesson.id);
        text("chapter", def.name + " · " + Math.ceil(lesson.timer) + " 秒");
        text("objective", progress + "\n" + hint);
      } else if (modeId === "waves") {
        text("chapter", "星庭试剑 · " + a1.wave + " / 3");
        text("objective", a1.wave === 1 ? "第二剑挑空后再按普攻追击"
          : a1.wave === 2 ? "打空金条 · 点星穹斩或按 Y 处决"
          : full ? "点紫星释放断夜" : "按住剑蓄龙息 · 满后放断夜");
      } else {
        text("chapter", "试剑训练 · " + modeDef.name);
        text("objective", modeId === "dummy"
          ? modeDef.hint242 || "无限血木桩 · 支持挑空/破韧/冻结"
          : modeId === "boss"
            ? "四阶段噬音星龙实战演练"
            : modeId === "elite"
              ? "晶甲守卫 + 词缀精英破盾破韧"
              : "动态成长普通怪 · 挑空连招训练");
      }
      text("town", "星庭试剑");
    }
    el("use").hidden = !!game.crossing || !o || blockedExit || !!(game.mobs.length && player.chain);
    const localExit=el("localExit");
    if (localExit) localExit.hidden = el("use").hidden || !o?.trail;
    if (o?.trail) {
      text("use", keyLabel(sCur,"KeyF")+"　返回"+o.trail.label+"　›");
      text("localExit", keyLabel(sCur,"KeyE")+"　"+(sCur.zone===2?"萤火月林":"铃兰小镇"));
    } else if (o)
      text(
        "use",
        ({
          mira: "与米菈交谈",
          fox: "看看小满",
          blue: "与青羽交谈",
          shell: "拾取回音螺",
          lantern: "提起守夜灯",
          board: "打开冒险委托板",
          bounty_lost: "拾取遗失乐谱",
          watch: "查看灯火",
          chest: "打开宝箱",
          bed: "休息",
          spring: "E　逛年集",
          overland: "E　踏上原野",
          garden: o.label,
          dragon: o.label,
          gate: n < 7 ? "调查星门" : "进入王庭",
          aw_foxmark: "调查狐火星痕",
          aw_puzzle: "共鸣四方星盘",
          aw_ruin: "解读星界遗碑",
          aw_scale_shore: "查探月华星痕",
          aw_feather_tree: "调查月林古树",
          aw_altar: "激活龙魂法阵",
          aw_starsand: "收集星砂",
        }[o.id] ||
          (o.saga||o.sky ? keyLabel(sCur,"KeyF")+"　"+o.label : o.road ? keyLabel(sCur,"KeyE")+"　"+o.label : o.wild ? o.label : o.id.startsWith("echo") ? "调查 · " + o.label : o.id.startsWith("sky")
            ? "御风开启 · " + o.label
            : explorationDefs[o.id]
            ? "探索 · " + explorationDefs[o.id].label
            : o.id.startsWith("fish")
              ? "钓鱼 · " + o.label
              : o.sprite === 8
                ? "采集铃光花"
                : "前往" + o.label)) + "　›",
      );
    document.body.classList.toggle("duelling", !!boss);
    el("king").hidden = !boss;
    huntHUD(el("king"),boss,keyLabel(sCur,"KeyQ"));
    el("location").hidden = !!boss;
    if (boss) {
      el("boss").style.width = (boss.hp / boss.max) * 100 + "%";
      el("resolve").style.width = (100 * boss.poise / (boss.poiseMax || 1)) + "%";
      const rBar = $("#king .resolve-bar");
      if (rBar && boss.poise > 0 && rBar.classList.contains("shattered")) {
        rBar.classList.remove("shattered");
      }
      const phaseLabel =
        boss.nian ? (game.nian.hard?"劫火":"守岁")+" · 岁焰年兽　"+["","壹","贰","叁"][game.nian.phase]+" 阶" :
        boss.broken && boss.executionReserved ? (player.bossDive ? "星穹斩 · 破韧处决" : "破韧 · 虚弱") :
        boss.broken ? "破韧 · 点星穹斩 / 按 Y 处决" :
        boss.tutor ? "星龙幻影 · 韧性 " + Math.ceil(boss.poise) + " / " + boss.poiseMax :
        boss.mode === "abyssFinisher" && boss.wind > 0 ? "⚡ 终结蓄力 · 破韧 / 星反 / 击破弱点打断" :
        boss.finisherWindow > 0 ? "✦ 终结输出窗口 · 全力爆发！" :
        boss.duel?.sun ? sunLabel(boss) : boss.duel?.tide ? tideLabel(boss) :
        boss.duel?.eclipse ? huntLabel(boss) :
        boss.duel?.mirror ? "镜影露弥　·　"+boss.duel.line+"　/　"+["","壹","贰","叁"][boss.phase] :
        boss.duel? (game.duel?.name||boss.displayName)+"　·　第 "+boss.phase+" 阶" :
        boss.type === 8
          ? boss.finalPhase
            ? "镜渊星影 · 四阶 永夜终结"
            : boss.phase >= 3
              ? "镜渊星影 · 三阶 镜渊狂暴"
              : boss.phase >= 2
                ? "镜渊星影 · 二阶 镜渊共鸣"
                : "镜渊星影 · 一阶 觉醒试炼"
          : boss.nightSeal
            ? "暗夜吐息 · 进青圈 / 格挡"
          : boss.coreShield && boss.challenge
            ? "击碎星核 · 剩 " + boss.coresLeft + " 颗"
          : game.run199?game.run199.name+"　·　"+(boss.coreShield?"击碎星核":boss.finisherReady?"永夜终结":"第 "+(boss.phase||1)+" 阶")
          : boss.finisherReady
            ? "噬音星龙 · 四阶 ✦ 永夜终结"
            : boss.phase === 3
              ? "噬音星龙 · 三阶 深渊狂暴"
              : boss.phase === 2
                ? boss.coreShield
                  ? "噬音星龙 · 二阶 星核护盾"
                  : "噬音星龙 · 二阶 破核"
                : "噬音星龙 · 一阶";
      if (el("king").firstChild) el("king").firstChild.textContent = phaseLabel;
    }
  }

  // Throttled minimap repaint (~10 Hz)
  const now = performance.now();
  if (!game.nian && !a1 && (force || now - lastMini > 100)) {
    lastMini = now;
    const goal = (sunZone(game)||tideZone(game)||huntZone(game)||mirrorZone(game))?null:game.goal();
    mini.fillStyle = "#172638";
    mini.fillRect(0, 0, 230, 230);
    if(game.room2){
      const img=assets.shops2,i=game.room2.i;
      mini.drawImage(img,(i%2)*img.width/2,(i>>1)*img.height/2,img.width/2,img.height/2,0,15,230,200);
    }else mini.drawImage(sunZone(game)?assets.throne220:tideZone(game)?assets.altar219:huntZone(game)?assets.sanctum218:mirrorZone(game)?assets.realm5:assets[maps[sCur.zone]], 0, 15, 230, 200);
    mini.fillStyle = "#071b3438";
    mini.fillRect(0, 0, 230, 230);
    const dot = (obj, col, rad) => {
      mini.beginPath();
      mini.arc(
        (obj.x / 1536) * 230,
        15 + (obj.y / 1024) * 200,
        rad,
        0,
        Math.PI * 2,
      );
      mini.fillStyle = col;
      mini.fill();
      mini.strokeStyle = "#322843";
      mini.lineWidth = 3;
      mini.stroke();
    };
    for (const m of game.mobs) dot(m, "#fe6770", 6);
    if(sCur.zone>=7)for(const o of game.objects){
      if(o.sky==="shop"||o.sky==="port")dot(o,"#ffe5ac",5);
      else if(o.kind==="side"||o.kind==="friend")dot(o,"#acf7d3",5);
    }
    if (goal) dot(goal, "#ffe774", 11);
    dot(player, "#71fffa", 9);
  }
}

let lastUI = 0,
  lastPerfUI = 0,
  lastSave = 0,
  lastAppliedQuality = settings.quality;

function updatePerfDisplay(now) {
  if (now - lastPerfUI < 250) return;
  lastPerfUI = now;
  const st = pacer.stats;
  if (st.quality !== lastAppliedQuality) {
    lastAppliedQuality = st.quality;
    view.applyQuality(st.quality, settings.reducedFx, settings.shake);
  }
  if (settings.showFps) {
    text("fps-badge", pacer.statusLabel());
  }
  if (settings.showPerf) {
    const qLabel = QUALITY_PRESETS[st.quality]?.label || st.quality;
    el("perf-panel").innerHTML =
      `<b>绘制</b> ${st.drawFps} FPS（目标 ${st.targetFps}）<br>` +
      `<b>平均</b> ${st.avgMs} ms｜<b>P95</b> ${st.p95Ms} ms<br>` +
      `<b>P99</b> ${st.p99Ms} ms｜<b>长帧</b> ${st.longFrames}<br>` +
      `<b>画质</b> ${qLabel}｜<b>分辨</b> ${view.canvas.width}×${view.canvas.height}` +
      (st.cappedHint
        ? `<br><span style="color:#ffd280">受屏幕/浏览器限制</span>`
        : "");
  }
}

let wasCinematic = false;
let loopRunning = false;
let inExecution = false;
function frame(now) {
  requestAnimationFrame(frame);
  // Follow the actual equipped form, including queued switches and arena resets.
  const film = scene.film;
  if (film.video && !view.vfx.lite && !film.active && film.selected !== game.p.ars.weapon)
    film.prepare(game.p.ars.weapon);
  film.update(now, !!active || document.hidden);
  const speed = view.vfx.timeScale * dojo241.speed(game);
  const stepInfo = pacer.advance(
    now,
    !document.hidden,
    !!active,
    view.freeze,
    speed,
    scene.budget(game.p),
  );
  if (!stepInfo.shouldDraw) return;
  if(active==="academy244")dojo241.preview244(popup,assets,now,settings.reducedFx||view.vfx.lite);

  const dt = stepInfo.dtSec;
  if(!document.hidden){
    pollPad(active&&!prologue&&!roam&&popup.querySelector(".dialog")?popup:null,backPad,prologue?"intro":roam?"road":"field");
    if(!active||roam||prologue||hearth||river||spiritRoom)s.journey230.seconds+=Math.min(.1,dt);
    if(prologue){prologue.tick(dt);return;}
  }
  if(active==="spirits"&&spiritRoom){if(!document.hidden)spiritRoom.tick(dt);return;}
  if(active==="roads211"&&roam){if(!document.hidden)roam.tick(dt);return;}
  if(active==="river21"&&river){if(!document.hidden)river.tick(dt);return;}
  if (active==="onsen" && bath) {
    if(!document.hidden)bath.tick(dt);
    return;
  }
  if (active === "spring" && spring) {
    if (!document.hidden) spring.tick(dt);
    return;
  }
  if (active === "festival" && festival) {
    if (!document.hidden) festival.tick(dt);
    return;
  }
  if (active === "photo" && studio) {
    if (!document.hidden) studio.tick(dt);
    return;
  }
  if (active === "cottage" && hearth) {
    if (!document.hidden) hearth.tick(dt);
    return;
  }
  if (active === "moonrise" && reel) {
    if (!document.hidden) reel.tick(dt);
    return;
  }
  let stopped = Math.min(dt, view.freeze);
  if (!active && !document.hidden) {
    view.freeze = Math.max(0, view.freeze - dt);
    if (stepInfo.steps > 0) {
      const down = (a, b) => Number(!!(keys[a] || keys[b]));
      const input = {
        x:
          inputCtrl.joy.x +
          down("KeyD", "ArrowRight") -
          down("KeyA", "ArrowLeft"),
        y:
          inputCtrl.joy.y + down("KeyS", "ArrowDown") - down("KeyW", "ArrowUp"),
        attack: inputCtrl.holdingAttack || !!keys.KeyJ,
      };
      // Fixed 1/120s logical steps scaled cleanly by slow-mo / hit-freeze

      for (let i = 0; i < stepInfo.steps && !active; i++) {
        const before=game.nian?.action,breaks=game.nian?.breaks;
        const inUnion=!!game.fusion218;
        dojo241.step(game);
        game.tick(FIXED_DT, input);
        if(inUnion)continue;
        if(game.nian){
          if(before!=="aim"&&game.nian.action==="aim")fxAudio("nianFuse");
          if(game.nian.breaks>breaks)fxAudio("nianCrackle");
        }else{
          game.parade?.tick(FIXED_DT);
          followCub(game,FIXED_DT);
        }
        if (view.freeze > 0) {
          stopped += pacer.absorbStop(stepInfo, i + 1, view, speed);
        }
      }
    }
    if (now - lastSave > 5000) {
      lastSave = now;
      save();
    }
  }
  if(nianOutcome && !document.hidden){
    nianOutcome.wait-=dt;
    if(nianOutcome.wait<=0)return returnFromNian();
  }
  if (active.startsWith("fish"))
    el("float").style.left = motion(spot, (now - startTime) / 1000) + "%";
  // Atelier 2.1 shares the live rig and the original animation clock.
  if ((active === "hero" && uiState.heroTab === "overview") || active==="sky") {
    drawHeroStage(dt);
  }
  if(active==="forge217")animateStudio217(now);
  if (bossRollState) updateBossRoll(now);
  if (scene.running && !active) {
    const cue = scene.sync(game.p, stepInfo.alpha * FIXED_DT);
    if (cue) fxAudio(cue);
  }
  if (scene.running !== wasCinematic) {
    wasCinematic = scene.running;
    document.body.classList.toggle("cutin", wasCinematic);
  }
  view.draw(game, active === "ko" ? dt : active ? 0 : dt, stopped);
  if (inExecution !== view.inExecution) {
    inExecution = view.inExecution;
    document.body.classList.toggle("in-execution", !!inExecution);
  }
  if (!active) updateOpening(game.p);
  if (now - lastUI > 65) {
    lastUI = now;
    hud();
  }
  updatePerfDisplay(now);
}

// A link can also be opened in a running tab. Don't interrupt dialogue,
// a KO, a trial, an ultimate or an attack already in progress.
function openShowcaseLink() {
  const link = location.hash;
  if(ready&&(game.fusion218||game.care218||game.duel||game.p.attack||game.p.cast||game.nian))return;
  if(["#isles","#nest","#wyrm","#snow","#frost","#den","#wild","#hamlet"].includes(link)&&ready&&(!active||active==="opening2")&&!game.arena&&!scene.running&&!game.ko){
    if(active)close();
    history.replaceState(history.state,"",location.pathname+location.search);
    openRoad(ports.heaven,"isles");
    if(link!=="#isles")roam?.skyExtra(link==="#nest"?"home":link==="#wyrm"?"hunt":link.slice(1));
    return;
  }
  if(link==="#sea"&&ready&&(!active||active==="opening2")&&!game.arena&&!scene.running&&!game.ko){
    if(active==="opening2")close();
    history.replaceState(history.state,"",location.pathname+location.search);
    return openRoad(ports.coast,"sea");
  }
  if(link==="#ancient"&&ready&&(!active||active==="opening2")&&!game.arena&&!scene.running&&!game.ko){
    if(active==="opening2")close();
    history.replaceState(history.state,"",location.pathname+location.search);
    return openRoad(ports.ancient,"ancient");
  }
  if(link==="#spirits"&&ready&&!active&&!game.arena&&!scene.running&&!game.ko)return act("sp:open");
  if(link==="#mirror"&&ready&&!active&&!game.arena&&!scene.running&&!game.ko)return act("mirror:enter");
  if(ready&&!active&&link==="#rail"){
    history.replaceState(history.state,"",location.pathname+location.search);
    return openRoad(s.trail.position||ports.heaven,"rail");
  }
  if (ready&&!active&&(link==="#world"||link==="#overland"||link==="#hanabi"||link==="#diary"))return act(link.slice(1));
  if ((link !== "#echoes" && link !== "#moonrise" && link !== "#wings" && link !== "#photo" && link !== "#festival" && link !== "#spring" && link !== "#nian" && link !== "#bond" && link !== "#atlas" && link !== "#memories" && link !== "#onsen" && !homeLinks.has(link)) || !ready || game.arena || scene.running ||
      game.p.attack || (active && active !== "hero")) return;
  if (link === "#echoes") return act("htab:echoes");
  if (homeLinks.has(link)) panel("cottage",homeLinks.get(link));
  else act(link.slice(1));
}
window.addEventListener("hashchange", openShowcaseLink);

function resume230(){
  if(active||!ready)return;
  if(s.journey230.intro<5&&!s.rail240.inside&&intent.route!=="visit:rail"){
    resetInput();scene.film.pause();active="prologue230";
    prologue=new Prologue(s,assets,settings.reducedFx||view.vfx.lite,fxAudio,save,()=>{
      prologue=null;active="";resetInput();hud(true);save();
      note("已结缘 · 奶糕　　靠近米菈按 F 交谈");
    },game.p.style);
  }else if(intent.route.startsWith("visit:")){
    const dest=intent.route.slice(6);
    intent.route="";
    s.isles.inside=s.sea.inside=s.ancient.inside=s.garden221.inside=s.wild230.inside=s.den222.inside=s.hamlet230.inside=s.snow222.inside=false;
    s.rail240.inside=false;
    if(dest==="sea")return openRoad(ports.coast,"sea");
    if(dest==="ancient")return openRoad(ports.ancient,"ancient");
    if(dest==="rail")return openRoad(ports.heaven,"rail");
    if(dest==="world")return act("world");
    openRoad(ports.heaven,"isles");
    if(dest!=="isles")roam?.skyExtra(dest);
  }
  else if(s.rail240.inside)openRoad(s.trail.position||ports.heaven,"rail");
  else if(s.isles?.inside)openRoad(ports.heaven,"walk");
  else if(s.sea?.inside)openRoad(ports.coast,"walk");
  else if(s.ancient?.inside)openRoad(ports.ancient,"walk");
  else if(s.trail.position)act("overland");
}

async function run() {
  paintIcons();
  applySettingsToRuntime(false);
  await preload(intent.progress);
  let i = 1;
  try {
    i = +localStorage.getItem("bellvale.current") || 1;
  } catch {}
  i = intent.slot||(slots.includes(i)?i:1);
  if (!start(i,null,intent.slot?intent.expected:undefined)) {
    if(intent.slot){intent.error();return;}
    s = fresh();
    game = new Game(s, events);
    outdated = true;
    panel("settings");
  }
  ready = true;
  if(!active&&!intent.slot&&location.hash&&location.hash!=="#rail")s.rail240.inside=false;
  if(!active&&location.hash==="#rail")openShowcaseLink();
  else if(intent.slot||(!active&&!location.hash&&s.journey230.intro<5))resume230();
  else if (location.pathname.endsWith("/battle.html") && !active) act("spar");
  else if(!active&&location.hash==="#cloud")act("sky:book");
  else if(!active&&!location.hash&&!location.pathname.endsWith("play.html"))resume230();
  else if(!active&&!location.hash&&s.rail240.inside)openRoad(s.trail.position||ports.heaven,"rail");
  else if(!active&&!location.hash&&s.trail.position)act("overland");
  else openShowcaseLink();
  // Warm only this save's weapon. Loading a clip never blocks entering the world.
  scene.film.preload(el("nightfall"), game.p.ars.weapon);
  music(() => s.zone, () => s.soundscape?.unlocked);
  hud(true);
  if (!loopRunning) {
    loopRunning = true;
    pacer.resetClock(performance.now());
    requestAnimationFrame(frame);
  }
  el("load").hidden = true;
  intent.done?.();
}

run().catch((e) => {
  console.error(e);intent.error?.();
  text("loading", "场景加载失败，请联网刷新");
});

if ("serviceWorker" in navigator) {
  const sw = navigator.serviceWorker;
  let seen = !!sw.controller;
  sw.addEventListener("controllerchange", () => {
    if (seen) {
      if(roam)roam.save();else save();
      location.reload();
    }
    seen = true;
  });
  sw.register("./sw.js", { updateViaCache: "none" })
    .then((reg) => {
      reg.update().catch(() => {});
    })
    .catch(() => {});
}

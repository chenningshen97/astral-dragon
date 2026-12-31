// Independent user settings persistence (separate from story save slots).
import { DIFFICULTY_IDS, DEFAULT_DIFFICULTY } from "./difficulty.js";
export const SETTINGS_KEY = "bellvale.settings.1";
export const REDUCED_KEY = "bellvale.reduced";

export const QUALITY_PRESETS = {
  low: {
    id: "low",
    label: "低",
    dprCap: 1.0,
    particleScale: 0.35,
    shadows: false,
    glow: false,
    weather: false,
    ambientCount: 16,
  },
  medium: {
    id: "medium",
    label: "中",
    dprCap: 1.35,
    particleScale: 0.65,
    shadows: true,
    glow: true,
    weather: true,
    ambientCount: 36,
  },
  high: {
    id: "high",
    label: "高",
    dprCap: 1.75,
    particleScale: 1.0,
    shadows: true,
    glow: true,
    weather: true,
    ambientCount: 56,
  },
  ultra: {
    id: "ultra",
    label: "极致",
    dprCap: 2.0,
    particleScale: 1.25,
    shadows: true,
    glow: true,
    weather: true,
    ambientCount: 72,
  },
};

export const QUALITY_ORDER = ["low", "medium", "high", "ultra"];
export const FPS_MODES = ["auto", "120", "90", "60", "30"];
export const FPS_LABELS = {
  auto: "自动（最高 120）",
  "120": "120 FPS",
  "90": "90 FPS",
  "60": "60 FPS",
  "30": "30 FPS 省电",
};

export function isCoarsePointer() {
  return (
    typeof window !== "undefined" &&
    !!window.matchMedia?.("(pointer: coarse)").matches
  );
}

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

export function defaultSettings() {
  return {
    fpsMode: "auto",
    showFps: false,
    showPerf: false,
    quality: "high",
    stickMode: isCoarsePointer() ? "floating" : "fixed",
    stickSize: 1.0,
    stickOpacity: 0.78,
    deadzone: 0.05,
    sensitivity: 1.0,
    btnSize: 1.0,
    hitPause: 1, bladeLight: 1, battleFx: 1, combatSlow: true,
    shake: 1.0,
    haptics: true,
    showHits: true,
    attackBufferMs: 130,
    masterVolume: 0.85,
    musicVolume: 0.8,
    sfxVolume: 0.9,
    difficulty: DEFAULT_DIFFICULTY,
    reducedFx: prefersReducedMotion(),
  };
}

function clampNum(v, min, max, fallback) {
  return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
}

export function sanitizeSettings(raw) {
  const base = defaultSettings();
  if (!raw || typeof raw !== "object") return base;
  return {
    fpsMode: FPS_MODES.includes(String(raw.fpsMode))
      ? String(raw.fpsMode)
      : base.fpsMode,
    showFps: typeof raw.showFps === "boolean" ? raw.showFps : base.showFps,
    showPerf: typeof raw.showPerf === "boolean" ? raw.showPerf : base.showPerf,
    quality: QUALITY_ORDER.includes(raw.quality) ? raw.quality : base.quality,
    stickMode:
      raw.stickMode === "floating" || raw.stickMode === "fixed"
        ? raw.stickMode
        : base.stickMode,
    stickSize: clampNum(Number(raw.stickSize), 0.85, 1.25, base.stickSize),
    stickOpacity: clampNum(
      Number(raw.stickOpacity),
      0.35,
      1.0,
      base.stickOpacity,
    ),
    deadzone: clampNum(Number(raw.deadzone), 0.03, 0.06, base.deadzone),
    sensitivity: clampNum(Number(raw.sensitivity), 0.7, 1.4, base.sensitivity),
    btnSize: clampNum(Number(raw.btnSize), 0.85, 1.25, base.btnSize),
    hitPause: clampNum(Number(raw.hitPause), 0, 1.2, base.hitPause),
    bladeLight: clampNum(Number(raw.bladeLight), .4, 1.4, base.bladeLight),
    battleFx: clampNum(Number(raw.battleFx), .35, 1.2, base.battleFx),
    combatSlow: typeof raw.combatSlow === "boolean" ? raw.combatSlow : base.combatSlow,
    shake: clampNum(Number(raw.shake), 0, 1.0, base.shake),
    attackBufferMs: Math.round(
      clampNum(Number(raw.attackBufferMs), 100, 150, base.attackBufferMs),
    ),
    masterVolume: clampNum(Number(raw.masterVolume), 0, 1.0, base.masterVolume),
    musicVolume: clampNum(Number(raw.musicVolume), 0, 1.0, base.musicVolume),
    sfxVolume: clampNum(Number(raw.sfxVolume), 0, 1.0, base.sfxVolume),
    difficulty: DIFFICULTY_IDS.includes(String(raw.difficulty))
      ? String(raw.difficulty)
      : base.difficulty,
    showHits: raw.showHits !== false,
    haptics: typeof raw.haptics === "boolean" ? raw.haptics : base.haptics,
    reducedFx:
      typeof raw.reducedFx === "boolean" ? raw.reducedFx : base.reducedFx,
  };
}

function browserStorage(){try{return globalThis.localStorage;}catch{return null;}}
export function loadSettings(storage = browserStorage()) {
  const base = defaultSettings();
  if (!storage) return base;
  try {
    const raw = storage.getItem(SETTINGS_KEY);
    const merged = raw ? sanitizeSettings(JSON.parse(raw)) : base;
    // Honor legacy bellvale.reduced key if settings haven't been saved yet.
    if (!raw) {
      const legacy = storage.getItem(REDUCED_KEY);
      if (legacy !== null) merged.reducedFx = legacy === "1";
    }
    return merged;
  } catch {
    return base;
  }
}

export function saveSettings(
  cfg,
  storage = browserStorage(),
) {
  const clean = sanitizeSettings(cfg);
  if (!storage) return clean;
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(clean));
    storage.setItem(REDUCED_KEY, clean.reducedFx ? "1" : "0");
  } catch {}
  return clean;
}

export function qualityPreset(id) {
  return QUALITY_PRESETS[id] || QUALITY_PRESETS.high;
}

// The 2.4.2 weapon bank and the existing recorded surface bank share one
// capped WebAudio mixer. Stems are built outside the render loop.
import { warm242, planFoley242, KEYS242, VARIANTS242 } from "./foley242.js";
// - Pre-decoded CC0 recorded foley AudioBuffer bank under art/audio/*.mp3 (67 clips).
// - Zero simple sine/triangle beeps for primary attacks or hits.
// - Non-repeating random variant rotation, 0.96~1.04 pitch jitter, ±6% gain jitter.
// - Spatial stereo panning (StereoPannerNode) from relative enemy X position.
// - Dedicated musicBus + sfxBus into DynamicsCompressor with smooth heavy-hit ducking.
// - Strict polyphony cap & support-source non-preemption so crowd combat never clips.

export const COMBAT_AUDIO_MANIFEST = Object.freeze({
  whoosh_light: Object.freeze([
    "whoosh_light_1.mp3",
    "whoosh_light_2.mp3",
    "whoosh_light_3.mp3",
    "whoosh_light_4.mp3",
    "whoosh_light_5.mp3",
  ]),
  slash_mid: Object.freeze([
    "slash_mid_1.mp3",
    "slash_mid_2.mp3",
    "slash_mid_3.mp3",
    "slash_mid_4.mp3",
  ]),
  whoosh_heavy: Object.freeze([
    "whoosh_heavy_1.mp3",
    "whoosh_heavy_2.mp3",
    "whoosh_heavy_3.mp3",
    "whoosh_heavy_4.mp3",
  ]),
  thrust: Object.freeze(["thrust_1.mp3", "thrust_2.mp3", "thrust_3.mp3"]),
  spin: Object.freeze(["spin_1.mp3", "spin_2.mp3", "spin_3.mp3"]),
  hit_normal: Object.freeze([
    "hit_normal_1.mp3",
    "hit_normal_2.mp3",
    "hit_normal_3.mp3",
    "hit_normal_4.mp3",
    "hit_normal_5.mp3",
  ]),
  hit_crit: Object.freeze([
    "hit_crit_1.mp3",
    "hit_crit_2.mp3",
    "hit_crit_3.mp3",
    "hit_crit_4.mp3",
  ]),
  hit_armor: Object.freeze([
    "hit_armor_1.mp3",
    "hit_armor_2.mp3",
    "hit_armor_3.mp3",
    "hit_armor_4.mp3",
  ]),
  hit_scale: Object.freeze([
    "hit_scale_1.mp3",
    "hit_scale_2.mp3",
    "hit_scale_3.mp3",
    "hit_scale_4.mp3",
  ]),
  hit_slime: Object.freeze([
    "hit_slime_1.mp3",
    "hit_slime_2.mp3",
    "hit_slime_3.mp3",
  ]),
  fx_ice: Object.freeze(["fx_ice_1.mp3", "fx_ice_2.mp3", "fx_ice_3.mp3"]),
  fx_flame: Object.freeze([
    "fx_flame_1.mp3",
    "fx_flame_2.mp3",
    "fx_flame_3.mp3",
  ]),
  fx_dodge: Object.freeze(["fx_dodge_1.mp3", "fx_dodge_2.mp3"]),
  fx_parry: Object.freeze(["fx_parry_1.mp3", "fx_parry_2.mp3", "fx_parry_3.mp3"]),
  fx_rupture: Object.freeze([
    "fx_rupture_1.mp3",
    "fx_rupture_2.mp3",
    "fx_rupture_3.mp3",
  ]),
  fx_air: Object.freeze(["fx_air_1.mp3", "fx_air_2.mp3", "fx_air_3.mp3"]),
  fx_slam: Object.freeze(["fx_slam_1.mp3", "fx_slam_2.mp3", "fx_slam_3.mp3"]),
  fx_execute: Object.freeze(["fx_execute_1.mp3", "fx_execute_2.mp3"]),
  fx_sheathe: Object.freeze(["fx_sheathe_1.mp3", "fx_sheathe_2.mp3"]),
  fx_bell: Object.freeze(["fx_bell_1.mp3", "fx_bell_2.mp3"]),
  fx_void: Object.freeze(["fx_void_1.mp3", "fx_void_2.mp3"]),
});

export const MAX_VOICES = 18;
export const SUPPORT_VOICE_LIMIT = 12;
export const PITCH_MIN = 0.96;
export const PITCH_MAX = 1.04;
export const GAIN_JITTER = 0.06;

let ctx,
  master,
  sfxBus,
  musicBus,
  musicDuck,
  compressor,
  on = true,
  n = 0,
  activeVoices = 0,
  musicSilentUntil = 0,
  volumeLevel = 0.85,
  musicLevel = 0.78,
  sfxLevel = 0.9,
  listenerX = 0,
  listenerY = 0;

let preloadStarted = false;
let decodedCount = 0;
let totalSamples = 0;
const decodedBank = new Map();
const bank242 = Object.create(null);
const variant242 = Object.create(null);
const lastVariant = Object.create(null);
const lastPlayed = Object.create(null);

let impactBank;
const materials = [0, 1, 2, 3, 1, 2, 1, 4, 3];

export function impactVoice(type, blocked) {
  return blocked ? 2 : (materials[type] ?? 1);
}

export function setListenerPosition(x, y = 0) {
  if (Number.isFinite(x)) listenerX = x;
  if (Number.isFinite(y)) listenerY = y;
}

export function computeStereoPan(targetX, originX = listenerX) {
  if (!Number.isFinite(targetX) || !Number.isFinite(originX)) return 0;
  const raw = (targetX - originX) / 360;
  return Math.max(-0.65, Math.min(0.65, raw));
}

export function pickVariant(category, rng = Math.random) {
  const list = COMBAT_AUDIO_MANIFEST[category];
  if (!list || !list.length) return null;
  if (list.length === 1) return list[0];
  const prev = lastVariant[category];
  let idx = Math.floor(rng() * list.length);
  if (idx === prev) {
    idx = (idx + 1 + Math.floor(rng() * (list.length - 1))) % list.length;
  }
  lastVariant[category] = idx;
  return list[idx];
}

export function randomPitch(rng = Math.random) {
  return PITCH_MIN + rng() * (PITCH_MAX - PITCH_MIN);
}

export function randomGainFactor(rng = Math.random) {
  return 1 - GAIN_JITTER + rng() * (GAIN_JITTER * 2);
}

export function silenceMusic(sec = 2.4) {
  musicSilentUntil = Math.max(musicSilentUntil, Date.now() + sec * 1000);
}

export function setMasterVolume(v) {
  volumeLevel = Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0.85));
  if (master) master.gain.value = 0.88 * volumeLevel;
  return volumeLevel;
}

export function setMusicVolume(v) {
  musicLevel = Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0.78));
  if (musicBus) musicBus.gain.value = musicLevel;
  return musicLevel;
}

export function setSfxVolume(v) {
  sfxLevel = Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0.9));
  if (sfxBus) sfxBus.gain.value = sfxLevel;
  return sfxLevel;
}

export function getMasterVolume() {
  return volumeLevel;
}

export function getMusicVolume() {
  return musicLevel;
}

export function getSfxVolume() {
  return sfxLevel;
}

export function getAudioStats() {
  return {
    loaded: decodedCount,
    weaponStems: KEYS242.reduce((n,k)=>n+(bank242[k]?.length||0),0),
    weaponStemTotal: KEYS242.length * VARIANTS242,
    total: totalSamples || Object.values(COMBAT_AUDIO_MANIFEST).reduce((a, b) => a + b.length, 0),
    activeVoices,
    maxVoices: MAX_VOICES,
    muted: !on,
    masterVolume: volumeLevel,
    musicVolume: musicLevel,
    sfxVolume: sfxLevel,
  };
}

export function duckMusic(depth = 0.55, holdSec = 0.14, recoverSec = 0.42) {
  if (!ctx || !musicDuck) return;
  const now = ctx.currentTime;
  const target = Math.max(0.12, Math.min(1, depth));
  const g = musicDuck.gain;
  try {
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.12, g.value), now);
    g.linearRampToValueAtTime(target, now + 0.025);
    g.setValueAtTime(target, now + 0.025 + holdSec);
    g.exponentialRampToValueAtTime(1.0, now + 0.025 + holdSec + recoverSec);
  } catch {}
}

function preloadCombatSamples(c) {
  if (preloadStarted || !c || typeof fetch !== "function") return;
  preloadStarted = true;
  const files = [];
  for (const list of Object.values(COMBAT_AUDIO_MANIFEST)) {
    for (const f of list) files.push(f);
  }
  totalSamples = files.length;
  for (const file of files) {
    fetch(new URL("../art/audio/" + file, import.meta.url))
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("HTTP " + r.status))))
      .then((buf) => c.decodeAudioData(buf))
      .then((decoded) => {
        decodedBank.set(file, decoded);
        decodedCount++;
      })
      .catch(() => {});
  }
}

function ensureGraph() {
  if (!on || typeof window === "undefined" || !window.AudioContext) return null;
  if (!ctx) {
    ctx = new AudioContext();
    compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.14;

    master = ctx.createGain();
    master.gain.value = 0.88 * volumeLevel;

    sfxBus = ctx.createGain();
    sfxBus.gain.value = sfxLevel;

    musicBus = ctx.createGain();
    musicBus.gain.value = musicLevel;

    musicDuck = ctx.createGain();
    musicDuck.gain.value = 1.0;

    sfxBus.connect(master);
    musicBus.connect(musicDuck);
    musicDuck.connect(master);
    master.connect(compressor);
    compressor.connect(ctx.destination);

    warm242(ctx,bank242);
    preloadCombatSamples(ctx);

    fetch(new URL("../art/impacts.wav", import.meta.url))
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((b) => ctx.decodeAudioData(b))
      .then((bank) => {
        impactBank = bank;
      })
      .catch(() => {});
  }
  return ctx;
}

export function awaken() {
  const c = ensureGraph();
  if (!c) return;
  if (c.state === "suspended" && !document.hidden) c.resume().catch(() => {});
}

export function suspendAudio() {
  if (ctx && ctx.state === "running") ctx.suspend().catch(() => {});
}

export function mute() {
  on = !on;
  if (on) awaken();
  else suspendAudio();
  return on;
}

function canPlay(tag, minGap = 0.025, priority = 1) {
  if (!on || !ctx || document.hidden) return false;
  if (priority <= 0 && activeVoices >= SUPPORT_VOICE_LIMIT) return false;
  if (activeVoices >= MAX_VOICES) return false;
  const now = ctx.currentTime;
  if (tag && now - (lastPlayed[tag] ?? -1) < minGap) return false;
  if (tag) lastPlayed[tag] = now;
  return true;
}

// Legacy 8-slot impact bank helper (used only during initial milliseconds before MP3s decode).
function playLegacySlot(slot, gain, pitch = 1, pan = 0) {
  if (!impactBank || !ctx || activeVoices >= MAX_VOICES) return false;
  const src = ctx.createBufferSource();
  const amp = ctx.createGain();
  src.buffer = impactBank;
  src.playbackRate.value = pitch;
  amp.gain.value = gain;
  let tail = amp;
  src.connect(amp);
  if (typeof ctx.createStereoPanner === "function" && Math.abs(pan) > 0.02) {
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;
    amp.connect(panner);
    tail = panner;
  }
  tail.connect(sfxBus || master);
  src.onended = () => {
    activeVoices = Math.max(0, activeVoices - 1);
    src.disconnect();
    amp.disconnect();
    if (tail !== amp) tail.disconnect();
  };
  activeVoices++;
  src.start(0, slot * 0.5, 0.5);
  return true;
}

function playSample(category, gain = 0.72, opts = {}) {
  const file = pickVariant(category);
  return playBuffer(file ? decodedBank.get(file) : null,gain,opts);
}

function playBuffer(buffer,gain,opts) {
  const { delay = 0, pan = 0, pitchScale = 1, priority = 1 } = opts;
  if (!buffer || !on || !ctx || document.hidden) return false;
  if (priority <= 0 && activeVoices >= SUPPORT_VOICE_LIMIT) return false;
  if (activeVoices >= MAX_VOICES) return false;

  const src = ctx.createBufferSource();
  const amp = ctx.createGain();
  src.buffer = buffer;
  src.playbackRate.value = Math.max(0.65, Math.min(1.45, randomPitch() * pitchScale));
  amp.gain.value = Math.max(0.01, gain * randomGainFactor());

  src.connect(amp);
  let tail = amp;
  if (typeof ctx.createStereoPanner === "function" && Math.abs(pan) > 0.015) {
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.65, Math.min(0.65, pan));
    if (Number.isFinite(opts.endPan)) {
      const begin = ctx.currentTime + delay;
      panner.pan.setValueAtTime(panner.pan.value, begin);
      panner.pan.linearRampToValueAtTime(opts.endPan, begin + Math.min(.18, buffer.duration*.55));
    }
    amp.connect(panner);
    tail = panner;
  }
  tail.connect(sfxBus || master || ctx.destination);
  src.onended = () => {
    activeVoices = Math.max(0, activeVoices - 1);
    src.disconnect();
    amp.disconnect();
    if (tail !== amp) tail.disconnect();
  };
  activeVoices++;
  const startAt = ctx.currentTime + Math.max(0, delay);
  src.start(startAt);
  if (opts.duration > 0) {
    const release = startAt + opts.duration;
    amp.gain.setValueAtTime(amp.gain.value, release - 0.032);
    amp.gain.exponentialRampToValueAtTime(0.0001, release);
    src.stop(release);
  }
  return true;
}

// Musical note synthesizer — strictly reserved for BGM, chime UI, level-up and ambient echoes (NEVER primary sword swings/hits).
export function sound(
  hz,
  len = 0.2,
  volume = 0.04,
  slide = 1,
  offset = 0,
  shape = "sine",
  isMusic = false,
) {
  if (!on || !ctx || document.hidden || activeVoices >= MAX_VOICES) return;
  activeVoices++;
  const osc = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime + offset;
  osc.type = shape;
  osc.frequency.setValueAtTime(Math.max(24, hz), t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(24, hz * slide), t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(g);
  g.connect((isMusic ? musicBus : sfxBus) || master || ctx.destination);
  osc.onended = () => {
    activeVoices = Math.max(0, activeVoices - 1);
    osc.disconnect();
    g.disconnect();
  };
  osc.start(t);
  osc.stop(t + len + 0.01);
}

let noise;
function sweep(from, to, len, gain, delay = 0, width = 0.78, isMusic = false) {
  if (!on || !ctx || document.hidden || activeVoices >= MAX_VOICES) return;
  activeVoices++;
  const rate = ctx.sampleRate;
  if (!noise) {
    noise = ctx.createBuffer(1, rate, rate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    amp = ctx.createGain();
  source.buffer = noise;
  filter.type = "bandpass";
  filter.Q.value = width;
  const t = ctx.currentTime + delay;
  filter.frequency.setValueAtTime(Math.max(40, from), t);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + len);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.linearRampToValueAtTime(gain, t + Math.min(0.025, len * 0.18));
  amp.gain.exponentialRampToValueAtTime(0.0001, t + len);
  source.connect(filter);
  filter.connect(amp);
  amp.connect((isMusic ? musicBus : sfxBus) || master || ctx.destination);
  source.onended = () => {
    activeVoices = Math.max(0, activeVoices - 1);
    source.disconnect();
    filter.disconnect();
    amp.disconnect();
  };
  source.start(t, Math.random() * 0.17);
  source.stop(t + len + 0.01);
}

// Pure deterministic multi-layer combat audio planner (shared by runtime & unit tests).
const strikeTones = ["fx_air","fx_air","fx_ice","fx_slam","fx_parry","fx_flame","fx_void","fx_bell","fx_ice","fx_bell","fx_void","fx_parry"];
const COMBO_PITCH = [0.96, 1, 1.04, 1.08, 0.91];

export function planCombatAudio(type, o, d, crit, originX = listenerX) {
  const layers = [];
  let duck = null;
  let tag = type;
  let minGap = 0.028;
  const pan = o && Number.isFinite(o.x) ? computeStereoPan(o.x, originX) : 0;
  const wId = o?.style?.id || o?.blade?.id || "frost";

  if(type==="skyCombo"){
    const cat=d===0 ? "fx_flame" : d===1 ? "fx_ice" : d===2 ? "fx_air" : "fx_bell";
    layers.push({cat, gain:.62, delay:0, pitchScale:1.02, priority:2});
    layers.push({cat:"fx_bell", gain:.34, delay:.12, pitchScale:1.21, priority:1});
    return {layers,duck:{depth:.7,hold:.1,recover:.26},pan,tag:type,minGap:.3};
  }

  if (type === "lordGather" || type === "lordStrike") {
    const id = o?.duel?.id || 0, impact = type === "lordStrike";
    layers.push({cat:strikeTones[id], gain:impact ? .58 : .24, delay:0,
      pitchScale:impact ? .88 + id*.025 : 1.19, priority:impact ? 2 : 1});
    if (impact) layers.push({cat:id===4 || id===5 || id===11 ? "slash_mid" : "fx_rupture",
      gain:.37, delay:.024, pitchScale:id===3 ? .76 : 1, priority:2});
    return { layers, duck, pan, tag:type, minGap:.16 };
  }

  if (type === "dashSlash") {
    layers.push({ cat: "whoosh_light", gain: 0.44, delay: 0, pitchScale: 1.26, priority: 2, duration: 0.12 });
    return { layers, duck, pan, tag, minGap: 0.08 };
  }

  if (type === "formCut" || type === "formBeat") {
    const w = type === "formCut" ? o?.ars?.weapon : d;
    const gain = type === "formCut" ? .57 : .48;
    if (w === 1) {
      layers.push({cat:"slash_mid",gain,delay:0,pitchScale:1.23,priority:2});
      layers.push({cat:"whoosh_light",gain:.28,delay:.066,pitchScale:1.12,priority:1});
    } else if (w === 2) {
      layers.push({cat:"thrust",gain,delay:0,pitchScale:.89,priority:2});
      layers.push({cat:"whoosh_heavy",gain:.25,delay:.024,pitchScale:.92,priority:1});
    } else if (w === 4) {
      layers.push({cat:"thrust",gain,delay:0,pitchScale:1.17,priority:2});
      layers.push({cat:"fx_sheathe",gain:.25,delay:.039,pitchScale:1.28,priority:1});
    } else if (w === 5) {
      layers.push({cat:"whoosh_heavy",gain,delay:0,pitchScale:.77,priority:2});
      layers.push({cat:type==="formBeat"?"fx_slam":"slash_mid",gain:.33,delay:.043,pitchScale:.81,priority:1});
    } else {
      layers.push({cat:"fx_void",gain,delay:0,pitchScale:1.18,priority:2});
      layers.push({cat:"fx_bell",gain:.19,delay:.03,pitchScale:1.11,priority:1});
    }
    return {layers,duck,pan,tag,minGap:.045};
  }

  if (type === "windup") {
    // Only heavy 5th finisher gets a subtle low air draw during anticipation; zero electronic beeps.
    const k = Math.min(4, Math.max(0, d || 0));
    if (k === 4) {
      tag = "windup";
      minGap = 0.08;
      layers.push({ cat: "whoosh_heavy", gain: 0.24, delay: 0, pitchScale: 0.86, priority: 1 });
    }
    return { layers, duck, pan, tag, minGap };
  }

  if (type === "cut") {
    const k = Math.min(4, Math.max(0, o?.combo || 0));
    tag = "cut";
    minGap = 0.032;
    const isHeavyBlade = wId === "flame";
    // Whiff / swing: air & blade-cut ONLY (strictly zero impact punch until actual contact).
    if (k === 0) {
      layers.push({ cat: isHeavyBlade ? "slash_mid" : "whoosh_light", gain: 0.66, delay: 0, pitchScale: COMBO_PITCH[k], priority: 2 });
    } else if (k === 1) {
      layers.push({ cat: isHeavyBlade ? "whoosh_heavy" : "slash_mid", gain: 0.72, delay: 0, pitchScale: COMBO_PITCH[k], priority: 2 });
    } else if (k === 2) {
      layers.push({ cat: "thrust", gain: 0.76, delay: 0, pitchScale: COMBO_PITCH[k], priority: 2 });
    } else if (k === 3) {
      layers.push({ cat: "spin", gain: 0.74, delay: 0, pitchScale: COMBO_PITCH[k], priority: 2 });
    } else {
      layers.push({ cat: "whoosh_heavy", gain: 0.86, delay: 0, pitchScale: COMBO_PITCH[k], priority: 2 });
    }
    // Subtle weapon acoustic signature layered over the air slice
    if (wId === "frost") {
      layers.push({ cat: "fx_ice", gain: k === 4 ? 0.3 : 0.16, delay: 0.012, pitchScale: 1.12, priority: 1 });
    } else if (wId === "bell") {
      layers.push({ cat: "fx_bell", gain: k === 4 ? 0.34 : 0.22, delay: 0.016, pitchScale: 1.0, priority: 1 });
    } else if (wId === "flame") {
      layers.push({ cat: "fx_flame", gain: k === 4 ? 0.42 : 0.22, delay: 0.01, pitchScale: 0.94, priority: 1 });
    } else if (wId === "night") {
      layers.push({ cat: "fx_void", gain: k === 4 ? 0.38 : 0.22, delay: 0.014, pitchScale: 1.04, priority: 1 });
    }
    return { layers, duck, pan, tag, minGap };
  }

  if (type === "reverse") {
    tag = "reverse";
    minGap = 0.035;
    layers.push({ cat: "spin", gain: 0.58, delay: 0, pitchScale: 1.08, priority: 1 });
    return { layers, duck, pan, tag, minGap };
  }

  if (type === "pursue") {
    tag = "pursue";
    minGap = 0.04;
    layers.push({ cat: "fx_air", gain: 0.68, delay: 0, pitchScale: 1.02, priority: 2 });
    return { layers, duck, pan, tag, minGap };
  }

  if (type === "followCut") {
    tag = "followCut";
    minGap = 0.035;
    if (o?.follow === "execute") {
      // The hit supplies the transient. Avoid layering the same sample twice.
      const form=o.ars?.weapon||0;
      const cat=["fx_air","slash_mid","thrust","fx_void","fx_sheathe","whoosh_heavy"][form];
      layers.push({cat,gain:.51,delay:0,pitchScale:[1.12,1.25,.93,1.04,1.19,.76][form],priority:2});
      if(form===1)layers.push({cat:"whoosh_light",gain:.29,delay:.062,pitchScale:1.18,priority:1});
      duck = { depth: 0.32, hold: 0.26, recover: 0.5 };
    } else if (d === 3) {
      layers.push({ cat: "whoosh_heavy", gain: 0.78, delay: 0, pitchScale: 0.94, priority: 2 });
    } else {
      layers.push({ cat: "fx_air", gain: 0.68, delay: 0, pitchScale: 1.0 + (d || 0) * 0.04, priority: 2 });
    }
    return { layers, duck, pan, tag, minGap };
  }

  if (type === "unsheathe" || type === "ascend") {
    const rise = type === "ascend";
    layers.push({ cat: rise ? "fx_air" : "fx_sheathe", gain: rise ? .57 : .34,
      delay: 0, pitchScale: rise ? .79 : 1.16, priority: 2 });
    layers.push({ cat: "fx_bell", gain: .23, delay: .04, pitchScale: 1.1, priority: 1 });
    return { layers, duck, pan, tag: type, minGap: .15 };
  }

  if (type === "sheathe") {
    tag = "sheathe";
    minGap = 0.2;
    layers.push({ cat: "fx_sheathe", gain: 0.44, delay: 0, pitchScale: 1.0, priority: 1 });
    return { layers, duck, pan, tag, minGap };
  }

  if (type === "hit" || type === "hurt") {
    const meta = o?.hitMeta || {};
    const src = o?.source || "sword";
    if (type === "hit" && (src === "burn" || src === "wall" || src === "echo" || src === "enchant")) {
      return { layers, duck, pan, tag, minGap };
    }
    if (type === "hit" && (src === "pet" || src === "starsword")) {
      tag = "supportHit";
      minGap = 0.14;
      // Low priority (0): dropped automatically when main combat voices approach cap.
      layers.push({
        cat: src === "starsword" ? "fx_void" : "hit_normal",
        gain: 0.24,
        delay: 0,
        pitchScale: 1.12,
        priority: 0,
      });
      return { layers, duck, pan, tag, minGap };
    }

    tag = type;
    minGap = 0.03;
    const isHeavy = !!(crit || type === "hurt" || meta.finisher || meta.edgeCue===3 || meta.crestBreak || meta.chargeTier >= 2 || src === "plunge" || src === "execute");

    if (type === "hurt") {
      layers.push({ cat: "hit_normal", gain: 0.72, delay: 0, pitchScale: 0.88, priority: 2 });
      layers.push({ cat: "hit_armor", gain: 0.34, delay: 0.004, pitchScale: 0.92, priority: 1 });
      duck = { depth: 0.65, hold: 0.08, recover: 0.28 };
      return { layers, duck, pan, tag, minGap };
    }

    // 1) Material hit layer determined by enemy anatomy / guard state
    let matCat = "hit_normal";
    if (meta.blocked || o?.type === 2 || o?.type === 5) matCat = "hit_armor";
    else if (o?.type === 0) matCat = "hit_slime";
    else if (o?.type === 3 || o?.type === 8) matCat = "hit_scale";
    else if (o?.type === 7) matCat = "fx_ice";
    // Keep a distinct transient for each material while preserving blocked hits.
    const matter = o?.coreShield ? "ward" : meta.blocked ? null :
      o?.frozen>0||meta.crestBreak?"ice":o?.matter2;
    let tone = 1;
    if (matter === "ward") {
      matCat = "fx_void"; tone = .93;
      layers.push({cat:"fx_bell",gain:.22,delay:.044,pitchScale:1.18,priority:1});
    }
    if (matter === "iron") { matCat = "hit_armor"; tone = .92; }
    if (matter === "ice") { matCat = "fx_ice"; tone = 1.06; }
    if (matter === "scale") { matCat = "hit_scale"; tone = .9; }
    if (matter === "wood" || matter === "silk") {
      matCat = "hit_normal";
      tone = matter === "wood" ? .76 : 1.08;
      layers.push({cat:matter === "wood" ? "fx_slam" : "fx_air", gain:.22,
        delay:.012, pitchScale:tone, priority:1, duration:.14});
    }
    layers.push({
      cat: matCat,
      gain: isHeavy ? 0.82 : 0.68,
      delay: 0,
      pitchScale: meta.blocked ? 1.17 : tone * (isHeavy ? 0.95 : 1.0),
      priority: 3,
    });

    // Distinct tails after the short contact transient. Reuse the normal
    // voice limits and mixer, including on a cleave hitting several targets.
    if(!meta.blocked&&(isHeavy||meta.edgeCue||meta.weight===4)){
      if(matCat==="fx_ice")
        layers.push({cat:"fx_ice",gain:.27,pitchScale:1.43,delay:.061,priority:1,duration:.14});
      else if(matCat==="hit_armor")
        layers.push({cat:"fx_sheathe",gain:.24,pitchScale:1.18,delay:.033,priority:1,duration:.115});
      else if(matCat==="hit_scale")
        layers.push({cat:"hit_scale",gain:.32,pitchScale:.69,delay:.046,priority:1,duration:.18});
      else if(meta.weight===4)
        layers.push({cat:"fx_slam",gain:.32,pitchScale:.78,delay:.027,priority:1,duration:.135});
    }
    if (meta.edgeCue===3 && !meta.blocked && src==="sword") {
      layers.push({cat:"fx_sheathe",gain:.39,delay:.009,pitchScale:1.31,priority:2,duration:.16});
    } else if (meta.counter && !meta.blocked && src === "sword") {
      layers.push({ cat: "fx_parry", gain: 0.32, delay: 0.018, pitchScale: 1.18, priority: 2, duration: 0.16 });
    } else if (meta.precise && !meta.blocked && src === "sword") {
      layers.push({ cat: "fx_sheathe", gain: 0.28, delay: 0.006, pitchScale: 1.34, priority: 2, duration: 0.095 });
    }

    // 2) Impact force / crit / slam / execute punch layer
    if (src === "execute") {
      layers.push({ cat: "fx_execute", gain: .77, delay: 0.004, pitchScale: [1,1.16,1.04,.93,1.22,.78][meta.form]||1, priority: 3 });
      duck = { depth: 0.34, hold: 0.26, recover: 0.52 };
    } else if (src === "plunge" || meta.finisher || meta.chargeTier >= 2) {
      layers.push({ cat: "fx_slam", gain: 0.84, delay: 0.005, pitchScale: 1.0, priority: 3 });
      layers.push({ cat: "hit_crit", gain: 0.56, delay: 0.002, pitchScale: 0.96, priority: 2 });
      duck = { depth: 0.48, hold: 0.16, recover: 0.4 };
    } else if (crit || meta.counter) {
      layers.push({ cat: "hit_crit", gain: 0.74, delay: 0.003, pitchScale: 1.02, priority: 2 });
      duck = { depth: 0.68, hold: 0.1, recover: 0.3 };
    }

    // 3) Weapon elemental impact texture (non-intrusive)
    if (!meta.blocked && o?.blade) {
      if (wId === "frost"&&matCat!=="fx_ice") layers.push({ cat: "fx_ice", gain: isHeavy ? 0.44 : 0.24, delay: 0.008, pitchScale: 1.08, priority: 1 });
      else if (wId === "bell") layers.push({ cat: "fx_bell", gain: 0.26, delay: 0.01, pitchScale: 1.04, priority: 1 });
      else if (wId === "flame") layers.push({ cat: "fx_flame", gain: isHeavy ? 0.5 : 0.26, delay: 0.006, pitchScale: 0.94, priority: 1 });
      else if (wId === "night") layers.push({ cat: "fx_void", gain: isHeavy ? 0.44 : 0.24, delay: 0.008, pitchScale: 1.0, priority: 1 });
    }
    return { layers, duck, pan, tag, minGap };
  }

  if (type === "parry") {
    layers.push({ cat: "fx_parry", gain: 0.88, delay: 0, pitchScale: 1.02, priority: 3 });
    duck = { depth: 0.52, hold: 0.16, recover: 0.36 };
    return { layers, duck, pan, tag: "parry", minGap: 0.04 };
  }
  if (type === "guard" || type === "block") {
    layers.push({ cat: "hit_armor", gain: 0.64, delay: 0, pitchScale: 1.05, priority: 2 });
    return { layers, duck, pan, tag: "block", minGap: 0.04 };
  }
  if (type === "perfect") {
    layers.push({ cat: "fx_dodge", gain: 0.82, delay: 0, pitchScale: 1.0, priority: 3 });
    duck = { depth: 0.26, hold: 0.24, recover: 0.46 };
    return { layers, duck, pan, tag: "perfect", minGap: 0.08 };
  }
  if (type === "dash") {
    layers.push({ cat: "whoosh_light", gain: 0.48, delay: 0, pitchScale: 0.92, priority: 1 });
    return { layers, duck, pan, tag: "dash", minGap: 0.05 };
  }
  if (type === "warp") {
    layers.push({ cat: "fx_dodge", gain: 0.62, delay: 0, pitchScale: 1.12, priority: 2 });
    return { layers, duck, pan, tag: "warp", minGap: 0.06 };
  }
  if (type === "rupture" || type === "shieldBreak") {
    layers.push({ cat: "fx_rupture", gain: 0.92, delay: 0, pitchScale: 1.0, priority: 3 });
    duck = { depth: 0.42, hold: type === "rupture" ? 0.15 : 0.22, recover: 0.45 };
    return { layers, duck, pan, tag: "rupture", minGap: 0.08 };
  }
  if (type === "wall" || type === "touchdown") {
    layers.push({
      cat: "fx_slam",
      gain: type === "wall" ? 0.68 : 0.34,
      delay: 0,
      pitchScale: type === "wall" ? 0.94 : 1.08,
      priority: 1,
    });
    return { layers, duck, pan, tag: "crumble", minGap: 0.07 };
  }
  if (type === "pierce") {
    layers.push({ cat: "thrust", gain: 0.86, delay: 0, pitchScale: 0.94, priority: 2 });
    return { layers, duck, pan, tag: "pierce", minGap: 0.05 };
  }
  if (type === "frost" || type === "freeze" || type === "shatter" || type === "chill") {
    const big = type === "shatter" || type === "frost";
    layers.push({ cat: "fx_ice", gain: big ? 0.84 : 0.52, delay: 0, pitchScale: type === "chill" ? 1.12 : 1.0, priority: 2 });
    if (type === "shatter") {
      layers.push({ cat: "fx_rupture", gain: 0.48, delay: 0.01, pitchScale: 1.12, priority: 2 });
      duck = { depth: 0.58, hold: 0.14, recover: 0.34 };
    }
    return { layers, duck, pan, tag: type, minGap: 0.05 };
  }
  if (type === "chargeRelease") {
    const tier = Math.min(3, Math.max(1, d || 1));
    layers.push({ cat: "whoosh_heavy", gain: 0.72 + tier * 0.08, delay: 0, pitchScale: 0.96 - tier * 0.04, priority: 2 });
    layers.push({ cat: "fx_flame", gain: 0.56 + tier * 0.12, delay: 0.008, pitchScale: 1.0 - tier * 0.03, priority: 2 });
    return { layers, duck, pan, tag: "chargeRelease", minGap: 0.05 };
  }
  if (type === "airRaid") {
    layers.push({ cat: "whoosh_heavy", gain: 0.76, delay: 0, pitchScale: 0.94, priority: 2 });
    layers.push({ cat: "fx_slam", gain: 0.74, delay: 0.015, pitchScale: 1.0, priority: 2 });
    return { layers, duck, pan, tag: "airRaid", minGap: 0.06 };
  }
  if (type === "dragonBreath" || type === "dragonBeam" || type === "foxCombo") {
    layers.push({ cat: "fx_flame", gain: 0.88, delay: 0, pitchScale: 0.9, priority: 3 });
    duck = { depth: 0.52, hold: 0.22, recover: 0.45 };
    return { layers, duck, pan, tag: type, minGap: 0.08 };
  }
  if (type === "dragonClaw" || type === "dragonTail") {
    layers.push({ cat: "whoosh_heavy", gain: 0.84, delay: 0, pitchScale: 0.85, priority: 2 });
    return { layers, duck, pan, tag: "dragonAtk", minGap: 0.05 };
  }
  if (type === "dragonCounter") {
    layers.push({ cat: "fx_parry", gain: 0.82, delay: 0, pitchScale: 0.92, priority: 3 });
    layers.push({ cat: "fx_rupture", gain: 0.56, delay: 0.015, pitchScale: 1.0, priority: 2 });
    return { layers, duck, pan, tag: "dragonCounter", minGap: 0.06 };
  }
  if (type === "starLaunch" || type === "starHit" || type === "myriad" || type === "astralDescent") {
    layers.push({ cat: "fx_void", gain: type === "starHit" ? 0.36 : 0.62, delay: 0, pitchScale: 1.08, priority: type === "starHit" ? 0 : 1 });
    return { layers, duck, pan, tag: type, minGap: 0.045 };
  }
  if (type === "echo" || type === "bellDance") {
    layers.push({ cat: "fx_bell", gain: type === "bellDance" ? 0.66 : 0.36, delay: 0, pitchScale: 1.0, priority: type === "bellDance" ? 2 : 0 });
    return { layers, duck, pan, tag: type, minGap: 0.05 };
  }
  if (type === "meteorHit" || type === "sigilHit") {
    layers.push({ cat: "fx_slam", gain: 0.68, delay: 0, pitchScale: 0.92, priority: 2 });
    return { layers, duck, pan, tag: "hazardHit", minGap: 0.06 };
  }
  if (type === "pop" && (o?.type === 3 || o?.type === 8)) {
    layers.push({ cat: "fx_execute", gain: 0.92, delay: 0, pitchScale: 0.86, priority: 3 });
    layers.push({ cat: "fx_rupture", gain: 0.72, delay: 0.05, pitchScale: 0.92, priority: 2 });
    duck = { depth: 0.25, hold: 0.4, recover: 0.7 };
    return { layers, duck, pan, tag: "bossPop", minGap: 0.2 };
  }

  return null;
}

function nextStem(key) {
  const pool = bank242[key];
  if (!pool?.length) return null;
  const prev = variant242[key];
  let index = Math.floor(Math.random()*pool.length);
  if (prev===index && pool.length>1) {
    index=(index+1+Math.floor(Math.random()*(pool.length-1)))%pool.length;
  }
  variant242[key]=index;
  return pool[index];
}

let sliceIndex=0;
const slicePitch=[.91,1.05,.98,1.16,.95,1.22];
const coldEdge=["whoosh_light","slash_mid","thrust",null,"fx_sheathe","whoosh_heavy"];
function playFoley242(cue) {
  // A single heavy strike can touch an entire mob. Only one impact may
  // win this audio quantum; reflections do not add more voices.
  if (cue.residual && ctx.currentTime-(lastPlayed.bladeAir??-1)<.34) return true;
  // A short J/U can reopen the gate while the last stroke is audible.
  // Never block an earned hit with the low-priority input cue.
  if (cue.tag==="weaveGate" && ctx.currentTime-(lastPlayed.weaveHit??-1)<.126) return true;
  if (!canPlay(cue.tag,cue.gap,cue.minor?0:2)) return true;
  // Build a left/right flurry instead of retriggering a full bass transient
  // on every contact. The last stroke always keeps the centred downbeat.
  let pan=cue.pan||0;
  const delay=cue.delay||0;
  if(cue.flurry){
    sliceIndex=(sliceIndex+1)%slicePitch.length;
    cue.pitch*=slicePitch[sliceIndex];
    pan=pan*.67+(sliceIndex&1?-.14:.14);
    cue.endPan=pan+(sliceIndex&1?.14:-.14);
  }
  const buffer=nextStem(cue.key);
  if (!buffer) {
    // A very early attack can arrive before the first worker packet.
    const cold=cue.surface || (cue.key.startsWith("air")?"whoosh_light":
      cue.key==="sheath"?"fx_sheathe":cue.key==="tension"?"whoosh_heavy":"fx_parry");
    playSample(cold,cue.gain*.72,{pan,pitchScale:cue.pitch});
    return true;
  }
  if (cue.heavy) {
    if (cue.finish) duckMusic(.47,.14,.36);
    else duckMusic(.7,.055,.2);
  }
  playBuffer(buffer,cue.gain,{pan,endPan:cue.endPan,pitchScale:cue.pitch,delay});
  if(cue.layer){
    playBuffer(nextStem(cue.layer),cue.mix,{priority:0,pan:-.16,endPan:.16,delay:cue.offset,pitchScale:1/cue.pitch});
  }
  if(cue.tail){
    playBuffer(nextStem(cue.tail),cue.tailGain,{
      priority:0,pan:-pan,endPan:.3*pan,pitchScale:.96*cue.pitch,delay:cue.tailOffset
    });
  }
  if(cue.key.startsWith("air")&&!cue.tail) {
    // A thin recorded edge under the moving airflow, without the punch
    // or metal clang of actual contact.
    const profile=coldEdge[Number(cue.key.slice(3))];
    if(profile)playSample(profile,.197,{pan,priority:0,pitchScale:cue.pitch,duration:.172});
  }
  if(cue.flurry&&cue.air) {
    playBuffer(nextStem(cue.air),.27,{pan,endPan:cue.endPan,pitchScale:cue.pitch,priority:0});
  }
  if(cue.detail==="sheath"){
    // Delayed iai detonation: the tsuba and collar click just before
    // the cut opens. Do not schedule anything if the slash was cancelled.
    playBuffer(nextStem("sheath"),.95,{pan});
  } else if(cue.detail==="spark"){
    playBuffer(nextStem("spark"),.37,{pan,priority:0,delay:.006});
  }
  if(cue.surface&&!cue.minor) {
    // Mix the recorded contact material quietly beneath the weapon model.
    playSample(cue.surface,cue.finish?.206:.167,{pan,priority:0,delay,duration:.148});
  }
  return true;
}

export function fxAudio(type, o, d, crit) {
  if (!on || !ctx || document.hidden) return;
  const cue=planFoley242(type,o,d,crit,computeStereoPan(o?.x));
  if(cue)return playFoley242(cue);
  if(type==="railStep"){
    if(canPlay(type,.114,0)){
      sweep(380+Math.random()*180,85,.086,.062,0,.8);
      if(o===1||o===4||d)sweep(d?4900:2450,680,.155,.043,.033,.48);
    }
    return;
  }
  if(type==="railWind"){
    if(canPlay(type,3.6,0)){
      sweep(d?2750:o===2?98:350,d?1540:o===3?520:170,4.83,d?.052:.035,0,.36);
      if(o===0||o===1)sweep(2150,3500,.21,.018,.54,4.2);
    }
    return;
  }
  if(type==="railTrain"){
    sweep(118,2020,1.6,.12,0,.5);
    for(let i=0;i<6;i++)sweep(530,100,.145,.12,.33+i*.49,.59);
    sound(470,1.14,.042,1.06,.13,"triangle");
    return;
  }
  if(type==="heart219"){
    if(canPlay(type,.52,1)){
      sound(76,.11,.047,.49);sound(67,.14,.031,.62,.143);
      sweep(670,190,.42,.037,.19,.86);
    }
    return;
  }
  if(type==="steel219"||type==="ring219"||type==="break219"||type==="surf219"){
    if(!canPlay(type,.107,2))return;
    if(type==="steel219"){
      sweep(5800,1450,.048,.073,0,.64);
      sound(1568,.08,.012,.72,.016);sound(790,.055,.014,.84);
    }else if(type==="ring219"){
      sweep(320,2600,.135,.054,.02,.76);sound(1210,.106,.02,1.1);
    }else if(type==="surf219"){
      sweep(3000,160,.47,.133,.02,.9);sound(160,.38,.041,1.8,.08);
    }else{
      sweep(5260,205,.17,.164);sound(130,.27,.085,.32);
    }
    return;
  }
  if(type==="union218"){
    const id=o,beat=d;
    if(beat<0){
      duckMusic(.31,1.3,.6);
      sweep(90,[3200,6500,4200,1100][id],.47,.16,0,.77);
      sound([132,211,257,85][id],.62,.056,2.18,0,"triangle");
      return;
    }
    if(!canPlay(type,.046,3))return;
    const weight=beat===2||id===3;
    sweep([6250,8000,3150,960][id],id===1?1200:75,[.23,.11,.39,.52][id],.27,0,.9);
    sound([195,246,163,98][id],weight?.39:.2,.087,.19,0,"triangle");
    if(id===0)sweep(3680,150,.12,.2,.085,.73);
    if(id===1)sound(2410,.18,.014,.43,.018);
    if(id===2)sweep(240,2600,.22,.09,.08,.7);
    if(id===3)sound(84,.55,.054,.44,.06);
    return;
  }
  if(type==="bellCall"||type==="bellPet"){
    if(canPlay(type,.36,2)){
      const f=type==="bellPet"?830:670;
      sound(f,.34,.039,1.008);sound(f*2.07,.16,.012,.99);
      if(type==="bellCall")sweep(420,2100,.22,.11,.03,.8);
    }
    return;
  }
  if(type==="bellStep"||type==="bellBloom"){
    const strong=type==="bellBloom";
    sweep(strong?3200:750,110,strong?.29:.16,.38,0,.78);
    sound(strong?203:328,.22,.067,.26,0,"triangle");
    if(strong)sound(980,.53,.024,1.01,.035);
    return;
  }
  if(type==="nianFuse" && canPlay(type,.18,2)){
    sweep(650,4500,.56,.16,0,1.3);
    sweep(270,76,.45,.44,.08,.48);
    return;
  }
  if(type==="nianCrackle" && canPlay(type,.24,2)){
    for(let i=0;i<5;i++){
      const wait=i*(i%2?.061:.05);
      sweep(4300-i*300,370,.085,.43-i*.048,wait,.6);
      sound(148-i*6,.095,.09,.26,wait,"triangle");
    }
    return;
  }
  const plan = planCombatAudio(type, o, d, crit, listenerX);
  if (plan) {
    if (!plan.layers.length) return;
    const topPrio = plan.layers.reduce((m, l) => Math.max(m, l.priority ?? 1), 0);
    if (!canPlay(plan.tag, plan.minGap, topPrio)) return;
    if (plan.duck) duckMusic(plan.duck.depth, plan.duck.hold, plan.duck.recover);
    let playedAny = false;
    for (const layer of plan.layers) {
      if (
        playSample(layer.cat, layer.gain, {
          delay: layer.delay,
          pan: plan.pan,
          pitchScale: layer.pitchScale,
          duration: layer.duration,
          priority: layer.priority,
        })
      ) {
        playedAny = true;
      }
    }
    // Cold-start fallback while MP3s finish initial decode: use existing impacts.wav bank (never harsh synth beeps).
    if (!playedAny && type === "hit") {
      const meta = o?.hitMeta;
      playLegacySlot(impactVoice(o?.type, meta?.blocked), crit ? 0.42 : 0.3, randomPitch(), plan.pan);
    }
    return;
  }

  // Non-combat atmospheric / ceremony / UI chimes (retained cleanly for RPG story feel)
  if (type === "invoke") {
    playSample("fx_void", 0.56, { pan: 0 });
    sound(880, 0.59, 0.036, 1.002);
    sound(1320, 0.42, 0.018, 1.004, 0.055);
  } else if (type === "awaken") {
    playSample("fx_dodge", 0.65);
    sound(1760, 0.38, 0.036, 1.004);
  } else if (type === "cleave") {
    playSample("whoosh_heavy", 0.9);
    playSample("fx_execute", 0.72, { delay: 0.02 });
  } else if (type === "rift") {
    playSample("fx_void", 0.8);
    playSample("fx_ice", 0.52, { delay: 0.015 });
  } else if (type === "oath" || type === "gather") {
    playSample("fx_void", 0.58);
    const t = type === "oath" ? 0.58 : 0.15;
    for (let i = 0; i < 4; i++)
      sound(440 * 2 ** (i / 3), 0.45, 0.034, 1.005, t * i * 0.22);
  } else if (type === "nova" || type === "spell" || type === "rush") {
    if (!canPlay("burst", 0.08)) return;
    playSample("fx_slam", 0.9);
    playSample(type === "rush" ? "whoosh_heavy" : "fx_flame", 0.72, { delay: 0.015 });
    duckMusic(0.4, 0.25, 0.55);
  } else if (type === "chargeStart") {
    if (!canPlay("charge", 0.08)) return;
    playSample("fx_flame", 0.32, { pitchScale: 0.84 });
  } else if (type === "chargeStage") {
    const tier = Math.min(3, Math.max(1, d || 1));
    playSample("fx_flame", 0.36 + tier * 0.1, { pitchScale: 0.92 + tier * 0.06 });
    playSample("fx_bell", 0.24, { pitchScale: 0.9 + tier * 0.08 });
  } else if (type === "starGain") {
    if (!canPlay("starGain", 0.05, 0)) return;
    playSample("fx_bell", 0.24, { pitchScale: 1.05 + (d || 1) * 0.02, priority: 0 });
  } else if (type === "interrupt") {
    playSample("fx_parry", 0.62, { pitchScale: 1.08 });
  } else if (type === "bossPhase2") {
    playSample("fx_rupture", 0.85);
    duckMusic(0.45, 0.25, 0.5);
  } else if (type === "bossPhase3") {
    silenceMusic(2.4);
    playSample("fx_flame", 0.88, { pitchScale: 0.82 });
    playSample("fx_slam", 0.85, { delay: 0.05 });
  } else if (type === "coreDestroy" || type === "coreBreak") {
    playSample("fx_ice", 0.78);
    if (type === "coreBreak") playSample("fx_rupture", 0.8, { delay: 0.02 });
  } else if (type === "breath") {
    playSample("fx_flame", 0.88, { pitchScale: 0.84 });
    duckMusic(0.45, 0.25, 0.5);
  } else if (type === "bossPunish" || type === "finisherReady") {
    playSample("fx_bell", 0.65);
    for (const [i, f] of [880, 1175, 1760].entries())
      sound(f, 0.36, 0.028, 1.01, i * 0.05);
  } else if (type === "drop") {
    const rar = d || 0;
    const notes = rar >= 4 ? [784, 988, 1175, 1568] : [659, 880, 1175];
    for (const [i, f] of notes.entries()) sound(f, 0.52, 0.03, 1, i * 0.07);
  } else if (type === "evolve") {
    playSample("fx_dodge", 0.6);
    for (const [i, f] of [440, 554, 659, 880, 1108, 1318, 1760].entries())
      sound(f, 0.85, 0.036, 1.01, i * 0.085);
  } else if (type === "starAfterimage") {
    if (!canPlay("starAfterimage", 0.08)) return;
    playSample("fx_void", 0.56);
  } else if (type === "flyTakeoff" || type === "flyLand") {
    if (!canPlay("fly", 0.08)) return;
    playSample(type === "flyTakeoff" ? "fx_air" : "whoosh_light", 0.48, { pitchScale: type === "flyTakeoff" ? 1.05 : 0.86 });
  } else if (type === "avatarTransform") {
    playSample("fx_flame", 0.84, { pitchScale: 0.88 });
    playSample("fx_rupture", 0.64, { delay: 0.05 });
    duckMusic(0.4, 0.3, 0.6);
  } else if (type === "featherCombo") {
    playSample("fx_air", 0.72);
    playSample("fx_bell", 0.58, { delay: 0.04 });
  } else if (type === "aegis" || type === "immortal") {
    playSample("fx_parry", 0.72);
    for (const [i, f] of [440, 659, 880, 1318].entries())
      sound(f, 0.55, 0.032, 1.01, i * 0.05);
  } else if (type === "soundRestore") {
    for (const [i, f] of [523, 659, 784, 1046, 1318].entries())
      sound(f, 0.72, 0.032, 1.005, i * 0.08);
  } else if (type === "loot" || type === "pop" || type === "level" || type === "wave") {
    if (!canPlay("chime", 0.06)) return;
    if (type === "pop") {
      playSample("fx_ice", 0.34, { pitchScale: 1.08, priority: 0 });
      return;
    }
    for (const [i, f] of [659, 988, 1318].entries())
      sound(f, 0.48, 0.025, 1, i * 0.068);
  }
}

export function music(zone, getSounds = null) {
  setInterval(() => {
    if (!on || !ctx || document.hidden || ctx.state !== "running") return;
    if (Date.now() < musicSilentUntil) return;
    if (activeVoices >= MAX_VOICES - 4) return;
    const here=zone(), z = here<4?here:here===4?1:2,
      unlocked = (typeof getSounds === "function" ? getSounds() : null) || {},
      root = [196, 164.81, 146.83, 220][z];
    const chords = [
      [0, 4, 7, 11],
      [7, 11, 14, 19],
      [-3, 0, 4, 7],
      [5, 9, 12, 16],
    ];
    const chord = chords[(n >> 3) % 4];
    const note = chord[[0, 1, 2, 3, 2, 1, 3, 1][n % 8]];
    const restoredCount = Object.keys(unlocked).filter((k) => unlocked[k]).length;
    const mixScale = 1 / Math.sqrt(1 + restoredCount * 0.25);

    const baseVol = (unlocked.anthem ? 0.022 : 0.015) * mixScale;
    sound(root * 2 ** (note / 12), 1.3, baseVol, 1, 0, "sine", true);
    if (n % 4 === 0)
      sound(root * 0.5 * 2 ** (chord[0] / 12), 2.4, 0.025 * mixScale, 1, 0, "triangle", true);
    if (n % 4 === 2 && (unlocked.anthem || restoredCount >= 2))
      sound(root * 2 ** (1 + chord[(n >> 2) % 4] / 12), 1.5, 0.013 * mixScale, 1, 0, "sine", true);

    if (z === 0 && unlocked.chimes && n % 6 === 1) {
      const chimeFreq = [1318, 1568, 1760, 2093][n % 4];
      sound(chimeFreq, 0.9, 0.014 * mixScale, 1.003, 0, "sine", true);
    }
    if (z === 1 && unlocked.birds && n % 8 === 3) {
      sound(1860, 0.14, 0.013 * mixScale, 1.24, 0, "sine", true);
      sound(2180, 0.16, 0.011 * mixScale, 0.88, 0.14, "sine", true);
    }
    if (z === 3 && unlocked.waves && n % 7 === 0) {
      sweep(340, 180, 1.35, 0.032 * mixScale, 0, 0.55, true);
    }
    if (z === 1 && unlocked.cicadas && n % 5 === 2) {
      sound(3420, 0.12, 0.008 * mixScale, 1.02, 0, "sine", true);
      sound(3560, 0.11, 0.007 * mixScale, 0.99, 0.09, "sine", true);
    }
    if (unlocked.melody && n % 8 === 5) {
      sound(root * 2 ** (1 + chord[2] / 12), 0.72, 0.014 * mixScale, 1.004, 0, "sine", true);
      sound(root * 2 ** (1 + chord[3] / 12), 0.8, 0.012 * mixScale, 1, 0.16, "sine", true);
    }
    if (unlocked.anthem && n % 8 === 0) {
      sound(root * 4, 1.6, 0.013 * mixScale, 1.002, 0, "sine", true);
    }

    if (z === 1 || z === 2) {
      if (n % 4 === 0) sound(116, 0.26, 0.056 * mixScale, 0.36, 0, "sine", true);
      if (n % 4 === 2) sweep(1800, 240, 0.23, 0.034 * mixScale, 0, 0.78, true);
      if (z === 2) {
        sweep(5100, 2400, 0.065, 0.018 * mixScale, 0.174, 0.78, true);
        sound(root * 0.5 * 2 ** (chord[0] / 12), 0.24, 0.038 * mixScale, 1, 0, "triangle", true);
      }
    }
    n++;
  }, 355);
}

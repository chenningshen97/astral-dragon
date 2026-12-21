// Layered WebAudio SFX with polyphony cap, DynamicsCompressor anti-clipping, and background suspend.
let ctx,
  master,
  compressor,
  on = true,
  n = 0,
  activeVoices = 0,
  musicSilentUntil = 0,
  volumeLevel = 0.85;

export function silenceMusic(sec = 2.4) {
  musicSilentUntil = Math.max(musicSilentUntil, Date.now() + sec * 1000);
}

export function setMasterVolume(v) {
  volumeLevel = Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0.85));
  if (master) master.gain.value = 0.88 * volumeLevel;
  return volumeLevel;
}

export function getMasterVolume() {
  return volumeLevel;
}

const MAX_VOICES = 18;
const lastPlayed = {};
let impactBank;
const materials = [0, 1, 2, 3, 1, 2, 1, 4, 3];

export function impactVoice(type, blocked) {
  return blocked ? 2 : (materials[type] ?? 1);
}

// Slots are 500 ms long, with a fade to zero before the next attack.
function sample(slot, gain, pitch = 1) {
  if (!impactBank || activeVoices >= MAX_VOICES) return false;
  const src = ctx.createBufferSource();
  const amp = ctx.createGain();
  src.buffer = impactBank;
  src.playbackRate.value = pitch;
  amp.gain.value = gain;
  src.connect(amp);
  amp.connect(master);
  src.onended = () => {
    activeVoices--;
    src.disconnect();
    amp.disconnect();
  };
  activeVoices++;
  src.start(0, slot * 0.5, 0.5);
  return true;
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
    master.connect(compressor);
    compressor.connect(ctx.destination);
    fetch(new URL("../art/impacts.wav", import.meta.url))
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .then((bank) => { impactBank = bank; })
      .catch(() => {}); // Synthesized hits still work without a decoded bank.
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

function canPlay(tag, minGap = 0.025) {
  if (!on || !ctx || document.hidden || activeVoices >= MAX_VOICES)
    return false;
  const now = ctx.currentTime;
  if (tag && now - (lastPlayed[tag] || -1) < minGap) return false;
  if (tag) lastPlayed[tag] = now;
  return true;
}

export function sound(
  hz,
  len = 0.2,
  volume = 0.04,
  slide = 1,
  offset = 0,
  shape = "sine",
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
  g.connect(master || ctx.destination);
  osc.onended = () => {
    activeVoices = Math.max(0, activeVoices - 1);
  };
  osc.start(t);
  osc.stop(t + len + 0.01);
}

let noise;
function sweep(from, to, len, gain, delay = 0, width = 0.78) {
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
  amp.connect(master || ctx.destination);
  source.onended = () => {
    activeVoices = Math.max(0, activeVoices - 1);
  };
  source.start(t, Math.random() * 0.17);
  source.stop(t + len + 0.01);
}

export function fxAudio(type, o, d, crit) {
  if (!on || !ctx || document.hidden) return;
  if (type === "pop" && (o.type === 3 || o.type === 8)) {
    sweep(5500, 65, 0.76, 0.22);
    sound(178, 0.79, 0.13, 0.2);
    for (const [i, f] of [392, 494, 587, 784, 988, 1174].entries())
      sound(f, 0.86, 0.04, 1, 0.24 + i * 0.074);
  } else if (type === "guard" || type === "block" || type === "parry") {
    const counter = type === "parry";
    if (counter) sample(5, 0.38);
    sweep(counter ? 3800 : 580, counter ? 240 : 1680, 0.18, 0.12);
    sound(counter ? 1320 : 660, 0.34, 0.064, 1.004);
    sound(counter ? 1980 : 990, 0.44, 0.035, 1, 0.042);
  } else if (type === "chill") {
    sweep(720, 4200, 0.15, 0.07);
  } else if (type === "frost") {
    sweep(5300, 200, 0.38, 0.15);
    for (let i = 0; i < 4; i++)
      sound(1250 + i * 260, 0.3, 0.026, 0.96, i * 0.038);
  } else if (type === "pierce") {
    sweep(6900, 110, 0.19, 0.18);
    sound(280, 0.23, 0.086, 0.33, 0.02, "triangle");
  } else if (type === "windup") {
    const k = Math.min(4, Math.max(0, d || 0));
    if (!canPlay("windup", 0.04)) return;
    sweep(
      [1350, 720, 1900, 540, 320][k],
      [3400, 3800, 5200, 4200, 5000][k],
      [0.1, 0.12, 0.13, 0.16, 0.24][k],
      k === 4 ? 0.13 : 0.095,
    );
  } else if (type === "cut") {
    const k = Math.min(4, Math.max(0, o?.combo || 0));
    if (!canPlay("cut", 0.035)) return;
    // Distinct layered SFX per 5-hit combo step.
    const from = [4600, 3900, 5800, 4200, 4800][k];
    const to = [520, 420, 920, 260, 110][k];
    const len = [0.14, 0.17, 0.19, 0.24, 0.34][k];
    sweep(from, to, len, k >= 3 ? 0.18 : 0.15);
    sound([1540, 1860, 2240, 1240, 820][k], 0.23, 0.032, k === 2 ? 1.15 : 0.92);
    // Distinguish the weapon on the impact beat without changing the hit cadence.
    switch (o?.style?.id) {
      case "frost":
        sound(2860, 0.16, 0.019, 0.78, 0.014);
        break;
      case "bell":
        sound(1174, 0.38, 0.027, 1.002, 0.024);
        break;
      case "flame":
        sweep(690, 90, 0.23, 0.105, 0.018);
        break;
      case "night":
        sweep(5120, 1470, 0.076, 0.12, 0.054, 1.65);
        break;
    }
    if (k === 3) sound(620, 0.22, 0.055, 1.32, 0.03, "triangle");
  } else if (type === "reverse" || type === "followCut" || type === "pursue") {
    sweep(d === 3 ? 3120 : 5120, type === "pursue" ? 7300 : 480, 0.115, 0.11);
  } else if (type === "rupture" || type === "wall" || type === "touchdown") {
    if (!canPlay("crumble", 0.08)) return;
    if (!sample(type === "touchdown" ? 6 : 7, type === "rupture" ? 0.4 : 0.14))
      sweep(1900, 130, 0.14, 0.12);
    if (type === "rupture") sound(1568, 0.42, 0.051, 1.24);
  } else if (type === "dash") {
    if (!canPlay("dash", 0.05)) return;
    sweep(2450, 155, 0.24, 0.16);
    sound(700, 0.26, 0.045, 0.27);
  } else if (type === "warp") {
    if (!canPlay("warp", 0.06)) return;
    sweep(480, 5400, 0.18, 0.14);
    sound(1320, 0.24, 0.05, 1.4);
  } else if (type === "hit" || type === "hurt") {
    const meta = o?.hitMeta;
    if (type === "hit" && (o.source === "burn" || o.source === "wall" ||
        o.source === "echo" || o.source === "enchant")) return;
    if (type === "hit" && (o.source === "pet" || o.source === "starsword")) {
      if (canPlay("support", 0.14)) sound(1108, 0.1, 0.018, 0.81);
      return;
    }
    if (!canPlay(type, 0.032)) return;
    const heavy = crit || type === "hurt" || meta?.finisher || meta?.chargeTier > 1;
    if (type === "hit" && sample(impactVoice(o.type, meta?.blocked),
      heavy ? 0.44 : 0.32, 0.97 + Math.random() * 0.09 - (heavy ? 0.12 : 0))) {
      if (heavy) sample(6, meta?.finisher ? 0.42 : 0.23);
      if (meta?.counter || o.source === "execute") sample(5, 0.31, 1.15);
      return;
    }
    sound(heavy ? 152 : 213, heavy ? 0.24 : 0.12, 0.12, 0.26, 0, "triangle");
    sweep(heavy ? 1700 : 4300, 145, 0.11, 0.26);
    if (type === "hit") {
      const root = crit ? 1060 : 1490;
      for (const m of [1, 1.49, 2.54])
        sound(m * root, crit ? 0.42 : 0.2, 0.026 / m, 0.99, 0.01);
    }
  } else if (type === "invoke") {
    sweep(1600, 95, 0.38, 0.1);
    sound(110, 0.62, 0.102, 0.46, 0, "triangle");
    sound(880, 0.59, 0.043, 1.002);
    sound(1320, 0.42, 0.021, 1.004, 0.055);
  } else if (type === "awaken") {
    sound(1760, 0.38, 0.044, 1.004);
    sweep(240, 4600, 0.48, 0.18);
    sound(196, 0.62, 0.065, 2.96, 0, "triangle");
  } else if (type === "cleave") {
    sweep(6200, 140, 0.29, 0.24);
    sound(330, 0.28, 0.112, 0.2, 0, "triangle");
    sound(1568, 0.26, 0.054, 0.51, 0.04);
  } else if (type === "rift") {
    sweep(180, 7600, 0.14, 0.21);
    sound(2349, 0.25, 0.034, 0.93);
  } else if (type === "oath" || type === "gather") {
    const t = type === "oath" ? 0.58 : 0.15;
    sweep(210, 6500, t, 0.16);
    sound(163, t, 0.072, 3);
    for (let i = 0; i < 4; i++)
      sound(440 * 2 ** (i / 3), 0.45, 0.042, 1.005, t * i * 0.22);
  } else if (type === "nova" || type === "spell" || type === "rush") {
    if (!canPlay("burst", 0.08)) return;
    sweep(5900, 85, 0.69, 0.3);
    sound(145, 0.62, 0.15, 0.23);
    sound(95, 0.37, 0.1, 0.33, 0.12, "triangle");
    if (type !== "rush")
      for (let i = 0; i < 8; i++)
        sound(1318 * 2 ** (i / 8), 0.34, 0.02, 0.96, i * 0.049);
  } else if (type === "freeze") {
    if (!canPlay("freeze", 0.06)) return;
    sweep(4800, 1200, 0.2, 0.12);
    sound(2100, 0.24, 0.032, 0.88);
    sound(2960, 0.2, 0.02, 0.92, 0.03);
  } else if (type === "shatter") {
    if (!canPlay("shatter", 0.06)) return;
    sweep(6400, 180, 0.34, 0.2);
    sound(128, 0.28, 0.13, 0.28, 0, "triangle");
    for (let i = 0; i < 3; i++)
      sound(2200 + i * 520, 0.18, 0.026, 0.72, i * 0.025);
  } else if (type === "echo") {
    if (!canPlay("echo", 0.04)) return;
    sound(1396, 0.3, 0.032, 1.005);
    sound(2093, 0.26, 0.02, 1.003, 0.028);
  } else if (type === "bellDance") {
    if (!canPlay("bellDance", 0.12)) return;
    for (const [i, f] of [1046, 1318, 1568, 2093].entries())
      sound(f, 0.42, 0.03, 1.004, i * 0.045);
  } else if (type === "chargeStart") {
    if (!canPlay("charge", 0.08)) return;
    sweep(320, 960, 0.22, 0.075);
  } else if (type === "chargeStage") {
    const tier = Math.min(3, Math.max(1, d || 1));
    sound(520 + tier * 220, 0.22, 0.042, 1.15);
    sweep(420 * tier, 1600 * tier, 0.15, 0.09);
  } else if (type === "chargeRelease") {
    const tier = Math.min(3, Math.max(1, d || 1));
    sweep(4600, 95, 0.24 + tier * 0.09, 0.16 + tier * 0.04);
    if (tier === 3) sound(880, 0.36, 0.045, 0.68, 0.02);
  } else if (type === "starGain") {
    if (!canPlay("starGain", 0.05)) return;
    sound(1480 + (d || 1) * 90, 0.18, 0.024, 1.12);
  } else if (type === "starLaunch") {
    sweep(5400, 920, 0.22, 0.15, 0, 1.35);
    sound(1174, 0.3, 0.04, 1.25);
    sound(1760, 0.26, 0.028, 1.18, 0.04);
  } else if (type === "starHit") {
    if (!canPlay("starHit", 0.035)) return;
    sweep(4800, 1100, 0.09, 0.11, 0, 1.6);
    sound(1660, 0.15, 0.025, 0.82);
  } else if (type === "shieldBreak") {
    sweep(5200, 260, 0.3, 0.18);
    sound(180, 0.28, 0.11, 0.35, 0, "triangle");
    sound(1480, 0.24, 0.035, 0.72, 0.02);
  } else if (type === "interrupt") {
    sweep(3600, 740, 0.18, 0.12);
    sound(920, 0.2, 0.036, 0.65);
  } else if (type === "bossPhase2") {
    sweep(280, 3200, 0.55, 0.18);
    sound(146, 0.65, 0.12, 0.6, 0, "triangle");
    sound(587, 0.48, 0.04, 1.02, 0.08);
  } else if (type === "bossPhase3") {
    silenceMusic(2.4);
    sweep(1900, 90, 0.82, 0.2);
    sound(98, 0.85, 0.14, 0.45, 0, "triangle");
  } else if (type === "coreDestroy" || type === "coreBreak") {
    const big = type === "coreBreak";
    sweep(5800, 160, big ? 0.45 : 0.22, big ? 0.2 : 0.13);
    sound(big ? 1320 : 988, 0.34, 0.04, 1.12);
    if (big) sound(1975, 0.42, 0.032, 1.05, 0.06);
  } else if (type === "breath") {
    sweep(1600, 110, 0.72, 0.22);
    sound(118, 0.66, 0.13, 0.5, 0, "triangle");
  } else if (type === "bossPunish" || type === "finisherReady") {
    for (const [i, f] of [880, 1175, 1760].entries())
      sound(f, 0.36, 0.034, 1.01, i * 0.05);
  } else if (type === "meteorHit" || type === "sigilHit") {
    if (!canPlay("hazardHit", 0.06)) return;
    sweep(3200, 130, 0.26, 0.15);
    sound(140, 0.22, 0.09, 0.35, 0, "triangle");
  } else if (type === "perfect") {
    sweep(390, 4700, 0.32, 0.15);
    sound(1760, 0.6, 0.046, 1.05);
    sound(880, 0.44, 0.046, 1, 0.055);
  } else if (type === "drop") {
    const rar = d || 0;
    const notes = rar >= 4 ? [784, 988, 1175, 1568] : [659, 880, 1175];
    for (const [i, f] of notes.entries()) sound(f, 0.52, 0.036, 1, i * 0.07);
  } else if (type === "evolve") {
    sweep(220, 4800, 0.9, 0.2);
    for (const [i, f] of [440, 554, 659, 880, 1108, 1318, 1760].entries())
      sound(f, 0.85, 0.042, 1.01, i * 0.085);
  } else if (type === "starAfterimage") {
    if (!canPlay("starAfterimage", 0.08)) return;
    sweep(3800, 900, 0.22, 0.14);
    sound(1396, 0.28, 0.036, 1.15);
  } else if (type === "flyTakeoff" || type === "flyLand") {
    if (!canPlay("fly", 0.08)) return;
    sweep(type === "flyTakeoff" ? 420 : 1800, type === "flyTakeoff" ? 2600 : 320, 0.24, 0.11);
    sound(type === "flyTakeoff" ? 660 : 392, 0.22, 0.03, type === "flyTakeoff" ? 1.35 : 0.78);
  } else if (type === "airRaid") {
    sweep(5400, 120, 0.36, 0.2);
    sound(156, 0.38, 0.13, 0.28, 0, "triangle");
    sound(1046, 0.34, 0.04, 0.86, 0.02);
  } else if (type === "dragonBreath" || type === "dragonBeam") {
    sweep(3200, 140, 0.62, 0.22);
    sound(138, 0.58, 0.13, 0.42, 0, "triangle");
    sound(880, 0.45, 0.042, 1.25, 0.03);
  } else if (type === "dragonCounter") {
    sweep(4800, 220, 0.34, 0.2);
    sound(1568, 0.42, 0.055, 1.06);
    sound(262, 0.35, 0.11, 0.4, 0, "triangle");
  } else if (type === "avatarTransform") {
    sweep(180, 5600, 0.75, 0.22);
    sound(110, 0.72, 0.14, 0.55, 0, "triangle");
    for (const [i, f] of [523, 659, 784, 1046, 1568].entries())
      sound(f, 0.6, 0.04, 1.02, i * 0.06);
  } else if (type === "dragonClaw" || type === "dragonTail") {
    if (!canPlay("dragonAtk", 0.05)) return;
    sweep(4900, 160, 0.26, 0.19);
    sound(type === "dragonTail" ? 185 : 240, 0.28, 0.11, 0.35, 0, "triangle");
  } else if (type === "foxCombo" || type === "featherCombo") {
    sweep(360, 4800, 0.52, 0.2);
    const notes = type === "foxCombo" ? [587, 740, 880, 1175] : [523, 659, 784, 1318];
    for (const [i, f] of notes.entries()) sound(f, 0.58, 0.04, 1.02, i * 0.065);
  } else if (type === "aegis" || type === "immortal") {
    sweep(320, 3400, 0.44, 0.16);
    for (const [i, f] of [440, 659, 880, 1318].entries())
      sound(f, 0.55, 0.04, 1.01, i * 0.05);
  } else if (type === "myriad" || type === "astralDescent") {
    if (!canPlay("capstone", 0.08)) return;
    sweep(5200, 620, 0.32, 0.16);
    sound(1318, 0.36, 0.036, 1.18);
  } else if (type === "soundRestore") {
    for (const [i, f] of [523, 659, 784, 1046, 1318].entries())
      sound(f, 0.72, 0.036, 1.005, i * 0.08);
  } else if (
    type === "loot" ||
    type === "pop" ||
    type === "level" ||
    type === "wave"
  ) {
    if (!canPlay("chime", 0.06)) return;
    for (const [i, f] of [659, 988, 1318].entries())
      sound(f, 0.48, 0.028, 1, i * 0.068);
  }
}

export function music(zone, getSounds = null) {
  setInterval(() => {
    if (!on || !ctx || document.hidden || ctx.state !== "running") return;
    if (Date.now() < musicSilentUntil) return;
    if (activeVoices >= MAX_VOICES - 4) return; // Leave strict headroom so ambient layers never clip
    const z = zone(),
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
    // Dynamic gain normalization: prevents multi-track clipping as layers restore
    const mixScale = 1 / Math.sqrt(1 + restoredCount * 0.25);

    // Base hushed pulse (richer once Starbell Anthem is restored)
    const baseVol = (unlocked.anthem ? 0.022 : 0.015) * mixScale;
    sound(root * 2 ** (note / 12), 1.3, baseVol);
    if (n % 4 === 0)
      sound(root * 0.5 * 2 ** (chord[0] / 12), 2.4, 0.025 * mixScale, 1, 0, "triangle");
    if (n % 4 === 2 && (unlocked.anthem || restoredCount >= 2))
      sound(root * 2 ** (1 + chord[(n >> 2) % 4] / 12), 1.5, 0.013 * mixScale);

    // Layer 1: 小镇的风铃声 (Town wind chimes)
    if (z === 0 && unlocked.chimes && n % 6 === 1) {
      const chimeFreq = [1318, 1568, 1760, 2093][n % 4];
      sound(chimeFreq, 0.9, 0.014 * mixScale, 1.003);
    }
    // Layer 2: 森林的鸟鸣 (Moon Grove birdsong)
    if (z === 1 && unlocked.birds && n % 8 === 3) {
      sound(1860, 0.14, 0.013 * mixScale, 1.24);
      sound(2180, 0.16, 0.011 * mixScale, 0.88, 0.14);
    }
    // Layer 3: 海湾的浪潮 (Bell Bay gentle surf)
    if (z === 3 && unlocked.waves && n % 7 === 0) {
      sweep(340, 180, 1.35, 0.032 * mixScale, 0, 0.55);
    }
    // Layer 4: 月林的虫鸣 (Moon Grove night crickets)
    if (z === 1 && unlocked.cicadas && n % 5 === 2) {
      sound(3420, 0.12, 0.008 * mixScale, 1.02);
      sound(3560, 0.11, 0.007 * mixScale, 0.99, 0.09);
    }
    // Layer 5: 伙伴的特殊旋律 (Companion counter-melody ornament)
    if (unlocked.melody && n % 8 === 5) {
      sound(root * 2 ** (1 + chord[2] / 12), 0.72, 0.014 * mixScale, 1.004);
      sound(root * 2 ** (1 + chord[3] / 12), 0.8, 0.012 * mixScale, 1, 0.16);
    }
    // Layer 6: 星钟的完整主题曲 (Full Starbell Anthem harmonic bells)
    if (unlocked.anthem && n % 8 === 0) {
      sound(root * 4, 1.6, 0.013 * mixScale, 1.002);
    }

    if (z === 1 || z === 2) {
      if (n % 4 === 0) sound(116, 0.26, 0.068 * mixScale, 0.36);
      if (n % 4 === 2) sweep(1800, 240, 0.23, 0.04 * mixScale);
      if (z === 2) {
        sweep(5100, 2400, 0.065, 0.02 * mixScale, 0.174);
        sound(root * 0.5 * 2 ** (chord[0] / 12), 0.24, 0.044 * mixScale, 1, 0, "triangle");
      }
    }
    n++;
  }, 355);
}

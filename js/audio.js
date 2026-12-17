let ctx,
  on = true,
  n = 0;
export function awaken() {
  if (!on || !window.AudioContext) return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") ctx.resume();
}
export function mute() {
  on = !on;
  if (on) awaken();
  return on;
}
export function sound(
  hz,
  len = 0.2,
  volume = 0.04,
  slide = 1,
  offset = 0,
  shape = "sine",
) {
  if (!on || !ctx || document.hidden) return;
  const osc = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime + offset;
  osc.type = shape;
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.exponentialRampToValueAtTime(hz * slide, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + len);
}
// A filtered noise sweep supplies the air and impact, pitched partials supply the blade.
let noise,
  lastHit = -1;
function sweep(from, to, len, gain, delay = 0, width = 0.78) {
  if (!on || !ctx || document.hidden) return;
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
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + len);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.linearRampToValueAtTime(gain, t + Math.min(0.028, len * 0.18));
  amp.gain.exponentialRampToValueAtTime(0.0001, t + len);
  source.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);
  source.start(t, Math.random() * 0.17);
  source.stop(t + len);
}
export function fxAudio(type, o, d, crit) {
  if (!on || !ctx || document.hidden) return;
  if (type === "pop" && o.type === 3) {
    sweep(5500, 65, 0.76, 0.23);
    sound(178, 0.79, 0.14, 0.2);
    for (const [i, f] of [392, 494, 587, 784, 988, 1174].entries())
      sound(f, 0.86, 0.043, 1, 0.24 + i * 0.074);
  } else if (type === "windup") {
    sweep(
      [1250, 600, 350][d],
      d === 2 ? 4800 : 3400,
      d === 2 ? 0.24 : 0.12,
      0.105,
    );
  } else if (type === "cut") {
    const k = o.combo;
    sweep(4600, k === 2 ? 125 : 450, [0.16, 0.19, 0.32][k], 0.16);
    sound([1510, 1890, 880][k], 0.245, 0.032, 0.95);
    if (k === 2) sound(175, 0.25, 0.105, 0.28, 0, "triangle");
  } else if (type === "dash") {
    sweep(2450, 155, 0.26, 0.18);
    sound(700, 0.28, 0.048, 0.27);
  } else if (type === "hit" || type === "hurt") {
    if (ctx.currentTime - lastHit < 0.038) return;
    lastHit = ctx.currentTime;
    const heavy = crit || type === "hurt";
    sound(heavy ? 158 : 213, heavy ? 0.24 : 0.12, 0.14, 0.26, 0, "triangle");
    sweep(heavy ? 1700 : 4300, 145, 0.11, 0.31);
    if (type === "hit") {
      const root = crit ? 1060 : 1490;
      for (const m of [1, 1.49, 2.54])
        sound(m * root, crit ? 0.45 : 0.21, 0.029 / m, 0.99, 0.01);
    }
  } else if (type === "oath" || type === "gather") {
    const t = type === "oath" ? 0.58 : 0.15;
    sweep(210, 6500, t, 0.17);
    sound(163, t, 0.075, 3);
    for (let i = 0; i < 4; i++)
      sound(440 * 2 ** (i / 3), 0.45, 0.046, 1.005, t * i * 0.22);
  } else if (type === "nova" || type === "spell" || type === "rush") {
    sweep(5900, 85, 0.69, 0.36);
    sound(145, 0.62, 0.175, 0.23);
    sound(95, 0.37, 0.12, 0.33, 0.12, "triangle");
    if (type !== "rush")
      for (let i = 0; i < 8; i++)
        sound(1318 * 2 ** (i / 8), 0.34, 0.022, 0.96, i * 0.049);
  } else if (type === "perfect") {
    sweep(390, 4700, 0.32, 0.15);
    sound(1760, 0.6, 0.046, 1.05);
    sound(880, 0.44, 0.046, 1, 0.055);
  } else if (
    type === "loot" ||
    type === "pop" ||
    type === "level" ||
    type === "wave"
  ) {
    for (const [i, f] of [659, 988, 1318].entries())
      sound(f, 0.48, 0.03, 1, i * 0.068);
  }
}
export function music(zone) {
  setInterval(() => {
    if (!on || !ctx || document.hidden) return;
    const z = zone(),
      root = [196, 164.81, 146.83, 220][z];
    const chords = [
      [0, 4, 7, 11],
      [7, 11, 14, 19],
      [-3, 0, 4, 7],
      [5, 9, 12, 16],
    ];
    const chord = chords[(n >> 3) % 4];
    const note = chord[[0, 1, 2, 3, 2, 1, 3, 1][n % 8]];
    sound(root * 2 ** (note / 12), 1.3, 0.023);
    if (n % 4 === 0)
      sound(root * 0.5 * 2 ** (chord[0] / 12), 2.4, 0.03, 1, 0, "triangle");
    if (n % 4 === 2)
      sound(root * 2 ** (1 + chord[(n >> 2) % 4] / 12), 1.5, 0.014);
    if (z === 1 || z === 2) {
      if (n % 4 === 0) sound(116, 0.26, 0.082, 0.36);
      if (n % 4 === 2) sweep(1800, 240, 0.23, 0.048);
      if (z === 2) {
        sweep(5100, 2400, 0.065, 0.025, 0.174);
        sound(root * 0.5 * 2 ** (chord[0] / 12), 0.24, 0.054, 1, 0, "triangle");
      }
    }
    n++;
  }, 355);
}

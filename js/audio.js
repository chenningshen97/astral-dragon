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
export function fxAudio(type) {
  if (type === "cut" || type === "dash")
    sound(640, 0.18, 0.055, 0.12, 0, "triangle");
  if (type === "hit" || type === "hurt" || type === "rush")
    sound(185, 0.19, 0.11, 0.2, 0, "triangle");
  if (
    type === "loot" ||
    type === "pop" ||
    type === "level" ||
    type === "perfect" ||
    type === "spell"
  ) {
    for (const [i, f] of [659, 988, 1318].entries())
      sound(f, 0.48, 0.043, 1, i * 0.068);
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
    n++;
  }, 355);
}

let audio,
  muted = false
export function mute(value) {
  muted = value
}
export function unlock() {
  if (muted) return
  const Context = window.AudioContext || window.webkitAudioContext
  if (!Context) return
  audio ??= new Context()
  if (audio.state === 'suspended') audio.resume().catch(() => {})
}
const tunes = {
  tap: [780],
  hit: [440, 880],
  loot: [660, 988, 1320],
  star: [523, 659, 784, 1046, 1568],
  hurt: [220, 165],
  chest: [523, 784, 659, 988, 1318, 1568],
  skill: [392, 523, 784, 1046, 1318],
}
export function play(id = 'tap') {
  if (muted || !audio || audio.state !== 'running') return
  tunes[id].forEach((f, i) => {
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime + i * 0.065
    osc.type = id === 'hurt' ? 'triangle' : 'sine'
    osc.frequency.value = f
    const length = id === 'tap' ? 0.1 : 0.38
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.045, t + 0.009)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
    osc.connect(gain).connect(audio.destination)
    osc.start(t)
    osc.stop(t + length + 0.02)
  })
}

// A small original celesta score. Schedule against AudioContext time for even spacing.
let soundtrack = false,
  bus,
  timer,
  beat = 0,
  next = 0
const tones = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26]
function note(midi, t, length, volume, output) {
  const osc = audio.createOscillator(),
    gain = audio.createGain()
  osc.frequency.value = 440 * 2 ** ((midi - 69) / 12)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.019)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
  osc.connect(gain).connect(output)
  osc.start(t)
  osc.stop(t + length + 0.02)
}
export function chime(step) {
  if (muted || !audio || audio.state !== 'running') return
  const n = 65 + tones[(step + 11) % tones.length]
  note(n, audio.currentTime, 0.38, 0.047, audio.destination)
  note(n + 12, audio.currentTime + 0.01, 0.21, 0.009, audio.destination)
}
const chords = [
  [45, 52, 60, 64],
  [41, 48, 57, 60],
  [48, 55, 60, 64],
  [43, 50, 57, 62],
  [45, 52, 60, 64],
  [41, 48, 57, 64],
  [38, 45, 53, 60],
  [43, 50, 55, 59],
]
const high = [
  76, 0, 79, 81, 0, 79, 76, 72, 74, 0, 72, 67, 0, 69, 72, 74, 76, 0, 79, 84, 0, 83, 81, 76, 74, 0,
  72, 69, 67, 0, 0, 0,
]
function score() {
  if (!soundtrack || muted || !audio || audio.state !== 'running' || document.hidden) return
  if (!bus) {
    bus = audio.createGain()
    bus.connect(audio.destination)
  }
  if (next < audio.currentTime) next = audio.currentTime + 0.04
  while (next < audio.currentTime + 0.45) {
    const chord = chords[Math.floor(beat / 8) % 8]
    if (beat % 8 === 0) note(chord[0], next, 3.4, 0.044, bus)
    note(chord[[1, 2, 3, 2, 1, 3, 2, 3][beat % 8]], next, 1.34, 0.022, bus)
    const lead = high[((beat / 2) | 0) % 32]
    if (lead && !(beat % 2)) note(lead, next, 1.75, 0.021, bus)
    beat++
    next += 0.34
  }
}
export function theme(value) {
  soundtrack = value
  if (!value || muted || document.hidden) {
    if (bus) {
      bus.gain.setTargetAtTime(0.0001, audio.currentTime, 0.05)
      const old = bus
      setTimeout(() => old.disconnect(), 400)
      bus = null
    }
    clearInterval(timer)
    timer = null
    return
  }
  if (!timer) {
    score()
    timer = setInterval(score, 160)
  }
}
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => theme(soundtrack))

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

import { expNeed } from './data/tiers.js'
import { chime, play } from './audio.js'

// One judgement per beat. A tap anywhere on the character is enough.
export const beatMs = 1400,
  restMs = 20000
export const onTime = (elapsed) => Math.abs((elapsed % beatMs) - 1000) <= 180
export function assist(s, chain) {
  const exp = s.tier === 24 ? 0 : Math.max(1, Math.round(expNeed(s.tier) * 0.0008 * chain))
  const stardust = 4 * s.tier * chain
  s.exp += exp
  s.stardust += stardust
  s.pulses++
  if (chain === 3) s.crystals++
  return exp ? '修为 +' + exp : '星尘 +' + stardust
}
export function bindRhythm(button, state, enabled, commit, hit, onChange) {
  const message = button.querySelector('b')
  const ring = button.querySelector('i')
  let start = null,
    judged = -1,
    chain = 0,
    feedback = '',
    lastText = '',
    beep = -1
  function say(text) {
    if (text !== lastText) message.textContent = lastText = text
  }
  function cancel() {
    const live = start !== null
    start = null
    button.classList.remove('playing', 'good', 'miss', 'cue')
    if (live) onChange?.()
  }
  function frame(now) {
    if (start !== null && !enabled()) cancel()
    if (start === null) {
      const seconds = Math.ceil(Math.min(restMs, state().pulseReady - Date.now()) / 1000)
      if (button.classList.contains('rest') !== seconds > 0) {
        button.classList.toggle('rest', seconds > 0)
        button.setAttribute('aria-disabled', String(seconds > 0))
      }
      say(seconds > 0 ? '星律合击　' + seconds + ' 秒' : '✦　轻点合击　✦')
      return
    }
    const dt = Math.max(0, now - start)
    const n = Math.floor(dt / beatMs)
    if (n >= 3) {
      if (judged === 2 && dt < 3 * beatMs + 370) return
      cancel()
      frame(now)
      return
    }
    const cue = onTime(dt),
      taken = n === judged
    if (cue && beep !== n && !taken) {
      chime(1)
      beep = n
    }
    button.classList.toggle('cue', cue && !taken)
    button.classList.toggle('good', taken && !!chain)
    button.classList.toggle('miss', taken && !chain)
    ring.style.transform = 'scale(' + (1 + (1000 - (dt % beatMs)) / 1250) + ')'
    say(
      taken
        ? feedback
        : cue
          ? '现在点！　' + (n + 1) + ' / 3'
          : '双环重合时点　' + (n + 1) + ' / 3',
    )
  }
  function press() {
    if (!enabled()) return
    const now = performance.now()
    if (start === null) {
      const s = state()
      if (Date.now() < s.pulseReady) return
      start = now
      chain = 0
      judged = -1
      beep = -1
      s.pulseReady = Date.now() + restMs
      button.classList.add('playing')
      play('skill')
      commit()
      frame(now)
      return
    }
    const dt = now - start,
      n = Math.floor(dt / beatMs)
    if (n === judged || n >= 3) return
    if (onTime(dt)) {
      chain = judged === n - 1 ? chain + 1 : 1
      const reward = assist(state(), chain)
      feedback = chain + ' 连　' + reward + (chain === 3 ? '　星晶 +1' : '')
      hit?.(chain)
      chime(3 * chain)
      commit()
    } else {
      chain = 0
      feedback = dt % beatMs < 820 ? '稍早了一点' : '稍晚了一点'
      play('hurt')
    }
    judged = n
    frame(now)
  }
  button.addEventListener('pointerdown', (e) => {
    if (e.isPrimary && e.button === 0) {
      e.preventDefault()
      press()
    }
  })
  button.addEventListener('click', (e) => {
    if (!e.detail) press()
  })
  return { frame, cancel }
}

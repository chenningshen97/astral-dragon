import { chime } from './audio.js'
export const heatAt = (ms) => 1 - Math.abs((Math.max(0, ms - 180) % 2200) / 1100 - 1)
export const golden = (heat) => heat >= 0.63 && heat <= 0.83
// Quick clicks use the normal action. Only a held press takes over the pointer.
export function bindForge(button, meter, enabled, fire) {
  let id = null,
    started,
    frame,
    suppress = 0,
    inZone = false,
    out = false
  const needle = meter.querySelector('i')
  function cancel() {
    if (id === null) return
    if (performance.now() - started >= 180) suppress = performance.now() + 520
    id = null
    cancelAnimationFrame(frame)
    meter.hidden = true
    button.classList.remove('heating')
  }
  function update() {
    if (id === null || !enabled()) {
      cancel()
      return
    }
    const ms = performance.now() - started
    if (ms >= 180) {
      const h = heatAt(ms)
      meter.hidden = false
      button.classList.add('heating')
      needle.style.left = h * 100 + '%'
      meter.classList.toggle('perfect', golden(h) && !out)
      meter.querySelector('b').textContent = out
        ? '松手取消'
        : golden(h)
          ? '现在松手！'
          : '在金色区间松手'
      if (!inZone && golden(h) && !out) chime(5)
      inZone = golden(h)
    }
    frame = requestAnimationFrame(update)
  }
  button.addEventListener('pointerdown', (e) => {
    if (id !== null || !enabled() || e.button !== 0 || !e.isPrimary) return
    started = performance.now()
    suppress = 0
    inZone = false
    out = false
    id = e.pointerId
    button.setPointerCapture(id)
    update()
  })
  button.addEventListener('pointermove', (e) => {
    if (id !== e.pointerId) return
    const b = button.getBoundingClientRect()
    out = e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom
  })
  button.addEventListener('pointerup', (e) => {
    if (id !== e.pointerId) return
    const elapsed = performance.now() - started
    cancel()
    if (out) {
      suppress = performance.now() + 520
      return
    }
    if (elapsed >= 180 && enabled()) fire(golden(heatAt(elapsed)))
  })
  button.addEventListener(
    'click',
    (e) => {
      if (e.detail && performance.now() < suppress) {
        e.stopPropagation()
        e.preventDefault()
      }
    },
    true,
  )
  for (const type of ['pointercancel', 'lostpointercapture'])
    button.addEventListener(type, (e) => {
      if (e.pointerId === id) cancel()
    })
  window.addEventListener('blur', cancel)
  return { cancel, held: () => id !== null }
}

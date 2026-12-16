const motionKey = 'astral-dragon.motion.v1'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const html = document.documentElement
let pref
try {
  pref = localStorage.getItem(motionKey)
} catch {}
export function quiet() {
  return html.classList.contains('quiet')
}
function apply() {
  html.classList.toggle('quiet', pref === 'less' || reduced.matches)
}
apply()
reduced.addEventListener?.('change', apply)
export function toggleMotion() {
  pref = pref === 'less' ? 'full' : 'less'
  try {
    localStorage.setItem(motionKey, pref)
  } catch {}
  apply()
}
export const motionTitle = () =>
  reduced.matches ? '跟随系统 · 减少动态效果' : quiet() ? '开启动效' : '减少动效'
export function forgeFx(node, color, perfect) {
  if (quiet() || !node.animate) return
  const n = perfect ? 18 : 10
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i')
    p.className = 'forge-spark'
    p.style.color = i % 2 ? color : '#fff4bf'
    p.textContent = '✦'
    node.append(p)
    const angle = (6.283 * i) / n,
      d = 40 + (i % 3) * 16
    const fx = p.animate(
      [
        { opacity: 1, transform: 'scale(.55)' },
        { opacity: 1, offset: 0.48 },
        {
          opacity: 0,
          transform: `translate(${Math.cos(angle) * d}px,${Math.sin(angle) * d - 28}px) rotate(90deg) scale(1.3)`,
        },
      ],
      { duration: 235, easing: 'ease-out' },
    )
    fx.oncancel = fx.onfinish = () => p.remove()
  }
}
